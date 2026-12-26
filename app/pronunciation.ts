import { phonetic } from "./query.ts";

// Reusable loan words and affixes. Keep Latin text and kanji intact.
const loans = new Map(
  Object.entries({
    도쿄: "トーキョー",
    게토: "ゲットー",
    레이디: "レディ",
    메이드: "メイド",
    뱀파이어: "ヴァンパイア",
    바이올린: "ヴァイオリン",
    바이러스: "ウイルス",
    텔레: "テレ",
    비보이: "ビーボーイ",
    보이: "ボーイ",
    걸: "ガール",
    고스트: "ゴースト",
    룰: "ルール",
    록: "ロック",
    락: "ロック",
    러브: "ラブ",
    스타: "スター",
    나이트: "ナイト",
    블루: "ブルー",
    하트: "ハート",
    마이: "マイ",
    뮤직: "ミュージック",
    라이트: "ライト",
    월드: "ワールド",
    투르: "ツル",
    르: "ル",
    투: "ツ",
    디: "ディ",
    티: "ティ",
    캐: "キャ",
    더: "ダー",
    러: "ラ",
    터: "ター",
    퍼: "ファ",
    쇼: "ショ",
    파이어: "ファイア",
  }),
);
const kata = (s: string) =>
  s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 96));
const hira = (s: string) =>
  s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));

function segment(s: string, words: Record<string, string[]>) {
  const best = new Array<{ cost: number; text: string }>(s.length + 1);
  best[s.length] = { cost: 0, text: "" };
  for (let i = s.length - 1; i >= 0; i--) {
    for (let n = Math.min(10, s.length - i); n; n--) {
      const tail = best[i + n];
      if (!tail) continue;
      const token = s.slice(i, i + n);
      const loan =
        loans.get(token) ??
        (n >= 2
          ? words[token]?.find((v) => /^[ァ-ヶー]+$/.test(v))
          : undefined);
      const part = loan || (n === 1 && phonetic(token));
      if (!part) continue;
      const cost = tail.cost + (loan ? 1 : 3);
      if (!best[i] || cost < best[i].cost)
        best[i] = { cost, text: kata(part) + tail.text };
    }
  }
  return best[0]?.text ?? s;
}

export function spellings(input: string, words: Record<string, string[]>) {
  const full = input.replace(/[가-힣]+/g, (s) => segment(s, words));
  if (/[가-힣]/.test(full)) return [];
  const forms = [full, hira(full)];
  const compact = full.replace(/[ッー]/g, "");
  forms.push(compact, hira(compact));
  for (const group of [
    "カガ",
    "キギ",
    "クグ",
    "ケゲ",
    "コゴ",
    "サザ",
    "シジ",
    "スズ",
    "セゼ",
    "ソゾ",
    "タダ",
    "テデ",
    "トド",
    "ハバパ",
    "ヒビピ",
    "フブプ",
    "ヘベペ",
    "ホボポ",
    "ヤャ",
    "ユュ",
    "ヨョ",
  ]) {
    for (let i = 0; i < full.length; i++)
      if (group.includes(full[i])) {
        for (const c of group)
          if (c !== full[i])
            forms.push(full.slice(0, i) + c + full.slice(i + 1));
      }
  }
  return [...new Set(forms)];
}
