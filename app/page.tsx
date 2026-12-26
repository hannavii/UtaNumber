"use client";
import Live from "./Live";
import { suggest } from "./query";
import { Library } from "./Library";
import { entry, type Entry, type Backup, empty } from "./personal";
import { transact, type Snapshot } from "./storage";
import { useState, useEffect, useMemo, useRef } from "react";
import {
  normalize,
  catalog,
  samples,
  services,
  indexSongs,
  lookup,
  scopes,
  type Scope,
  type Service,
} from "./catalog";
import { references, source, type Reference } from "./references";
const tjSearch = "https://www.tjmedia.com/song/accompaniment_search";
const library: Reference[] = [...catalog, ...references];
export default function Home() {
  const [q, setQ] = useState(""),
    [scope, setScope] = useState<Scope>("통합"),
    [service, setService] = useState<Service>(),
    [demo, setDemo] = useState(false),
    [only, setOnly] = useState(false),
    [mine, setMine] = useState(false),
    [limit, setLimit] = useState(20),
    [editor, setEditor] = useState<Entry | "files" | "new">(),
    [snapshot, setSnapshot] = useState<Snapshot>({ data: empty, revision: -1 }),
    [message, setMessage] = useState("");
  const writing = useRef(false);
  const { data } = snapshot;
  const { stars, aliases, recent, songs } = data;
  const personal = useMemo(() => new Map(Object.entries(aliases)), [aliases]);
  const starSet = useMemo(() => new Set(stars), [stars]);
  const byId = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  useEffect(() => {
    transact()
      .then(setSnapshot)
      .catch(() =>
        setMessage("개인 저장소를 열 수 없습니다. 브라우저 설정을 확인하세요."),
      );
  }, []);
  async function save(next: Backup, msg: string) {
    if (writing.current || snapshot.revision < 0) {
      setMessage("저장소 준비 중입니다. 잠시 후 다시 시도하세요.");
      return false;
    }
    writing.current = true;
    try {
      const updated = await transact(
        { data: next, revision: snapshot.revision },
        next.songs !== songs,
      );
      setSnapshot(updated);
      setMessage(msg);
      return true;
    } catch (err) {
      setMessage(String(err));
      return false;
    } finally {
      writing.current = false;
    }
  }
  function saveAlias(id: string, value: string) {
    const next = { ...aliases };
    if (value) next[id] = value;
    else delete next[id];
    void save(
      { ...data, aliases: next },
      value ? "개인 별칭을 저장했습니다." : "개인 별칭을 삭제했습니다.",
    );
  }
  function toggle(id: string) {
    void save(
      {
        ...data,
        stars: starSet.has(id) ? stars.filter((x) => x !== id) : [id, ...stars],
      },
      "",
    );
  }
  function remember() {
    const term = q.trim();
    if (term && !demo && term !== recent[0])
      void save(
        {
          ...data,
          recent: [term, ...recent.filter((v) => v !== term)].slice(0, 10),
        },
        "",
      );
  }
  function bookmark(title: string, artist: string) {
    try {
      const old = songs.find(
        (s) =>
          normalize(s.title) === normalize(title) &&
          normalize(s.artist) === normalize(artist),
      );
      const item = old ?? entry({ title, artist });
      if (starSet.has(item.id)) {
        setMessage("이미 즐겨찾기에 있습니다.");
        return;
      }
      void save(
        {
          ...data,
          songs: old ? songs : [...songs, item],
          stars: [item.id, ...stars],
        },
        "개인 즐겨찾기에 추가했습니다. 번호는 저장하지 않았습니다.",
      );
    } catch {
      setMessage("곡 등록에서 제목과 가수를 확인해 주세요.");
    }
  }
  function remove(id: string) {
    if (!confirm("이 개인 곡과 해당 즐겨찾기·별칭을 삭제할까요?")) return;
    const next = { ...aliases };
    delete next[id];
    void save(
      {
        ...data,
        songs: songs.filter((s) => s.id !== id),
        stars: stars.filter((v) => v !== id),
        aliases: next,
      },
      "삭제했습니다.",
    );
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(value + " 복사 완료");
      setTimeout(
        () =>
          setMessage((current) =>
            current === value + " 복사 완료" ? "" : current,
          ),
        2200,
      );
    } catch {
      setMessage("직접 복사해 주세요 · " + value);
    }
  }
  const index = useMemo(() => {
    const own: Reference[] = songs.map((s) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      translation: s.translation,
      reading: s.reading,
      personal: s,
      aliases: [],
      listings: {},
    }));
    return indexSongs<Reference>(
      demo ? samples : mine ? own : [...own, ...library],
      (s) => [s.history?.standard ?? "", personal.get(s.id) ?? ""],
    );
  }, [demo, mine, songs, personal]);
  const matches = useMemo(
    () => lookup(index, q, service, scope),
    [index, q, service, scope],
  );
  const rows = useMemo(() => {
    if (!only) return matches;
    const map = new Map(matches.map((s) => [s.id, s]));
    return stars.flatMap((id) => (map.has(id) ? [map.get(id)!] : []));
  }, [matches, only, stars]);
  const titles = useMemo(() => {
    if (!q.trim()) return [];
    // Service filters must not hide the original title for a live lookup.
    const options = (service ? lookup(index, q, undefined, scope) : matches)
      .slice(0, 12)
      .map((s) => s.title);
    options.push(...suggest(q, scope));
    return options;
  }, [index, q, scope, matches, service]);
  useEffect(() => setLimit(20), [q, scope, mine, only, service, demo]);
  function resetFilters() {
    setMine(false);
    setQ("");
    setScope("통합");
    setService(undefined);
    setOnly(false);
    setMessage("");
  }
  return (
    <main>
      <header>
        <strong>♫ UtaNumber</strong>
        <button aria-pressed={only} onClick={() => setOnly(!only)}>
          ★ 즐겨찾기
        </button>
      </header>
      <h1>일본 노래방 곡 찾기</h1>
      {!demo && (
        <section className="actions">
          <button className="primary" onClick={() => setEditor("new")}>
            ＋ 곡 등록
          </button>
          <button aria-pressed={mine} onClick={() => setMine(!mine)}>
            내 곡 {songs.length}
          </button>
          <button onClick={() => setEditor("files")}>백업 · 가져오기</button>
        </section>
      )}
      <p role="status">{message}</p>
      {editor && (
        <Library
          key={typeof editor === "string" ? editor : editor.id}
          mode={editor}
          data={data}
          close={() => setEditor(undefined)}
          save={async (next, msg) => {
            const ok = await save(next, msg);
            if (ok) {
              resetFilters();
              setMessage(msg);
              setMine(true);
            }
            return ok;
          }}
        />
      )}
      <section className="scopes" aria-label="검색 범위">
        {scopes.map((item) => (
          <button
            key={item}
            aria-pressed={scope === item}
            onClick={() => setScope(item)}
          >
            {item}
          </button>
        ))}
      </section>
      <input
        aria-label="곡 검색"
        type="search"
        maxLength={100}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) remember();
        }}
        placeholder={
          scope === "통합"
            ? "원제, 번역, 발음, 가수, 별칭, 번호"
            : scope + " 검색"
        }
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {!demo && q.trim() && (
        <div className="complete" aria-label="검색어 추천">
          {[
            ...new Set([
              ...matches.slice(0, 5).map((m) => m.title),
              ...recent.filter((t) => normalize(t).startsWith(normalize(q))),
            ]),
          ]
            .filter((t) => t !== q)
            .slice(0, 5)
            .map((t) => (
              <button
                key={t}
                onClick={() => {
                  setScope("통합");
                  setQ(t);
                }}
              >
                {t}
              </button>
            ))}
        </div>
      )}
      {!demo && recent.length > 0 && (
        <details>
          <summary>최근 검색 · {recent.length}</summary>
          {recent.map((v) => (
            <button
              className="recent"
              key={v}
              onClick={() => {
                resetFilters();
                setQ(v);
              }}
            >
              {v}
            </button>
          ))}
          <button
            onClick={() =>
              save({ ...data, recent: [] }, "검색 기록을 지웠습니다.")
            }
          >
            기록 지우기
          </button>
        </details>
      )}
      {!demo && (
        <Live
          key={q + "|" + scope + "|" + titles.join("|")}
          term={q}
          titles={titles}
          knownTitle={
            matches
              .slice(0, 12)
              .find((song) =>
                [
                  song.reading,
                  song.translation,
                  ...song.aliases,
                  ...(song.readingAliases ?? []),
                  personal.get(song.id),
                ].some((value) => value && normalize(value) === normalize(q)),
              )?.title
          }
          bookmark={bookmark}
          scope={scope}
          copy={copy}
          remember={remember}
        />
      )}
      <section className="summary">
        <span aria-live="polite">로컬 검색 결과 {rows.length}곡</span>
        <button onClick={resetFilters}>필터 초기화</button>
      </section>
      <small>
        초성도 검색돼요. 통합 검색에서 ‘ㅅㅍㅋ 타무라’를 입력해 보세요.
      </small>
      <nav aria-label="수록 확인 서비스">
        {[undefined, ...services].map((x) => (
          <button
            key={x || "all"}
            aria-pressed={service === x}
            onClick={() => setService(x)}
          >
            {x || "전체"}
          </button>
        ))}
      </nav>
      <section>
        <b>
          {demo
            ? "가상 예시 · 실제 수록 정보 없음"
            : "게시 가능한 검증곡 " +
              catalog.length +
              "개 · 참고곡 " +
              references.length +
              "개"}
        </b>
        <button
          onClick={() => {
            setEditor(undefined);
            setDemo(!demo);
            resetFilters();
          }}
        >
          {demo ? "실제 목록" : "예시로 체험"}
        </button>
      </section>
      {!demo && (
        <small>
          서비스 필터는 로컬 목록에만 적용됩니다. 개인 번호는 직접 입력한
          값입니다.
        </small>
      )}
      {!rows.length && <article>조건에 맞는 곡이 없습니다.</article>}
      {rows.slice(0, limit).map((s) => (
        <article key={s.id}>
          <section>
            <small className="badge">
              {demo
                ? "가상 예시"
                : s.personal
                  ? "사용자 등록 · 공식 미검증"
                  : s.id.startsWith("ref-")
                    ? "참고곡 · 현재 수록 미확인"
                    : "공식 검증 자료"}
            </small>
            {s.personal && (
              <span>
                <button
                  onClick={() => {
                    setEditor(byId.get(s.id));
                    window.scrollTo(0, 0);
                  }}
                >
                  수정
                </button>{" "}
                <button onClick={() => remove(s.id)}>삭제</button>
              </span>
            )}
          </section>
          <section>
            <h2 lang="ja">{s.title}</h2>
            <button
              aria-label={s.title + " 즐겨찾기"}
              aria-pressed={starSet.has(s.id)}
              onClick={() => toggle(s.id)}
            >
              {starSet.has(s.id) ? "★" : "☆"}
            </button>
          </section>
          <p>
            {[s.translation, s.reading, s.artist].filter(Boolean).join(" · ")}
          </p>
          {!demo && (
            <details>
              <summary>
                내 별칭{personal.has(s.id) ? " · " + personal.get(s.id) : ""}
              </summary>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const alias = String(
                    new FormData(form).get("alias") ?? "",
                  ).trim();
                  saveAlias(s.id, alias);
                  form.closest("details")?.removeAttribute("open");
                }}
              >
                <label>
                  이 브라우저에서만 통합 검색에 사용합니다.
                  <input
                    key={personal.get(s.id) ?? ""}
                    name="alias"
                    maxLength={80}
                    defaultValue={personal.get(s.id)}
                    placeholder="빈칸으로 저장하면 삭제됩니다"
                  />
                </label>
                <button type="submit">별칭 저장</button>
              </form>
            </details>
          )}
          {s.history && (
            <aside>
              <b>JOYSOUND 표준 · 2020년 1월 30일 자료</b>
              <p>당시 선곡 번호 · 현재 번호는 공식 상세에서 확인</p>
              <button onClick={() => copy(s.history!.standard)}>
                {s.history.standard} 복사
              </button>{" "}
              <a href={source}>과거 기록 ↗</a>
            </aside>
          )}
          {s.announcement && (
            <aside>
              <a href={s.announcement}>창작자 JOYSOUND 배포 안내 ↗</a>
              <p>기종·번호·현재 수록 미확인</p>
            </aside>
          )}
          {!demo && (
            <>
              <button onClick={() => copy(s.title)}>원제 복사</button>
              <p>
                <a
                  href={
                    tjSearch +
                    "?" +
                    new URLSearchParams({
                      nationType: "JPN",
                      strType: "1",
                      searchTxt: s.title,
                    })
                      .toString()
                      .replaceAll("+", "%20")
                  }
                >
                  TJ 일본곡 검색 ↗
                </a>
                {" · "}
                {s.history ? (
                  <a
                    href={
                      "https://www.joysound.com/web/search/song/" +
                      s.history.page
                    }
                  >
                    JOYSOUND 업소용·가정용 상세 ↗
                  </a>
                ) : (
                  <a href="https://www.joysound.com/web/search">
                    JOYSOUND 검색 ↗
                  </a>
                )}
              </p>
              {s.history && (
                <p>
                  상세 페이지의 <span lang="ja">家庭用カラオケ</span>에서
                  JOYSOUND.TV Plus를 확인하세요. 일본 국내용이며 PS5는 PS4 하위
                  호환으로 실행합니다.
                </p>
              )}
            </>
          )}
          {services.map((name) => {
            const l = s.listings[name];
            const n =
              s.personal?.[name] ||
              (l?.status === "수록" ? l.number : undefined);
            return (
              <div key={name}>
                <section>
                  <b>{name}</b>
                  {s.personal && n ? "직접 입력" : l?.status || "미확인"}
                  {n && <button onClick={() => copy(n)}>{n} 복사</button>}
                </section>
                {l && "source" in l && (
                  <a href={l.source}>
                    {l.branch} 근거 · {l.checked}
                  </a>
                )}
              </div>
            );
          })}
        </article>
      ))}
      {rows.length > limit && (
        <button onClick={() => setLimit(limit + 20)}>
          더 보기 · {rows.length - limit}곡 남음
        </button>
      )}
      <footer>
        <a href="/nanoha-MIT.txt">과거 자료 © 2020 さくら夜 · MIT</a>
        <br />
        공식 사이트에서 직접 확인
        <p>
          <a href={tjSearch}>TJ 반주곡 검색 ↗</a>　
          <a href="https://www.joysound.com/web/search">JOYSOUND 검색 ↗</a>　
          <a href="https://living.joysound.com/ps4/">PS4·PS5 이용 안내 ↗</a>　
          <a href="https://living.joysound.com/songs/">가정용 신곡·순위 ↗</a>
        </p>
      </footer>
    </main>
  );
}
