import { loanForms } from "./loans.ts";
import { intent, meaning, normalizeName } from "./meaning.ts";
import { metadata } from "./metadata.ts";
import { LimitError, permit, pauseFor } from "./limit.ts";
import { versionLabel, titleRank } from "./versions.ts";
import { plan, rank, describe, resolveTitle } from "./identify.ts";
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
  choices: {
    title: string;
    id: string;
    artist: string;
    reading?: string;
    translation?: string;
  }[];
  url: string;
  note?: string;
};
export interface Provider {
  lookup(query: string): Promise<Result>;
}
const dispatcher = new EnvHttpProxyAgent();
const joy = "https://www.joysound.com/web/search/";
const pending = new Map<string, Promise<string>>();
function page(url: URL) {
  const existing = pending.get(url.href);
  if (existing) return existing;
  const task = fetchPage(url).finally(() => pending.delete(url.href));
  pending.set(url.href, task);
  return task;
}
async function fetchPage(url: URL) {
  const done = await permit(url.hostname);
  let pause = 0;
  try {
    const response = await fetch(url, {
      dispatcher,
      signal: AbortSignal.timeout(15000),
      redirect: "error",
      cache: "no-store",
    });
    pause = pauseFor(response.status, response.headers.get("retry-after"));
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("text/html")
    ) {
      await response.body?.cancel();
      const seconds = Math.ceil(pause / 1000);
      throw new LimitError(
        "공식 페이지 응답 오류 " +
          response.status +
          (seconds ? " · " + seconds + "초 후 다시 시도하세요." : ""),
        response.status === 429 ? 429 : 502,
        seconds,
      );
    }
    return await response.text();
  } catch (e) {
    if (e instanceof LimitError) throw e;
    pause = Math.max(pause, 10000);
    throw new LimitError(
      "공식 사이트 연결 실패 · 10초 후 다시 시도하세요.",
      502,
      10,
    );
  } finally {
    await done(pause);
  }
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
const exactTJ: Provider = {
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
// A short prefix can retrieve different songs. Keep only full title matches.
export const tj: Provider = {
  async lookup(q) {
    const result = await exactTJ.lookup(q);
    if (result.hits.length || !/[ァ-ヶ]/.test(q)) return result;
    const prefix = q
      .replace(/[ー？！?!]+$/, "")
      .slice(0, Math.min(6, q.length - 1));
    if (prefix.length < 3 || prefix === q) return result;
    const other = await exactTJ.lookup(prefix);
    const canonical = (s: string) =>
      s
        .normalize("NFKC")
        .replace(/[\s\p{P}ー]/gu, "")
        .toLowerCase();
    const hits = other.hits.filter(
      (h) =>
        canonical(h.title.replace(/^.*?전용곡\s*/, "").split(/[（(]/)[0]) ===
        canonical(q),
    );
    return { ...other, hits };
  },
};
export function joyChoices(
  html: string,
  titlesOnly = false,
  artistPage = false,
) {
  const $ = load(html),
    choices: Result["choices"] = [];
  $('a[href^="/web/search/song/"]').each((_, e) => {
    if (
      titlesOnly &&
      !/^曲一覧/.test($(e).closest("section").find("h2").first().text().trim())
    )
      return;
    const id = $(e)
      .attr("href")
      ?.match(/^\/web\/search\/song\/(\d+)$/)?.[1];
    const p = $(e).find("p").first();
    const title = clean(p.text()),
      artist = clean(
        artistPage ? $("h1").first().text() : p.parent().next().text(),
      );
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
export function artistId(html: string, query: string, strict = false) {
  const $ = load(html);
  const links = $('a[href^="/web/search/artist/"]')
    .toArray()
    .filter((e) => /^\/web\/search\/artist\/\d+$/.test($(e).attr("href")!));
  const exact = links.find(
    (e) => clean($(e).text()).toLowerCase() === query.toLowerCase(),
  );
  const link = exact ?? (strict ? undefined : links[0]);
  return link ? $(link).attr("href")!.split("/").pop() : undefined;
}
const useSongPage = (q: string) =>
  /[a-z]/i.test(q.normalize("NFKC")) || loanForms(q).length > 0;
async function cross(q: string, titlesOnly = false, artist = false) {
  // The cross-search preview has only five titles. Request the official
  // first song page directly for Latin titles and recognized loanwords.
  const full = !artist && useSongPage(q);
  const url = new URL(joy + (full ? "song" : "cross"));
  url.search = new URLSearchParams({ match: "1", keyword: q }).toString();

  const html = await page(url);
  if (full) {
    const choices = joyChoices(html, true);
    return { choices, url: url.href, artistUrl: undefined };
  }
  const id = artistId(html, q, !artist);
  const artistUrl = id ? joy + "artist/" + id : undefined;
  if (artist)
    return artistUrl ? artistSongs(artistUrl) : { choices: [], url: url.href };
  return { choices: joyChoices(html, titlesOnly), url: url.href, artistUrl };
}
async function artistSongs(url: string) {
  return {
    choices: joyChoices(await page(new URL(url)), false, true).slice(0, 20),
    url,
    artistUrl: undefined,
  };
}
function annotated(rows: Result["choices"]) {
  return rows.map((row) => ({ ...row, ...describe(row.title) }));
}
export async function identify(
  term: string,
  scope: string,
  model: string,
  search = cross,
  external = false,
  lookupMetadata = metadata,
) {
  const started = Date.now();
  const { artist, title } = intent(term, scope);
  const byArtist = scope === "가수" || (!title && !!artist);
  const options =
    scope === "직접"
      ? [term]
      : byArtist && artist
        ? [artist]
        : plan(title, scope, artist ? "" : model);
  const first = options[0];
  if (!first)
    return {
      choices: [],
      options,
      keyword: "",
      note: "번역·독음 후보를 만들지 못했습니다. 가수명이나 원제 일부를 입력해 보세요.",
    };
  if (byArtist) {
    const result = await search(first, false, true);
    return {
      ...result,
      keyword: first,
      options,
      choices: annotated(rank(result.choices, options, true)),
      artistOnly: true,
    };
  }
  const retry = scope !== "직접" && scope !== "원제";
  const variants =
    retry && /[가-힣]/.test(title) && scope !== "번역"
      ? plan(title, "발음").slice(0, 2)
      : [];
  const related = retry ? meaning(title, scope) : [];
  const english = ["통합", "발음"].includes(scope) ? loanForms(title) : [];
  const targets = [
    ...new Set([
      first,
      ...english,
      ...related,
      ...(model && !artist && options.includes(model) ? [model] : []),
      ...variants,
    ]),
  ];
  const suggestions =
    external &&
    scope === "통합" &&
    /^[A-Za-zぁ-ヿ][A-Za-zぁ-ヿ0-9 '’-]+$/.test(title)
      ? await lookupMetadata(title, artist).catch(() => [])
      : [];
  // Preserve kanji and long vowels when folding mixed kana for retrieval.
  const folded = first.replace(/[ァ-ヶ]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) - 96),
  );
  const mixed = /[ぁ-ゖ一-龯]/.test(first) && folded !== first;
  const stem = Array.from(first).slice(0, -1).join("");
  // A loanword phrase can have unrelated Latin and katakana namesakes.
  // Compare both first pages before choosing a unique recording.
  const alternate =
    !artist && /[가-힣]/.test(title) && first.includes(" ")
      ? english.find((v) => /^[ァ-ヶー]+$/.test(v))
      : undefined;
  const attempts = [
    ...new Set([
      first,
      ...(alternate ? [alternate] : []),
      ...english.filter((v) => v !== first.toLowerCase()),
      ...(useSongPage(first)
        ? [
            first
              .normalize("NFKC")
              .replace(/[\p{P}\p{S}]+/gu, " ")
              .trim(),
          ].filter(Boolean)
        : []),
      ...(mixed ? [folded] : []),
      ...suggestions.map((s) => s.title),
      ...targets,
      ...(stem.length >= 3 ? [stem] : []),
      ...options.slice(1, 3),
    ]),
  ].slice(0, retry ? 3 : 1);
  const visible = [...new Set([...attempts, ...options])].slice(0, 10);
  const confirmed = new Set<string>();
  const seen = new Map<string, Result["choices"][number]>();
  let url = "",
    used = first;
  let primaryUrl = "";
  for (const q of attempts) {
    if (Date.now() - started > 17000) break;
    const result = await search(q, true);
    url = result.url;
    used = q;
    for (const c of result.choices) {
      const corroborated = suggestions.some(
        (s) =>
          s.title === c.title &&
          normalizeName(s.artist) === normalizeName(c.artist),
      );
      const hasArtist =
        !artist ||
        corroborated ||
        normalizeName(c.artist) === normalizeName(artist) ||
        normalizeName(c.artist).startsWith(normalizeName(artist) + "feat");
      if (!hasArtist) continue;
      if (corroborated) confirmed.add(c.id);
      seen.set(c.id, c);
    }
    const sorted = rank([...seen.values()], targets, false, true);
    // A metadata alias is evidence for a specific artist/title pair only.
    const verified = [...seen.values()].filter((c) => confirmed.has(c.id));
    const local = resolveTitle(sorted, targets);
    const candidates = local.candidates.length ? local.candidates : verified;
    const auto = local.candidates.length
      ? local.auto
      : suggestions.length === 1
        ? verified[0]
        : undefined;
    if (
      candidates.length &&
      q === first &&
      alternate &&
      Date.now() - started < 17000
    ) {
      primaryUrl = url;
      continue;
    }
    if (candidates.length)
      return {
        url: primaryUrl || url,
        keyword: primaryUrl ? first : q,
        options: visible,
        choices: annotated([
          ...candidates,
          ...sorted.filter((c) => !candidates.includes(c)),
        ]),
        auto,
        note: auto
          ? undefined
          : "여러 곡이 일치합니다. 제목과 가수를 선택하세요.",
      };
    if (
      scope === "통합" &&
      !artist &&
      q === first &&
      search === cross &&
      useSongPage(q) &&
      !english.length
    ) {
      // Preserve the exact-artist fallback for Latin names outside the lexicon.
      const link = new URL(joy + "cross");
      link.search = new URLSearchParams({ match: "1", keyword: q }).toString();
      const id = artistId(await page(link), q, true);
      if (id) result.artistUrl = joy + "artist/" + id;
      else attempts.splice(2);
    }
    if (scope === "통합" && !artist && q === first && result.artistUrl) {
      const songs = await artistSongs(result.artistUrl);
      return {
        ...songs,
        keyword: q,
        options: visible,
        choices: annotated(songs.choices),
        artistOnly: true,
      };
    }
  }
  return {
    artistMismatch: !!artist,
    url,
    keyword: used,
    options: visible,
    choices: annotated(rank([...seen.values()], targets, false, true)),
    note: artist
      ? "해당 가수의 곡을 확인하지 못했습니다."
      : "일치하는 원제 미확인 · 다른 표기나 가수를 선택하세요.",
  };
}
export const joySearch: Provider = {
  async lookup(q) {
    const { choices, url: href } = await cross(q);
    choices.sort((a, b) => titleRank(a.title, q) - titleRank(b.title, q));
    const result: Result = { hits: [], choices, url: href };
    if (!choices.length) return result;
    if (/[가-힣]/.test(q) && titleRank(choices[0].title, q) === 2) {
      result.note =
        "제목이 일치하지 않습니다. 아래에서 원제와 가수를 확인하고 선택하세요.";
      return result;
    }
    // Follow only one detail per user action. Never enumerate the list.

    try {
      result.hits = (await detail.lookup(choices[0].id)).hits;
      result.choices.shift();
    } catch (err) {
      if (err instanceof LimitError) throw err;
      result.note =
        err instanceof Error && /^(잠시|공식|배포)/.test(err.message)
          ? err.message
          : "상세 조회 실패";
    }
    return result;
  },
};
