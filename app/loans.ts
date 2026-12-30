import dictionary from "../lexicon/loans.json" with { type: "json" };
// General vocabulary, not recording aliases. Commas mark alternative readings.
const vocabulary = `
sister 시스터,씨스터,시스타 シスター
brother 브라더,브러더 ブラザー
father 파더 ファザー
mother 마더 マザー
family 패밀리 ファミリー
friend 프렌드,프랜드 フレンド
friends 프렌즈 フレンズ
boy 보이 ボーイ
girl 걸 ガール
lady 레이디 レディ
baby 베이비,베이베 ベイビー,ベビー
man 맨 マン
woman 우먼 ウーマン
child 차일드 チャイルド
children 칠드런 チルドレン
king 킹 キング
queen 퀸 クイーン
princess 프린세스 プリンセス
prince 프린스 プリンス
hero 히어로,히로 ヒーロー
monster 몬스터 モンスター
ghost 고스트 ゴースト
angel 엔젤,앤젤 エンジェル
devil 데빌 デビル
dog 독,도그,덕 ドッグ
cat 캣 キャット
bird 버드 バード
butterfly 버터플라이 バタフライ
fish 피시,피쉬 フィッシュ
under 언더,언다 アンダー
over 오버 オーバー
up 업 アップ
down 다운 ダウン
out 아웃 アウト
in 인 イン
on 온 オン
off 오프 オフ
back 백,빽,백크 バック
kick 킥,키크 キック
push 푸시,푸쉬 プッシュ
pull 풀 プル
jump 점프 ジャンプ
run 런 ラン
walk 워크 ウォーク
stop 스톱,스탑 ストップ
go 고,고우 ゴー
come 컴 カム
stay 스테이 ステイ
fly 플라이 フライ
high 하이 ハイ
fall 폴 フォール
rise 라이즈 ライズ
first 퍼스트,퍼스뜨 ファースト
second 세컨드 セカンド
last 라스트,래스트 ラスト
next 넥스트 ネクスト
one 원 ワン
two 투 ツー
three 쓰리,스리 スリー
zero 제로 ゼロ
love 러브,러부 ラブ,ラヴ
lover 러버 ラバー
lovers 러버스,러버즈 ラバーズ
lovely 러블리 ラブリー
hate 헤이트 ヘイト
heart 하트 ハート
soul 소울 ソウル
mind 마인드 マインド
body 바디 ボディ
life 라이프 ライフ
live 라이브 ライブ,ライヴ
lemon 레몬 レモン
apple 애플 アップル
orange 오렌지 オレンジ
cherry 체리 チェリー
sugar 슈거 シュガー
honey 허니 ハニー
sweet 스위트,스윗 スイート,スウィート
bitter 비터 ビター
chocolate 초콜릿,초콜렛 チョコレート
pretend 프리텐드,프리탠드 プリテンド
pretender 프리텐더,프리탠더,프리텐더어 プリテンダー
cry 크라이 クライ
smile 스마일 スマイル
laugh 래프 ラフ
tears 티어스,티어즈 ティアーズ
happy 해피 ハッピー
sad 새드 サッド
blue 블루 ブルー
black 블랙 ブラック
white 화이트 ホワイト
red 레드 レッド
green 그린 グリーン
yellow 옐로,옐로우 イエロー
pink 핑크 ピンク
gold 골드 ゴールド
silver 실버 シルバー
color 컬러,칼라 カラー
peace 피스 ピース
piece 피스 ピース
sign 사인,싸인 サイン
signal 시그널 シグナル
noise 노이즈 ノイズ
voice 보이스 ボイス
sound 사운드 サウンド
music 뮤직 ミュージック
song 송 ソング
dance 댄스,단스 ダンス
dancing 댄싱 ダンシング
sing 싱 シング
rock 록,락 ロック
pop 팝 ポップ
beat 비트 ビート
rhythm 리듬 リズム
melody 멜로디 メロディー,メロディ
piano 피아노 ピアノ
guitar 기타 ギター
radio 라디오 ラジオ
show 쇼 ショー
time 타임 タイム
night 나이트 ナイト
day 데이 デイ
days 데이즈 デイズ
today 투데이 トゥデイ
tomorrow 투모로우,투머로우 トゥモロー
yesterday 예스터데이 イエスタデイ
morning 모닝 モーニング
evening 이브닝 イブニング
midnight 미드나이트 ミッドナイト
summer 서머,썸머 サマー
winter 윈터 ウィンター
spring 스프링 スプリング
snow 스노우,스노 スノー
rain 레인 レイン
wind 윈드 ウィンド
fire 파이어 ファイア,ファイヤー
water 워터 ウォーター
sky 스카이 スカイ
sun 선,썬 サン
moon 문 ムーン
star 스타,스따 スター
stars 스타즈 スターズ
light 라이트 ライト
shine 샤인 シャイン
flower 플라워 フラワー
rose 로즈 ローズ
ocean 오션 オーシャン
sea 씨 シー
world 월드 ワールド
earth 어스 アース
city 시티 シティ
home 홈 ホーム
house 하우스 ハウス
road 로드 ロード
train 트레인 トレイン
car 카 カー
drive 드라이브 ドライブ
dream 드림 ドリーム
dreams 드림즈 ドリームズ
story 스토리 ストーリー
magic 매직 マジック
fantasy 판타지,팬터지 ファンタジー
secret 시크릿,시크렛 シークレット
memory 메모리 メモリー
future 퓨처,퓨쳐 フューチャー
forever 포에버 フォーエバー
always 올웨이즈 オールウェイズ
never 네버 ネバー
again 어게인 アゲイン
new 뉴 ニュー
old 올드 オールド
good 굿 グッド
bad 배드 バッド
big 빅 ビッグ
little 리틀 リトル
long 롱 ロング
short 쇼트 ショート
beautiful 뷰티풀 ビューティフル
perfect 퍼펙트 パーフェクト
crazy 크레이지 クレイジー
wild 와일드 ワイルド
free 프리 フリー
true 트루 トゥルー
real 리얼 リアル
super 슈퍼 スーパー
only 온리 オンリー
all 올 オール
every 에브리 エブリ
my 마이 マイ
your 유어 ユア
you 유 ユー
me 미 ミー
we 위 ウィー
i 아이 アイ
the 더,디 ザ
a 에이 エー
to 투 トゥ
for 포 フォー
and 앤드,앤 アンド
of 오브 オブ
with 위드 ウィズ
without 위드아웃 ウィズアウト
hello 헬로,헬로우 ハロー
bye 바이 バイ
goodbye 굿바이 グッバイ
kiss 키스 キス
call 콜 コール
name 네임 ネーム
tell 텔 テル
say 세이 セイ
please 플리즈 プリーズ
make 메이크 メイク
take 테이크 テイク
break 브레이크 ブレイク
start 스타트 スタート
end 엔드 エンド
`;
type Word = { latin: string; kana: string };
const index = new Map<string, Word[]>();
const compact = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "");
for (const [latin, ko, ja] of [
  ...vocabulary
    .trim()
    .split("\n")
    .map((r) => r.split(" ")),
  ...dictionary,
]) {
  const word = { latin, kana: ja.split(",")[0] };
  for (const form of [latin, ...ko.split(","), ...ja.split(",")]) {
    const key = compact(form);
    const prior = index.get(key) ?? [];
    if (!prior.some((w) => w.latin === latin)) index.set(key, [...prior, word]);
  }
}
// Keep only full segmentations, preferring fewer, longer words. Never send
// partial transliterations of arbitrary Korean sentences to a provider.
export function loanForms(term: string) {
  const s = compact(term);
  if (s.length < 2 || s.length > 60 || !/^[가-힣ァ-ヶーa-z]+$/.test(s))
    return [];
  const paths: Word[][][] = Array.from({ length: s.length + 1 }, () => []);
  paths[0] = [[]];
  for (let i = 0; i < s.length; i++) {
    for (const path of paths[i]
      .sort((a, b) => a.length - b.length)
      .slice(0, 4)) {
      if (path.length >= 6) continue;
      for (let j = Math.min(s.length, i + 12); j > i; j--) {
        for (const w of index.get(s.slice(i, j)) ?? [])
          paths[j].push([...path, w]);
      }
    }
  }
  const complete = paths[s.length]
    .sort((a, b) => a.length - b.length)
    .slice(0, 4);
  const forms = complete.flatMap((path) => {
    const words = path.map((w) => w.latin);
    return [words.join(" "), words.join(""), path.map((w) => w.kana).join("")];
  });
  return [...new Set(forms)];
}
