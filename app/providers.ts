import { versionLabel, titleRank } from "./versions.ts";
import { load } from "cheerio";
import { EnvHttpProxyAgent, fetch } from "undici";
export type Hit = {
  title: string;
  artist: string;
  number: string;
  version?: string;
  kind: "TJ" | "JOYSOUND 업소용" | "PS4" | "PS4 · PS5 하위 호환";
  url: string;
};
export type Result = {
  hits: Hit[];
  choices: { title: string; id: string; artist: string }[];
  url: string;
  note?: string;
};
export interface Provider {
  lookup(query: string): Promise<Result>;
}
const dispatcher = new EnvHttpProxyAgent();
const joy = "https://www.joysound.com/web/search/";
const last = new Map<string, number>();
async function page(url: URL) {
  const host = url.hostname;
  if ((last.get(host) ?? 0) > Date.now())
    throw Error("잠시 후 다시 조회하세요.");
  last.set(host, Date.now() + 1500);
  const response = await fetch(url, {
    dispatcher,
    signal: AbortSignal.timeout(15000),
    redirect: "error",
    cache: "no-store",
  });
  if (response.status === 429 || response.status === 503) {
    const retry = response.headers.get("retry-after");
    const until =
      retry && /^\d+$/.test(retry)
        ? Date.now() + 1000 * Number(retry)
        : Date.parse(retry ?? "");
    last.set(
      host,
      Math.max(last.get(host) ?? 0, Date.now() + 60000, until || 0),
    );
  }
  if (
    !response.ok ||
    !response.headers.get("content-type")?.includes("text/html")
  )
    throw Error("공식 페이지 응답 오류 " + response.status);
  return response.text();
}
const clean = (s: string) =>
  s
    .replace(/[\u200b\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
export function tjRows(html: string, url: string): Hit[] {
  const $ = load(html);
  const hits: Hit[] = [];
  $("ul.grid-container.list").each((_, row) => {
    const number = $(row).find(".pos-type .num2").text().trim();
    const title = clean(
        $(row)
          .find(".title3 p")
          .toArray()
          .map((p) => $(p).text())
          .join(" "),
      ),
      artist = clean($(row).find(".singer").text());
    if (title && artist && /^\d+$/.test(number))
      hits.push({ title, artist, number, kind: "TJ", url });
  });
  if (
    !hits.length &&
    !$("body").text().includes("검색 결과를 찾을 수 없습니다")
  )
    throw Error("TJ 응답 형식 확인 필요");
  return hits;
}
export const tj: Provider = {
  async lookup(q) {
    const url = new URL("https://www.tjmedia.com/song/accompaniment_search");
    url.search = new URLSearchParams({
      nationType: "JPN",
      strType: "1",
      searchTxt: q,
    })
      .toString()
      .replaceAll("+", "%20");
    const hits = tjRows(await page(url), url.href);
    const rank = (h: Hit) => {
      const name = h.title
        .replace(/^.*?전용곡\s*/, "")
        .normalize("NFKC")
        .toLowerCase();
      const term = q.normalize("NFKC").toLowerCase();
      return name === term
        ? 0
        : name.split("(")[0].trim() === term
          ? 1
          : name.startsWith(term)
            ? 2
            : 3;
    };
    return {
      hits: hits.sort((a, b) => rank(a) - rank(b)),
      choices: [],
      url: url.href,
    };
  },
};
export function joyChoices(html: string) {
  const $ = load(html),
    choices: Result["choices"] = [];
  $('a[href^="/web/search/song/"]').each((_, e) => {
    const id = $(e)
      .attr("href")
      ?.match(/^\/web\/search\/song\/(\d+)$/)?.[1];
    const p = $(e).find("p").first();
    const title = clean(p.text()),
      artist = clean(p.parent().next().text());
    if (id && title && artist && !choices.some((c) => c.id === id))
      choices.push({ id, title, artist });
  });
  if (
    !choices.length &&
    !/曲一覧[（(]0件|曲[（(]0件|見つかりません/.test(
      $("body").text().replace(/\s+/g, ""),
    )
  )
    throw Error("JOYSOUND 응답 형식 확인 필요");
  return choices;
}
export function joyRows(html: string, url: string): Hit[] {
  const $ = load(html);
  const artist = clean(
    $("h1").first().parent().next('a[href^="/web/search/artist/"]').text(),
  );
  const hits: Hit[] = [];
  $("span")
    .filter((_, e) => $(e).text() === "曲番号:")
    .each((_, e) => {
      const field = $(e).parent(),
        block = field.parent().parent();
      const number = field.text().match(/^曲番号:(\d+)$/)?.[1];
      const title = clean(block.find("p").first().text()),
        body = block.text();
      if (
        !artist ||
        !title ||
        !number ||
        !field.parent().text().includes("配信予定:配信済み")
      )
        return;
      if (body.includes("対応サービス")) {
        if (!/JOYSOUND\.TV Plus（PS4/.test(body)) return;
        hits.push({
          title,
          artist,
          number,
          url,
          kind: body.includes("PS5®後方互換機能対応")
            ? "PS4 · PS5 하위 호환"
            : "PS4",
        });
      } else if (/JOYSOUND (X1|MAX|響|f1)/.test(body))
        hits.push({ title, artist, number, url, kind: "JOYSOUND 업소용" });
    });
  if (!hits.length) throw Error("배포 완료 및 지원 기종 확인 불가");
  const standard = clean($("h1").first().text());
  for (const hit of hits) hit.version = versionLabel(hit.title, standard);
  return hits.sort(
    (a, b) =>
      Number(a.kind !== "JOYSOUND 업소용") -
        Number(b.kind !== "JOYSOUND 업소용") ||
      Number(b.title === standard) - Number(a.title === standard),
  );
}
export const detail: Provider = {
  async lookup(id) {
    if (!/^\d{1,12}$/.test(id)) throw Error("곡 페이지 ID 오류");
    const url = new URL(joy + "song/" + id);
    return {
      hits: joyRows(await page(url), url.href),
      url: url.href,
      choices: [],
    };
  },
};
export const joySearch: Provider = {
  async lookup(q) {
    const url = new URL(joy + "cross");
    url.search = new URLSearchParams({ match: "1", keyword: q }).toString();
    const choices = joyChoices(await page(url));
    choices.sort((a, b) => titleRank(a.title, q) - titleRank(b.title, q));
    const result: Result = { hits: [], choices, url: url.href };
    if (!choices.length) return result;
    if (/[가-힣]/.test(q) && titleRank(choices[0].title, q) === 2) {
      result.note =
        "제목이 일치하지 않습니다. 아래에서 원제와 가수를 확인하고 선택하세요.";
      return result;
    }
    // Follow only one detail per user action. Never enumerate the list.
    await new Promise((resolve) => setTimeout(resolve, 1600));
    try {
      result.hits = (await detail.lookup(choices[0].id)).hits;
      result.choices.shift();
    } catch (err) {
      result.note =
        err instanceof Error && /^(잠시|공식|배포)/.test(err.message)
          ? err.message
          : "상세 조회 실패";
    }
    return result;
  },
};
