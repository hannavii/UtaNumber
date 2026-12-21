"use client";
import { useState, useEffect } from "react";
import { catalog, samples, services, search, scopes, type Scope, type Service } from "./catalog";
import { references, source, type Reference } from "./references";
const tjSearch = "https://www.tjmedia.com/song/accompaniment_search";
const library: Reference[] = [...catalog, ...references];
export default function Home() {
  const [q, setQ] = useState(""),
    [scope, setScope] = useState<Scope>("통합"),
    [personal, setPersonal] = useState<Map<string, string>>(new Map()),
    [service, setService] = useState<Service>(),
    [demo, setDemo] = useState(false),
    [only, setOnly] = useState(false),
    [stars, setStars] = useState<string[]>([]),
    [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("uta.stars") || "[]");
      if (!Array.isArray(list) || !list.every((x) => typeof x === "string"))
        throw Error();
      setStars(list);
    } catch {
      setMessage("즐겨찾기를 불러올 수 없습니다.");
    }
  }, []);
  useEffect(() => {
    try {
      const data = JSON.parse(localStorage.getItem("uta.aliases") || "{}");
      if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
      const entries = Object.entries<string>(data);
      if (!entries.every(([, value]) => typeof value === "string")) throw Error();
      setPersonal(new Map(entries));
    } catch {
      setMessage("개인 별칭을 불러올 수 없습니다.");
    }
  }, []);
  function saveAlias(id: string, value: string) {
    const next = new Map(personal);
    if (value) next.set(id, value);
    else next.delete(id);
    setPersonal(next);
    try {
      localStorage.setItem("uta.aliases", JSON.stringify(Object.fromEntries(next)));
      setMessage(value ? "개인 별칭을 저장했습니다." : "개인 별칭을 삭제했습니다.");
    } catch {
      setMessage("이 화면에서만 별칭이 유지됩니다.");
    }
  }
  function toggle(id: string) {
    const next = stars.includes(id)
      ? stars.filter((x) => x !== id)
      : [...stars, id];
    setStars(next);
    try {
      localStorage.setItem("uta.stars", JSON.stringify(next));
      setMessage("");
    } catch {
      setMessage("이 화면에서만 즐겨찾기가 유지됩니다.");
    }
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage(value + " 복사 완료");
    } catch {
      setMessage("직접 복사해 주세요 · " + value);
    }
  }
  const rows = search<Reference>(demo ? samples : library, q, service, (s) => [
    ...(!service && s.history ? [s.history.standard] : []),
    personal.get(s.id) ?? "",
  ], scope).filter((s) => !only || stars.includes(s.id));
  function resetFilters() {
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
      <section className="scopes" aria-label="검색 범위">
        {scopes.map((item) => (
          <button key={item} aria-pressed={scope === item}
            onClick={() => setScope(item)}>{item}</button>
        ))}
      </section>
      <input
        aria-label="곡 검색"
        type="search"
        placeholder={scope === "통합" ? "원제, 번역, 발음, 가수, 별칭, 번호" : scope + " 검색"}
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <section className="summary">
        <span aria-live="polite">검색 결과 {rows.length}곡</span>
        <button onClick={resetFilters}>필터 초기화</button>
      </section>
      <small>초성도 검색돼요. 통합 검색에서 ‘ㅅㅍㅋ 타무라’를 입력해 보세요.</small>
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
            setDemo(!demo);
            resetFilters();
          }}
        >
          {demo ? "실제 목록" : "예시로 체험"}
        </button>
      </section>
      {!demo && (
        <p>
          서비스 필터에는 게시 허가를 확인한 곡만 표시합니다. 참고곡의 현재 수록 여부는 공식 링크에서 확인하세요.
        </p>
      )}
      <p role="status">{message}</p>
      {!rows.length && (
        <article>
          {!demo && service && !catalog.length
            ? "게시 가능한 곡이 없습니다. 전체 탭에서 참고곡의 공식 링크를 이용하세요."
            : "조건에 맞는 곡이 없습니다."}
        </article>
      )}
      {rows.map((s) => (
        <article key={s.id}>
          <section>
            <h2 lang="ja">{s.title}</h2>
            <button
              aria-label={s.title + " 즐겨찾기"}
              aria-pressed={stars.includes(s.id)}
              onClick={() => toggle(s.id)}
            >
              {stars.includes(s.id) ? "★" : "☆"}
            </button>
          </section>
          <p>
            {[s.translation, s.reading, s.artist].filter(Boolean).join(" · ")}
          </p>
          {!demo && (
            <details>
              <summary>내 별칭{personal.has(s.id) ? " · " + personal.get(s.id) : ""}</summary>
              <form onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const alias = String(new FormData(form).get("alias") ?? "").trim();
                saveAlias(s.id, alias);
                form.closest("details")?.removeAttribute("open");
              }}>
                <label>이 브라우저에서만 통합 검색에 사용합니다.
                  <input key={personal.get(s.id) ?? ""} name="alias" maxLength={80}
                    defaultValue={personal.get(s.id)} placeholder="빈칸으로 저장하면 삭제됩니다" />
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
                <a href={tjSearch + "?" + new URLSearchParams({
                  nationType: "JPN",
                  strType: "1",
                  searchTxt: s.title,
                })}>TJ 일본곡 검색 ↗</a>{" · "}
                {s.history ? (
                  <a href={"https://www.joysound.com/web/search/song/" + s.history.page}>
                    JOYSOUND 업소용·가정용 상세 ↗
                  </a>
                ) : (
                  <a href="https://www.joysound.com/web/search">JOYSOUND 검색 ↗</a>
                )}
              </p>
              {s.history && (
                <p>상세 페이지의 <span lang="ja">家庭用カラオケ</span>에서 JOYSOUND.TV Plus를 확인하세요. 일본 국내용이며 PS5는 PS4 하위 호환으로 실행합니다.</p>
              )}
            </>
          )}
          {services.map((name) => {
            const l = s.listings[name];
            const n = l?.status === "수록" ? l.number : undefined;
            return (
              <div key={name}>
                <section>
                  <b>{name}</b>
                  {l?.status || (s.history && name !== "마네키네코 한국" ? "공식 링크 참조" : "미확인")}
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
