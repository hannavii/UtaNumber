// Local search suggestions only. No song IDs, result rows or network lookups.
// Compose the longest recognized words; do not translate only half a query.
export const words: Record<string, string> = {
  작은: "小さな",
  큰: "大きな",
  새로운: "新しい",
  하얀: "白い",
  검은: "黒い",
  푸른: "青い",
  파란: "青い",
  빨간: "赤い",
  붉은: "赤い",
  마지막: "最後",
  영원: "永遠",
  슬픈: "悲しい",
  아름다운: "美しい",
  잔혹한: "残酷な",
  봄: "春",
  여름: "夏",
  가을: "秋",
  겨울: "冬",
  새벽: "夜明け",
  아침: "朝",
  밤: "夜",
  저녁: "夕方",
  오늘: "今日",
  내일: "明日",
  어제: "昨日",
  시간: "時間",
  미래: "未来",
  세상: "世界",
  세계: "世界",
  별: "星",
  달: "月",
  태양: "太陽",
  빛: "光",
  하늘: "空",
  비: "雨",
  눈: "雪",
  꽃: "花",
  벚꽃: "桜",
  바람: "風",
  바다: "海",
  강: "川",
  숲: "森",
  구름: "雲",
  무지개: "虹",
  새: "鳥",
  나비: "蝶",
  길: "道",
  사랑: "恋",
  노래: "歌",
  꿈: "夢",
  목소리: "声",
  마음: "心",
  약속: "約束",
  기억: "記憶",
  이야기: "物語",
  편지: "手紙",
  이름: "名前",
  천사: "天使",
  테제: "テーゼ",
  레몬: "Lemon",
  문: "ドア",
  너: "君",
  나: "僕",
  우리: "僕ら",
  당신: "あなた",
  그대: "君",
  의: "の",
  에: "に",
  을: "を",
  를: "を",
  이: "が",
  가: "が",
  와: "と",
  과: "と",
  까지: "まで",
  에서: "で",
  달리다: "駆ける",
  모르는: "知らない",
};
export const readings: Record<string, string> = {
  치이사나: "小さな",
  오오키나: "大きな",
  아오이: "青い",
  시로이: "白い",
  아카이: "赤い",
  쿠로이: "黒い",
  카나시이: "悲しい",
  잔코쿠나: "残酷な",
  텐시: "天使",
  테제: "テーゼ",
  테에제: "テーゼ",
  호시: "星",
  츠키: "月",
  소라: "空",
  유키: "雪",
  하나: "花",
  아메: "雨",
  카제: "風",
  우미: "海",
  카와: "川",
  사쿠라: "桜",
  하루: "春",
  나츠: "夏",
  아키: "秋",
  후유: "冬",
  요루: "夜",
  아사: "朝",
  세카이: "世界",
  미라이: "未来",
  히카리: "光",
  코이: "恋",
  아이: "愛",
  우타: "歌",
  유메: "夢",
  코에: "声",
  코코로: "心",
  야쿠소쿠: "約束",
  모노가타리: "物語",
  나마에: "名前",
  키미: "君",
  보쿠: "僕",
  와타시: "私",
  아나타: "あなた",
  노: "の",
  니: "に",
  토: "と",
  오: "を",
  가: "が",
  마데: "まで",
  카케루: "駆ける",
  시라나이: "知らない",
};
function compose(input: string, dict: Record<string, string>) {
  let out = "";
  for (let i = 0; i < input.length;) {
    let part = "";
    for (let n = Math.min(6, input.length - i); n > 0; n--) {
      const s = input.slice(i, i + n);
      if (dict[s]) {
        part = s;
        break;
      }
    }
    if (!part) return "";
    out += dict[part];
    i += part.length;
  }
  return out;
}
// Korean spellings can lose vowel length and voicing. Show candidates first.
const kana = new Map<string, string>();
for (const line of [
  "아 이 우 에 오 あいうえお",
  "카 키 쿠 케 코 かきくけこ",
  "가 기 구 게 고 がぎぐげご",
  "사 시 스 세 소 さしすせそ",
  "자 지 즈 제 조 ざじずぜぞ",
  "타 치 츠 테 토 たちつてと",
  "다 지 즈 데 도 だじずでど",
  "나 니 누 네 노 なにぬねの",
  "하 히 후 헤 호 はひふへほ",
  "바 비 부 베 보 ばびぶべぼ",
  "파 피 푸 페 포 ぱぴぷぺぽ",
  "마 미 무 메 모 まみむめも",
  "라 리 루 레 로 らりるれろ",
  "야 유 요 와 やゆよわ",
  "샤 슈 쇼 しゃしゅしょ",
  "챠 츄 쵸 ちゃちゅちょ",
  "쟈 쥬 죠 じゃじゅじょ",
  "캬 큐 쿄 きゃきゅきょ",
  "료 류 랴 りょりゅりゃ",
  "주 じゅ",
  "체 쉐 졔 ちぇしぇじぇ",
  "위 웨 워 うぃうぇうぉ",
  "훼 휘 훠 ふぇふぃふぉ",
  "쯔 쓰 つす",
  "까 끼 꾸 께 꼬 かきくけこ",
  "또 따 떼 뜨 띠 とたてつち",

  "크 그 드 브 프 트 애 패 배 개 내 대 래 매 새 태 해 くぐどぶぷとえぺべげねでれめせてへ",
  "묘 먀 뮤 みょみゃみゅ",
  "차 추 초 ちゃちゅちょ",
  "규 교 갸 ぎゅぎょぎゃ",
  "효 휴 햐 ひょひゅひゃ",
  "뇨 뉴 냐 にょにゅにゃ",
]) {
  const cells = line.split(" "),
    jp = cells.pop()!,
    width = jp.length / cells.length;
  cells.forEach((c, i) => {
    if (!kana.has(c)) kana.set(c, jp.slice(i * width, (i + 1) * width));
  });
}
export function phonetic(input: string) {
  let out = "";
  for (const c of input) {
    const final = (c.charCodeAt(0) - 0xac00) % 28;
    const base = kana.get(String.fromCharCode(c.charCodeAt(0) - final));
    const suffix =
      final === 0
        ? ""
        : final === 8
          ? "る"
          : [4, 16, 21].includes(final)
            ? "ん"
            : [1, 19].includes(final)
              ? "っ"
              : null;
    if (!base || suffix === null) return "";
    out += base + suffix;
  }
  return out;
}
// Japanese titles can write a noun in kana even in otherwise mixed text.
function orthographies(value: string) {
  const alternatives = [value];
  for (const [kanji, kana] of Object.entries({
    歌: "うた",
    君: "きみ",
    僕: "ぼく",
    愛: "あい",
    恋: "こい",
    夢: "ゆめ",
    花: "はな",
    星: "ほし",
  })) {
    if (value.includes(kanji)) alternatives.push(value.replaceAll(kanji, kana));
  }
  return alternatives;
}
export function suggest(term: string, scope: string) {
  const input = term.normalize("NFKC").replace(/\s/g, "");
  if (!/^[가-힣]{2,80}$/.test(input) || scope === "가수" || scope === "원제")
    return [];
  const hira = phonetic(input);
  const kata = hira.replace(/[ぁ-ゖ]/g, (c) =>
    String.fromCharCode(c.charCodeAt(0) + 96),
  );
  return [
    ...new Set(
      [
        ...(scope === "발음" ? [] : orthographies(compose(input, words))),
        ...(scope === "번역"
          ? []
          : [...orthographies(compose(input, readings)), hira, kata]),
      ].filter(Boolean),
    ),
  ];
}

