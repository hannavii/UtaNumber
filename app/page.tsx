"use client";
import { useState, useEffect } from "react";
import { catalog, samples, services, search, type Service } from "./catalog";
import { references, source, type Reference } from "./references";
const library: Reference[] = [...catalog, ...references];
export default function Home() {
  const [q, setQ] = useState(""),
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
  const rows = search<Reference>(demo ? samples : library, q, service, (s) =>
    s.history ? [s.history.standard] : [],
  ).filter((s) => !only || stars.includes(s.id));
  return (
    <main>
      <header>
        <strong>♫ UtaNumber</strong>
        <button aria-pressed={only} onClick={() => setOnly(!only)}>
          ★ 즐겨찾기
        </button>
      </header>
      <h1>일본 노래방 곡 찾기</h1>
      <input
        aria-label="곡 검색"
        type="search"
        placeholder="일본어 제목, 번역, 독음, 가수, 번호"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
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
            : "검증된 곡 " +
              catalog.length +
              "개 · 참고곡 " +
              references.length +
              "개"}
        </b>
        <button
          onClick={() => {
            setDemo(!demo);
            setQ("");
            setMessage("");
            setService(undefined);
            setOnly(false);
          }}
        >
          {demo ? "실제 목록" : "예시로 체험"}
        </button>
      </section>
      {!demo && (
        <p>
          참고곡은 현재 수록 미확인으로 서비스 필터에서 제외됩니다. 번역·독음은
          검색용입니다.
        </p>
      )}
      <p role="status">{message}</p>
      {!rows.length && (
        <article>
          {!demo && service && !catalog.length
            ? "공식 자료와 이용 조건을 확인 중입니다. 아직 수록 여부를 판단할 수 없습니다."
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
          {s.history && (
            <aside>
              <b>JOYSOUND 표준 · 2020년 1월 30일 자료</b>
              <p>당시 선곡 번호 · 현재 수록 미확인</p>
              <button onClick={() => copy(s.history!.standard)}>
                {s.history.standard} 복사
              </button>{" "}
              <a
                href={
                  "https://www.joysound.com/web/search/song/" + s.history.page
                }
              >
                곡 상세 ↗
              </a>{" "}
              <a href={source}>과거 기록 ↗</a>
            </aside>
          )}
          {s.announcement && (
            <aside>
              <a href={s.announcement}>창작자 JOYSOUND 배포 안내 ↗</a>
              <p>기종·번호·현재 수록 미확인</p>
            </aside>
          )}
          {!demo && <button onClick={() => copy(s.title)}>원제 복사</button>}
          {services.map((name) => {
            const l = s.listings[name];
            const n = l?.status === "수록" ? l.number : undefined;
            return (
              <div key={name}>
                <section>
                  <b>{name}</b>
                  {l?.status || "미확인"}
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
          <a href="https://www.tjmedia.com/">TJ미디어 ↗</a>　
          <a href="https://www.joysound.com/web/search">JOYSOUND 검색 ↗</a>　
          <a href="https://www.joysound.tv/">JOYSOUND.TV ↗</a>
        </p>
      </footer>
    </main>
  );
}
