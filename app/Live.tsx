import { baseTitle, matchesTJ } from "./versions";
import { DirectContext } from "./Install";
import { useContext, useRef, useState, useEffect } from "react";
import { onDevice } from "./translator";
import { tjVariants } from "./query";
import { normalize } from "./catalog";
import type { Result } from "./providers";
type ResponseRow = Partial<Result> & { name: string; error?: string };
export default function Live({
  term,
  scope,
  titles,
  knownTitle,
  bookmark,
  remember,
  copy,
}: {
  term: string;
  scope: string;
  titles: string[];
  knownTitle?: string;
  bookmark: (title: string, artist: string) => void;
  remember: () => void;
  copy: (n: string) => void;
}) {
  const enabled = useContext(DirectContext);
  const manual = !enabled.tj && !enabled.joy;
  const [rows, setRows] = useState<ResponseRow[]>([]),
    [busy, setBusy] = useState(false),
    [label, setLabel] = useState("");
  const [chosen, setChosen] = useState("");
  const korean = /[가-힣ㄱ-ㅎ]/.test(term);

  const active = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const resultStart = useRef<HTMLParagraphElement>(null);
  const showNumbers = useRef(false);
  useEffect(() => {
    if (!busy && rows.length > 0 && showNumbers.current) {
      showNumbers.current = false;
      resultStart.current?.scrollIntoView({ block: "start" });
    }
  }, [busy, rows]);
  const joyTitle = rows.find((r) => r.name === "JOYSOUND")?.hits?.[0]?.title;
  const tjArtist = rows.find((r) => r.name === "TJ")?.hits?.[0]?.artist;
  const joyArtist = rows.find((r) => r.name === "JOYSOUND")?.hits?.[0]?.artist;
  const different =
    tjArtist && joyArtist && normalize(tjArtist) !== normalize(joyArtist);

  const [external, setExternal] = useState(false);
  const [alternate, setAlternate] = useState("");
  const [found, setFound] = useState<{
    choices: Result["choices"];
    options: string[];
    keyword: string;
    manual?: boolean;
    labels?: { title: string; translation: string; reading: string }[];
    note?: string;
    url?: string;
  }>();
  const [filter, setFilter] = useState("");
  const [limit, setLimit] = useState(10);
  const choices = (found?.choices ?? []).filter(
    (c) => !filter || c.artist === filter,
  );
  const query =
    chosen ||
    found?.choices[0]?.title ||
    found?.options[0] ||
    (korean ? titles[0] : undefined) ||
    term.trim();
  const info = found?.labels?.find((i) => i.title === query);
  async function find(alternative?: string) {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    remember();
    setRows([]);
    setFound(undefined);
    setLimit(10);
    setFilter("");
    setChosen("");
    try {
      const model =
        korean && !alternative && (scope === "번역" || scope === "통합")
          ? await onDevice(term)
          : "";
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-uta-search": "1" },
        body: JSON.stringify({
          provider: "identify",
          query: alternative || term,
          scope: alternative ? "직접" : scope,
          model,
          external,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw Error(data.error);
      if (alternative && found)
        data.options = [...new Set([...data.options, ...found.options])];
      setFound(data);
      if (mounted.current && !manual && !data.artistOnly && scope !== "가수") {
        const song = data.auto;
        if (song && song.title.length <= 100) {
          await run(song.id, undefined, song.title, song.artist, true);
        } else if (
          enabled.tj &&
          !data.artistMismatch &&
          !data.choices.length &&
          data.options[0]
        ) {
          setChosen(data.options[0]);
          setLabel(data.options[0]);
          await run(undefined, data.options[0], undefined, undefined, true);
        }
      }
    } catch (e) {
      setFound({
        choices: [],
        options: [],
        keyword: "",
        note: navigator.onLine
          ? e instanceof Error && /[가-힣]/.test(e.message)
            ? e.message
            : "원제 조회 실패 · 서버 연결을 확인하세요."
          : "오프라인 · 네트워크를 확인하세요.",
      });
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  async function run(
    id?: string,
    tjOnly?: string,
    selected?: string,
    artist?: string,
    continuing = false,
  ) {
    if ((active.current && !continuing) || !query) return;
    active.current = true;
    setBusy(true);
    if (!continuing) remember();
    showNumbers.current = Boolean(continuing || selected || (!id && !tjOnly));
    if (selected) {
      setChosen(selected);
      setLabel(selected);
      setRows([]);
    } else if (!id && !tjOnly) {
      setLabel(query);
      setRows([]);
    }
    async function request(provider: string, name: string) {
      if (provider === "tj" ? !enabled.tj : !enabled.joy) return;
      let row: ResponseRow = { name };
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-uta-search": "1" },
          body: JSON.stringify({
            provider,
            query:
              provider === "tj"
                ? tjOnly || baseTitle(selected || query)
                : id || query,
          }),
          cache: "no-store",
        });
        const data = await response.json();
        if (provider === "tj" && artist && selected && data.hits) {
          if (/^[a-z]/i.test(baseTitle(selected))) {
            data.hits = data.hits.filter((hit: Result["hits"][number]) =>
              matchesTJ(hit.title, selected),
            );
          }
          const similarity = (value: string) =>
            normalize(value) === normalize(artist)
              ? 2
              : normalize(value).includes(normalize(artist)) ||
                  normalize(artist).includes(normalize(value))
                ? 1
                : 0;
          data.hits.sort(
            (a: Result["hits"][number], b: Result["hits"][number]) =>
              Number(normalize(b.title) === normalize(baseTitle(selected))) -
                Number(normalize(a.title) === normalize(baseTitle(selected))) ||
              similarity(b.artist) - similarity(a.artist),
          );
        }
        row = { ...data, name };
      } catch {
        row.error = navigator.onLine
          ? "서버에 연결할 수 없습니다. 잠시 후 다시 시도하세요."
          : "오프라인 · 네트워크를 확인하세요.";
      }
      setRows((old) => {
        const rest = old.filter((r) => r.name !== name);
        return name === "TJ" ? [row, ...rest] : [...rest, row];
      });
    }
    try {
      if (selected)
        await Promise.all([request("tj", "TJ"), request("detail", "JOYSOUND")]);
      else if (tjOnly) await request("tj", "TJ");
      else if (id) await request("detail", "선택한 버전");
      else await Promise.all([request("tj", "TJ"), request("joy", "JOYSOUND")]);
    } finally {
      active.current = false;
      setBusy(false);
    }
  }
  return (
    <aside className="live">
      <section>
        <b>
          {manual
            ? "공식 사이트에서 찾기"
            : enabled.tj && enabled.joy
              ? "실시간 공식 조회"
              : enabled.tj
                ? "TJ 실시간 조회"
                : "JOYSOUND 실시간 조회"}
        </b>
        {korean && scope !== "원제" && manual && (
          <button
            className="primary"
            disabled={busy || term.length > 100}
            onClick={() => find()}
          >
            원제 찾기
          </button>
        )}
        {manual ? (
          <button disabled={!query || busy} onClick={() => copy(query)}>
            검색어 복사
          </button>
        ) : (
          <button
            className="primary"
            disabled={
              !query ||
              busy ||
              query.length > 100 ||
              (korean && !chosen && term.length > 100)
            }
            onClick={() => {
              if (
                (korean || scope === "통합" || scope === "가수") &&
                scope !== "원제" &&
                !chosen
              ) {
                void find(scope === "가수" ? undefined : knownTitle);
                return;
              }
              const candidate = found?.choices.find((c) => c.title === query);
              if (
                candidate &&
                found?.choices.filter((c) => c.title === query).length === 1
              )
                void run(
                  candidate.id,
                  undefined,
                  candidate.title,
                  candidate.artist,
                );
              else void run();
            }}
          >
            {busy ? "조회 중…" : "번호 찾기"}
          </button>
        )}
      </section>
      {enabled.joy && scope === "통합" && (
        <details>
          <summary>추가 음악 메타데이터</summary>
          <label>
            <input
              type="checkbox"
              checked={external}
              disabled={busy}
              onChange={(e) => setExternal(e.target.checked)}
            />
            영어·가나 제목과 가수명을 MusicBrainz에 보내 원제 후보 확인
            (비상업용)
          </label>
        </details>
      )}
      {busy && (
        <p role="status">
          {manual
            ? "원제 후보를 찾고 있습니다."
            : "검색 중 · 공식 사이트 응답을 기다리고 있습니다."}
        </p>
      )}
      {korean && scope !== "원제" && (
        <small>
          {manual
            ? "원제를 고른 뒤 TJ 또는 JOYSOUND를 열어 번호를 확인하세요."
            : "번호 찾기로 원제와 번호를 함께 조회합니다. 동명곡은 가수를 선택하세요. 번역과 발음은 검색 범위에서 선택하세요."}{" "}
          <a
            href="https://github.com/hannavii/UtaNumber/tree/feat/verified-search/lexicon"
            target="_blank"
            rel="noreferrer"
          >
            국립국어원 한국어기초사전 가공 · CC BY-SA 2.0 KR
          </a>
        </small>
      )}
      {found && (
        <div className="identified" aria-live="polite">
          {!found.manual && found.options.length > 1 && (
            <details>
              <summary>다른 발음·표기로 후보 찾기</summary>
              {[...new Set(found.options)]
                .filter((t) => t !== found.keyword)
                .map((t) => (
                  <button key={t} disabled={busy} onClick={() => find(t)}>
                    {t}
                  </button>
                ))}
            </details>
          )}
          {found.url && (
            <a href={found.url} target="_blank" rel="noreferrer">
              JOYSOUND · {found.keyword} ↗
            </a>
          )}
          {!found.manual &&
            found.keyword &&
            found.options[0] !== found.keyword && (
              <small>
                {" "}
                · ‘{found.options[0]}’에서 일치하는 원제를 찾지 못해 표기를
                바꿨습니다. 다른 곡일 수 있습니다.
              </small>
            )}
          <p>
            {found.note ||
              (!found.choices.length
                ? "후보 없음 · 다른 표기로 조회하세요."
                : "곡 선택 · 유사도순")}
          </p>
          {found.choices.length > 5 && (
            <label>
              가수 필터
              <select
                value={filter}
                onChange={(e) => {
                  setFilter(e.target.value);
                  setLimit(10);
                }}
              >
                <option value="">전체 가수 ({found.choices.length})</option>
                {[...new Set(found.choices.map((c) => c.artist))].map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>
          )}
          {choices.slice(0, limit).map((c) => (
            <button
              key={c.id}
              disabled={busy || c.title.length > 100}
              onClick={() => run(c.id, undefined, c.title, c.artist)}
            >
              {c.title} · {c.artist}
              <small>
                번역 후보 · {c.translation || "미확인"}　발음 추정 ·{" "}
                {c.reading || "미확인"}
              </small>
            </button>
          ))}
          {choices.length > limit && (
            <button type="button" onClick={() => setLimit((n) => n + 10)}>
              더 보기 ({choices.length - limit}곡 남음)
            </button>
          )}
          {found.url?.includes("/search/song?") && (
            <small>
              공식 첫 페이지 기준 · 추가 페이지는 위 JOYSOUND 링크에서
              확인하세요.
            </small>
          )}
        </div>
      )}
      {titles.length > 0 || found?.options.length ? (
        <label>
          조회할 원제
          <select
            value={query}
            onChange={(e) => {
              setChosen(e.target.value);
              setRows([]);
            }}
            disabled={busy}
          >
            {[
              ...new Set([
                ...titles,
                ...(found?.choices.map((c) => c.title) || []),
                ...(found?.options || []),
                term.trim(),
              ]),
            ].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      ) : null}
      {info && (
        <small>
          번역 후보 · {info.translation || "미확인"}　발음 추정 ·{" "}
          {info.reading || "미확인"}
        </small>
      )}
      {query && query.length <= 100 && (
        <nav aria-label="공식 사이트 직접 검색">
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.tjmedia.com/song/accompaniment_search?nationType=JPN&strType=1&searchTxt=" +
              encodeURIComponent(query)
            }
          >
            TJ 직접 열기 ↗
          </a>
          <a
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.joysound.com/web/search/cross?match=1&keyword=" +
              encodeURIComponent(query)
            }
          >
            JOYSOUND 직접 열기 ↗
          </a>
        </nav>
      )}
      {query.length > 100 && (
        <p role="alert">조회할 검색어는 100자 이내로 입력하세요.</p>
      )}
      {!manual && (
        <small>
          {korean &&
            titles.length > 0 &&
            "원제 후보를 확인하고 선택하세요. 번역과 발음 변환은 정확하지 않을 수 있습니다. "}
          조회 대상 ·{" "}
          {[enabled.tj && "TJ 일본곡 제목", enabled.joy && "JOYSOUND 통합 검색"]
            .filter(Boolean)
            .join(", ")}
          . 결과는 저장하지 않습니다.
          {korean &&
            !titles.length &&
            !found &&
            " 발음 후보를 순서대로 확인합니다."}
        </small>
      )}
      {rows.length > 0 && (
        <p ref={resultStart} aria-live="polite">
          <b>{label}</b> · 조회 결과
        </p>
      )}
      {different && (
        <p className="warning">
          첫 결과의 가수 표기가 다릅니다. TJ {tjArtist} · JOYSOUND {joyArtist}.
          동명곡이나 커버인지 확인하세요.
        </p>
      )}
      {rows.map((r) => (
        <div key={r.name}>
          <section>
            <b>{r.name}</b>
            {r.url && (
              <a href={r.url} target="_blank" rel="noreferrer">
                공식 결과 ↗
              </a>
            )}
          </section>
          {r.name === "TJ" &&
            r.url &&
            new URL(r.url).searchParams.get("searchTxt") !== label && (
              <small>
                TJ 검색어 · {new URL(r.url).searchParams.get("searchTxt")}
              </small>
            )}
          {r.error && <span role="alert">조회 중단 · </span>}
          {r.error ||
            r.note ||
            (!r.hits?.length &&
              "표시할 번호 없음 · 미수록 여부는 알 수 없습니다.")}
          {r.hits?.length && r.choices?.length ? (
            <p>
              첫 상세의 번호입니다. 다른 영상이나 가수는 아래에서 선택하세요.
            </p>
          ) : null}
          {r.name === "JOYSOUND" && r.hits?.[0]?.artist && (
            <button
              onClick={() => bookmark(r.hits![0].title, r.hits![0].artist)}
            >
              ☆ 제목·가수 즐겨찾기
            </button>
          )}
          {r.hits?.some((h) => h.kind === "JOYSOUND 업소용") &&
            !r.hits.some((h) => h.kind.startsWith("PS")) && (
              <p>이 상세 페이지에서 PS4·PS5 지원은 확인되지 않았습니다.</p>
            )}
          {r.hits?.map((h, i) => (
            <section className="hit" key={i}>
              <span>
                <small>{h.kind}</small>
                {h.version && <strong className="variant">{h.version}</strong>}
                <br />
                <a href={h.url} target="_blank" rel="noreferrer">
                  {h.title} ↗
                </a>
                <br />
                {h.artist}
              </span>
              <button onClick={() => copy(h.number)}>{h.number} 복사</button>
            </section>
          ))}
          {r.name === "TJ" &&
            !r.hits?.length &&
            joyTitle &&
            joyTitle !== label &&
            joyTitle.length <= 100 && (
              <button disabled={busy} onClick={() => run(undefined, joyTitle)}>
                TJ에서 ‘{joyTitle}’ 조회
              </button>
            )}
          {r.name === "TJ" &&
            !r.hits?.length &&
            r.url &&
            tjVariants(label).map((t) => (
              <button key={t} disabled={busy} onClick={() => run(undefined, t)}>
                TJ 대체 검색 · {t}
              </button>
            ))}
          {r.name === "TJ" && (
            <details>
              <summary>TJ만 다른 표기로 다시 찾기</summary>
              <label>
                짧은 제목이나 표기 변형
                <input
                  maxLength={100}
                  value={alternate}
                  onChange={(e) => setAlternate(e.target.value)}
                />
              </label>
              <button
                disabled={busy || !alternate.trim()}
                onClick={() => run(undefined, alternate.trim())}
              >
                TJ 다시 조회
              </button>
              {r.url && (
                <p>
                  현재 TJ 검색어 ·{" "}
                  {new URL(r.url).searchParams.get("searchTxt")}
                </p>
              )}
            </details>
          )}
          {r.hits?.some((h) => h.kind.startsWith("PS")) && (
            <small>
              일본용 JOYSOUND.TV Plus → 검색 → 선곡 번호(選曲番号). PS5는 하위
              호환 표시를 확인하세요.
            </small>
          )}
          {r.choices?.length ? (
            <details>
              <summary>
                다른 버전·가수 {r.choices.length}건에서 번호 확인
              </summary>
              {r.choices.map((c) => (
                <button key={c.id} disabled={busy} onClick={() => run(c.id)}>
                  {c.title} · {c.artist}
                  <small>
                    번역 후보 · {c.translation || "미확인"}　발음 추정 ·{" "}
                    {c.reading || "미확인"}
                  </small>
                </button>
              ))}
            </details>
          ) : null}
        </div>
      ))}
    </aside>
  );
}