// These are offered as buttons, never sent automatically.
export function tjVariants(term: string) {
  const alternatives = [
    term.replace(/…/g, "..."),
    term.replace(/([一-龯])ノ(?=[一-龯])/g, "$1の"),
    term.replaceAll("ラブ", "ラヴ"),
    term.replaceAll("ラヴ", "ラブ"),
    term.split(/[・…（(]|(?<=[ァ-ヶー])と(?=[ァ-ヶー])/u)[0],
  ];
  return [...new Set(alternatives.filter((s) => s !== term && s.length >= 3))];
}

const hangul = new Map<string, string>();
for (const [ko, ja] of kana) if (!hangul.has(ja)) hangul.set(ja, ko);
// Approximation only. Do not invent a reading for unmapped kanji.
export function koreanReading(hira: string) {
  if (/[一-龯々]/.test(hira) || !/[ぁ-ゖ]/.test(hira)) return "";
  let out = "";
  for (let i = 0; i < hira.length; i++) {
    const pair = hangul.get(hira.slice(i, i + 2));
    if (pair) {
      out += pair;
      i++;
      continue;
    }
    const c = hira[i];
    if (c === "ー") continue;
    if (
      (c === "ん" || c === "っ") &&
      /[가-힣]$/.test(out) &&
      (out.charCodeAt(out.length - 1) - 0xac00) % 28 === 0
    ) {
      out =
        out.slice(0, -1) +
        String.fromCharCode(
          out.charCodeAt(out.length - 1) + (c === "ん" ? 4 : 19),
        );
      continue;
    }
    out += hangul.get(c) ?? (c === "を" ? "오" : c);
  }
  return /[ぁ-ゖ]/.test(out) ? "" : out;
}
