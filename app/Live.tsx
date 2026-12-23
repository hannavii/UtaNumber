import { useRef, useState } from "react";
import { tjVariants } from "./query";
import { normalize } from "./catalog";
import type { Result } from "./providers";
type ResponseRow = Partial<Result> & { name: string; error?: string };
export default function Live({
  term,
  titles,
  remember,
  copy,
}: {
  term: string;
  titles: string[];
  remember: () => void;
  copy: (n: string) => void;
}) {
  const [rows, setRows] = useState<ResponseRow[]>([]),
    [busy, setBusy] = useState(false),
    [label, setLabel] = useState("");
  const [chosen, setChosen] = useState("");
  const korean = /[가-힣ㄱ-ㅎ]/.test(term);
  const query = chosen || (korean ? titles[0] : undefined) || term.trim();
  const active = useRef(false);
  const joyTitle = rows.find((r) => r.name === "JOYSOUND")?.hits?.[0]?.title;
  const tjArtist = rows.find((r) => r.name === "TJ")?.hits?.[0]?.artist;
  const joyArtist = rows.find((r) => r.name === "JOYSOUND")?.hits?.[0]?.artist;
  const different =
    tjArtist && joyArtist && normalize(tjArtist) !== normalize(joyArtist);

  const [alternate, setAlternate] = useState("");
  async function run(id?: string, tjOnly?: string) {
    if (active.current || !query) return;
    active.current = true;
    setBusy(true);
    remember();
    if (!id && !tjOnly) {
      setLabel(query);
      setRows([]);
    }
    async function request(provider: string, name: string) {
      let row: ResponseRow = { name };
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-uta-search": "1" },
          body: JSON.stringify({ provider, query: tjOnly || id || query }),
          cache: "no-store",
        });
        const data = await response.json();
        row = { ...data, name };
      } catch {
        row.error = "개인용 서버에 연결할 수 없습니다.";
      }
      setRows((old) => [...old.filter((r) => r.name !== name), row]);
    }
    try {
      if (tjOnly) await request("tj", "TJ");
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
        <b>실시간 공식 조회</b>
        <button
          className="primary"
          disabled={!query || busy || query.length > 100}
          onClick={() => run()}
        >
          {busy ? "조회 중…" : "번호 찾기"}
        </button>
      </section>
      {titles.length > 0 ? (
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
            {[...new Set([...titles, term.trim()])].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
      ) : null}
      {query.length > 100 && (
        <p role="alert">조회할 검색어는 100자 이내로 입력하세요.</p>
      )}
      <small>
        {korean &&
          titles.length > 0 &&
          "원제 후보를 확인하고 선택하세요. 번역과 발음 변환은 정확하지 않을 수 있습니다. "}
        조회 대상 · TJ 일본곡 제목, JOYSOUND 통합 검색. 결과는 저장하지
        않습니다.
        {korean &&
          !titles.length &&
          " 연결된 원제가 없어 입력한 한국어 그대로 조회합니다."}
      </small>
      {rows.length > 0 && (
        <p>
          <b>{label}</b> · 공식 응답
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
          {r.error ||
            r.note ||
            (!r.hits?.length &&
              "표시할 번호 없음 · 미수록 여부는 알 수 없습니다.")}
          {r.hits?.length && r.choices?.length ? (
            <p>
              첫 상세의 번호입니다. 다른 영상이나 가수는 아래에서 선택하세요.
            </p>
          ) : null}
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
                </button>
              ))}
            </details>
          ) : null}
        </div>
      ))}
    </aside>
  );
}
