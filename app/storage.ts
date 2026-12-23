import { type Backup, empty, readBackup } from "./personal";
export type Snapshot = { data: Backup; revision: number };
// Separate the large collection from frequently updated UI preferences.
export async function transact(
  update?: Snapshot,
  songsChanged = true,
): Promise<Snapshot> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("utanumber", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("library");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("library", update ? "readwrite" : "readonly");
      const store = tx.objectStore("library");
      let result: Snapshot;
      tx.oncomplete = () => resolve(result);
      tx.onabort = () =>
        reject(Error("저장 실패 · 저장 공간과 브라우저 설정을 확인하세요."));
      const request = store.get("revision");
      request.onsuccess = () => {
        const revision = request.result ?? 0;
        if (update) {
          if (update.revision !== revision) {
            reject(
              Error("다른 탭에서 변경했습니다. 새로고침 후 다시 시도하세요."),
            );
            tx.abort();
            return;
          }
          result = { revision: revision + 1, data: update.data };
          const { songs, ...prefs } = update.data;
          store.put(result.revision, "revision");
          if (songsChanged || revision === 0) store.put(songs, "songs");
          store.put(prefs, "preferences");
        } else {
          const load = store.get("preferences");
          const songs = store.get("songs");
          songs.onsuccess = () => {
            try {
              if (revision && (!load.result || !songs.result))
                throw Error("개인 저장소를 확인하세요.");
              const data = load.result
                ? { ...load.result, songs: songs.result }
                : {
                    ...empty,
                    stars: JSON.parse(
                      localStorage.getItem("uta.stars") || "[]",
                    ),
                    aliases: JSON.parse(
                      localStorage.getItem("uta.aliases") || "{}",
                    ),
                  };
              result = { revision, data: readBackup(data) };
            } catch (error) {
              reject(error);
            }
          };
        }
      };
    });
  } finally {
    db.close();
  }
}
