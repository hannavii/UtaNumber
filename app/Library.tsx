import { useMemo, useState } from "react";
import { services } from "./catalog";
import {
  type Backup,
  type Entry,
  entry,
  fields,
  parseFile,
  merge,
  check,
  csv,
} from "./personal";
type Plan = ReturnType<typeof parseFile>;
export function download(data: Backup, format: "json" | "csv") {
  const json = format === "json";
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([json ? JSON.stringify(data) : csv(data.songs)], {
      type: json ? "application/json" : "text/csv;charset=utf-8",
    }),
  );
  link.download =
    "UtaNumber-" +
    new Date().toISOString().replace(/[:.]/g, "-") +
    "." +
    format;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
const labels = {
  title: "일본어 원제",
  artist: "가수명",
  translation: "한국어 번역",
  reading: "한국어 발음",
};
export function Library({
  data,
  mode,
  close,
  save,
}: {
  data: Backup;
  mode: Entry | "new" | "files";
  close: () => void;
  save: (data: Backup, message: string) => Promise<boolean>;
}) {
  const edit = typeof mode === "object" ? mode : null;
  const [plan, setPlan] = useState<Plan>(),
    [error, setError] = useState(""),
    [prefer, setPrefer] = useState(false),
    [busy, setBusy] = useState(false);
  const preview = useMemo(
    () => (plan ? merge(data.songs, plan.incoming, prefer) : null),
    [plan, data.songs, prefer],
  );
  async function commit(next: Backup, message: string) {
    try {
      check(next.songs);
      setBusy(true);
      if (await save(next, message)) close();
      else setError("저장 실패 · 상단 알림을 확인하세요.");
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="editor">
      <section>
        <h2>
          {mode === "files"
            ? "가져오기와 백업"
            : edit
              ? "개인 곡 수정"
              : "개인 곡 등록"}
        </h2>
        <button onClick={close}>닫기</button>
      </section>
      {mode === "files" ? (
        <>
          <p>
            이 브라우저에만 저장됩니다. 기기 변경·삭제 전 전체 백업을 받으세요.
          </p>
          <button onClick={() => download(data, "json")}>JSON 전체 백업</button>{" "}
          <button onClick={() => download(data, "csv")}>CSV 곡 내보내기</button>
          <p>
            개인 곡 {data.songs.length}개 · JSON 백업에는 별칭, 즐겨찾기, 최근
            검색도 포함됩니다.
          </p>
          <details>
            <summary>파일 양식 보기</summary>
            <code>{fields.join(",")}</code>
            <p>
              UTF-8 CSV의 첫 줄 또는 JSON 배열의 키입니다. title, artist 필수.
              번호는 문자열입니다.
            </p>
          </details>
          <label>
            파일 가져오기
            <input
              type="file"
              disabled={busy}
              accept=".json,.csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = "";
                setError("");
                setPlan(undefined);
                setPrefer(false);
                setBusy(true);
                try {
                  if (file.size > 32 * 1024 * 1024)
                    throw Error("32MB 이하로 나눠 주세요.");
                  setPlan(
                    parseFile(await file.text(), /\.csv$/i.test(file.name)),
                  );
                } catch (err) {
                  setError(String(err));
                } finally {
                  setBusy(false);
                }
              }}
            />
          </label>
        </>
      ) : (
        !plan && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError("");
              try {
                const song = entry(
                  Object.fromEntries(new FormData(e.currentTarget)),
                  edit?.id,
                );
                if (edit) {
                  void commit(
                    {
                      ...data,
                      songs: data.songs.map((s) =>
                        s.id === edit.id ? song : s,
                      ),
                    },
                    "수정했습니다.",
                  );
                  return;
                }
                const result = merge(data.songs, [song]);
                if (result.duplicates) setPlan({ incoming: [song] });
                else
                  void commit(
                    { ...data, songs: [song, ...data.songs] },
                    "개인 곡을 등록했습니다.",
                  );
              } catch (err) {
                setError(String(err));
              }
            }}
          >
            <p>
              원제와 가수명은 필수입니다. 개인 번호는 공식 검증과 구분됩니다.
            </p>
            <section className="inputs">
              {fields.map((f) => {
                const number = services.some((k) => k === f);
                return (
                  <label key={f}>
                    {f in labels
                      ? labels[f as keyof typeof labels]
                      : f + " 번호"}
                    <input
                      name={f}
                      required={f === "title" || f === "artist"}
                      maxLength={number ? 20 : 200}
                      defaultValue={edit?.[f]}
                      inputMode={number ? "numeric" : "text"}
                      pattern={number ? "[0-9]*" : undefined}
                    />
                  </label>
                );
              })}
            </section>
            <button disabled={busy} className="primary" type="submit">
              곡 저장
            </button>
          </form>
        )
      )}
      {plan && preview && (
        <aside>
          <b>
            추가 {preview.songs.length - data.songs.length} · 중복{" "}
            {preview.duplicates} · 충돌 {preview.conflicts}개
          </b>
          <p>
            같은 원제와 가수의 빈 항목을 채웁니다. 기존 별칭과 즐겨찾기를
            유지합니다.
          </p>
          {preview.changes.map((c, i) => (
            <p key={i}>{c}</p>
          ))}
          {preview.conflicts > 0 && (
            <label>
              서로 다른 값 처리
              <select
                value={prefer ? "new" : "old"}
                onChange={(e) => setPrefer(e.target.value === "new")}
              >
                <option value="old">기존 값 유지</option>
                <option value="new">새 값 우선</option>
              </select>
            </label>
          )}
          <button
            className="primary"
            disabled={busy}
            onClick={() =>
              commit(
                { ...data, songs: preview.songs },
                "개인 곡을 병합했습니다.",
              )
            }
          >
            곡 병합 적용
          </button>
          {plan.backup && (
            <>
              <p>
                전체 복원은 현재 곡, 즐겨찾기, 별칭과 검색 기록을 교체합니다.
              </p>
              <button
                disabled={busy}
                onClick={() => {
                  if (
                    confirm(
                      "현재 개인 자료를 백업 파일 내용으로 모두 바꿀까요?",
                    )
                  )
                    void commit(plan.backup!, "백업을 복원했습니다.");
                }}
              >
                전체 복원
              </button>
            </>
          )}
        </aside>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}
