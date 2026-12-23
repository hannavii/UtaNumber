import { useRef, useState } from "react";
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
  async function run(id?: string) {
    if (active.current || !query) return;
    active.current = true;
    setBusy(true);
    remember();
    if (!id) {
      setLabel(query);
      setRows([]);
    }
    async function request(provider: string, name: string) {
      let row: ResponseRow = { name };
      try {
        const response = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-uta-search": "1" },
          body: JSON.stringify({ provider, query: id || query }),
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
      if (id) await request("detail", "선택한 버전");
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
          {r.error ||
            r.note ||
            (!r.hits?.length &&
              "표시할 번호 없음 · 미수록 여부는 알 수 없습니다.")}
          {r.hits?.map((h, i) => (
            <section className="hit" key={i}>
              <span>
                <small>{h.kind}</small>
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
          {r.hits?.some((h) => h.kind.startsWith("PS")) && (
            <small>
              일본용 JOYSOUND.TV Plus → 검색 → 선곡 번호(選曲番号). PS5는 하위
              호환 표시를 확인하세요.
            </small>
          )}
          {r.choices?.length ? (
            <details>
              <summary>다른 검색 결과에서 번호 확인</summary>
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
