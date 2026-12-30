# 출처 검토 기록 · #2 #4 #6

## 2026-12-21 UTC · 새 실행 환경

실행 버전과 최신 게시 버전 일치, 추가 허용 6개 확인. 아래는 직접 요청한 경로의 결과다. 이전 403 기록은 과거 환경에 해당한다.

| 공식 경로 | 응답 및 확인 범위 |
|---|---|
| [TJ 반주곡 검색](https://www.tjmedia.com/song/accompaniment_search) | 200. 공개 GET 폼의 일본곡 JPN, 곡제목 1, searchTxt로 원제 조회. 星空のSpica와 innocent starter는 가수와 곡번호 확인. 微笑みのプルマージュ는 결과 없음. 기종별 적용 미확인. 하단 정책 목록에서 곡 DB 이용 허가나 공개 API 사양을 확인하지 못했다. |
| [JOYSOUND 검색](https://www.joysound.com/web/search) | 200. 아래 3곡 모두 상세 페이지 200. 업소용 표준 버전의 배포 완료 및 X1·MAX GO 등 대응 표시 확인. innocent starter의 첫 항목은 본인 영상 버전이므로 표준 버전과 별도 대조했다. |
| [가정용](https://living.joysound.com/) | 200. 세 곡 각각의 가정용 항목에서 JOYSOUND.TV Plus 배포와 PS4 및 PS5 하위 호환 표시 확인. [제품 안내](https://living.joysound.com/ps4/)와 [FAQ](https://living.joysound.com/ps4/faq/)상 일본 국내용 PS4 소프트웨어. PS5 전용판이나 한국 지원 근거는 없다. [신곡·순위](https://living.joysound.com/songs/)는 여러 서비스 공통이며 전체 목록이 아니다. |
| www.joysound.tv | 503, 상위 연결 시간 초과. 제품 안내 링크로 교체했다. |
| [일본 마네키네코](https://www.karaokemanekineko.jp/) | 200. 한국 링크는 manekineko.co.kr로 연결된다. 허용 목록 밖이라 접속하지 않았다. |
| www.manekineko.kr | CONNECT 403. 한국 운영사와 지점 기종은 미확인이다. |

[사이트 정책](https://www.joysound.com/web/s/pages/usage)의 무단 복제·변경 제한과 [회원 약관](https://www.joysound.com/web/s/pages/member) 제14조 제1항 (18)·(19)의 재배포·복제 제한을 확인했다. 검토한 각 서비스에서 자동 수집, 저장, 가공, 공개 재배포를 허용하는 API나 목록 계약은 확인하지 못했다. 개별 대조 결과와 링크만 기록하고 공식 원문, 신규 번호 및 목록은 앱에 저장하지 않았다. 실제 기기 재생은 시험하지 않았다.

검색 결과 부재만으로 미수록 처리하지 않는다. 업소용과 가정용 번호, 일본과 한국 지점의 서비스 일치를 추정하지 않는다. 공개 API가 확인되지 않으면 운영사가 이용을 허가한 파일 또는 개별 확인 자료를 수동 검수해 JSON으로 편입한다. 허가 전에는 외부 직접 조회만 안내한다. 약관 문의 발송이나 계약은 별도 승인 후 진행한다.

## GitHub 이슈 기반 자동화

- [GitHub 공식 문서 원문](https://github.com/github/docs/blob/main/content/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task.md)에서 이슈를 Copilot에 할당하면 PR이 생성되는 기능을 확인했다. 지원 플랜과 저장소 정책 확인이 필요하다.
- [OpenAI 공식 Codex Action](https://github.com/openai/codex-action)을 GitHub Actions의 issues.labeled 이벤트와 연결할 수 있다. OpenAI 프로젝트 OIDC 신뢰 설정 또는 Actions secret의 OPENAI_API_KEY와 사용료 승인이 필요하다. 신뢰하는 관리자만 작업 라벨을 붙이도록 제한하고, 이슈 본문은 신뢰하지 않는다. 읽기 전용 실행과 검토된 변경의 PR 게시 권한을 분리한다. 자동 병합 및 배포는 제외한다.
- 인증 및 비용 승인이 없어 자동 실행을 켜지 않았다. 현재 세션 이후 상시 감시는 수행되지 않는다.

## 재조사 및 실제 곡 대조 기록

네트워크와 권리는 별도로 판단한다. 사용자 설정 저장 후 새 연결로 재시도했으나 현재 대화의 강제 적용 정책에는 추가 호스트가 0개였고 최신 게시 버전과 실행 버전이 달랐다. JOYSOUND 검색·곡 상세, TJ, 가정용 사이트와 마네키네코 두 후보 모두 프록시 CONNECT 403이었다. 사이트 HTTP 응답은 받지 못했다. Wikidata와 MusicBrainz의 라이선스 안내도 이 환경에서는 조회되지 않았다. 이들 메타데이터만으로 노래방 수록을 판정할 수 없다.

### 참고곡 4건

- [기종별 곡 목록 원문](https://github.com/sakurayoru/nanoha_karaoke_search/blob/0e676c48a1a0cce1454eb8c062efbeb1d8289a0e/json/nanoha_song.json)의 3개 항목을 대조했다. [설명](https://github.com/sakurayoru/nanoha_karaoke_search/blob/0e676c48a1a0cce1454eb8c062efbeb1d8289a0e/README.md)은 2020-01-30 기준이다. [표시 코드](https://github.com/sakurayoru/nanoha_karaoke_search/blob/0e676c48a1a0cce1454eb8c062efbeb1d8289a0e/js/nanoha_karaoke.js)에서 JOYstandard는 표준 선곡 번호, JOYURL은 곡 페이지 ID로 확인했다. JOYhome으로 PS4·PS5를 추정하지 않았다.
- [원 프로젝트 MIT 고지](public/nanoha-MIT.txt)를 포함하고 개별 사실만 기록했다. 원 프로젝트의 라이선스는 JOYSOUND의 공식 인증이나 운영사 DB 수집·배포 허가를 보장하지 않는다. 원본 DB 복제와 서비스 공개는 보류한다.
- [な～にP의 창작자 안내](https://github.com/niusounds/na-ni-p/blob/1b9e39c830816b186d8af89646a23261ebeb496c/README.md)는 迷響詩酔의 JOYSOUND 배포를 언급한다. 기종이나 번호는 명시하지 않아 안내 링크와 제목·아티스트만 반영했다. 가사와 음원은 사용하지 않았다.

| 곡 | 아티스트 | 당시 표준 선곡 번호 | 곡 페이지 ID |
|---|---|---|---|
| 星空のSpica | 田村ゆかり | 162880 | [103351](https://www.joysound.com/web/search/song/103351) |
| 微笑みのプルマージュ | 田村ゆかり | 199149 | [232217](https://www.joysound.com/web/search/song/232217) |
| innocent starter | 水樹奈々 | 65127 | [46789](https://www.joysound.com/web/search/song/46789) |

### TJ 및 후속 검증

[번호책](https://github.com/Alfex4936/tj-media-karaoke-api), [KaraokeAPI](https://github.com/Hyper4j/KaraokeAPI), [tj-mcp](https://github.com/ara-hwang/tj-mcp)는 제3자 프로젝트다. 코드 공개와 운영사 데이터 재배포 허가를 구분하여 자료를 가져오지 않았다. tj-mcp 문서의 [검색 화면 후보](https://www.tjmedia.com/song/accompaniment_search)는 위 새 환경에서 확인했다. 공식 API 사양과 이용 조건이 확인되기 전에는 자동 조회하지 않는다.

### 추가 비용 없는 협업

현재 공개 저장소의 표준 Ubuntu 러너는 [GitHub 공식 과금 문서](https://github.com/github/docs/blob/main/data/reusables/actions/actions-billing.md)상 무료다. PR 이벤트에서 읽기 권한으로 테스트와 빌드만 실행한다. 비공개 전환 시 작업을 건너뛴다. Codex 세션은 npm run feedback으로 현재 GitHub 권한을 재사용하여 열린 이슈와 PR, 대화 댓글, 리뷰, 코드 댓글을 조회한다. 댓글을 명령으로 실행하지 않는다. 별도 모델 호출·유료 봇·상시 AI 실행은 포함하지 않는다.

## 2026-12-21 UTC · 개인 이용과 공개 서비스

| 대상 | 개인 기기에서만 사용 | 무료 공개 웹서비스 및 상업 이용 |
|---|---|---|
| TJ | [공식 검색](https://www.tjmedia.com/song/accompaniment_search)에서 사용자가 직접 확인할 수 있다. [포스터·속지](https://www.tjmedia.com/support/poster?cate_cd=P06)에 일본애니송북과 가정용반주기노래책자 분류가 있다. 파일별 이용권과 자동 저장 허용 여부는 미확인이다. | 검색 폼은 화면 조회 경로다. 공개 API 문서·대량 파일 제공 계약·재배포 허가는 검토한 페이지에서 확인하지 못했다. [비즈니스제안](https://www.tjmedia.com/support/business_apply)은 개인도 접수할 수 있다. 제출 후 수정 불가, 개인정보 제공이 필요하다. |
| JOYSOUND | 위 사이트 정책 및 회원 약관 제14조에 따라 개인 열람과 대량 복제·외부 전송을 구분한다. PS4 소프트웨어의 일본 국내 이용 조건은 웹 데이터 이용권을 부여하지 않는다. | 상세 페이지 및 가정용 신곡 안내는 개별 확인용이다. 검토한 화면과 [지원 안내](https://www.joysound.com/web/s/support)에서 재사용 가능한 공식 API 사양·정기 파일·요금표를 확인하지 못했다. 무료 공개와 광고·유료 모델별로 별도 확인이 필요하다. |

현재는 자체 작성한 검색용 표현, 출처와 고지를 유지한 기존 참고 자료, 사용자가 직접 입력하는 로컬 별칭을 사용한다. 원자료에 대한 권리가 불명확한 제3자 API와 파일은 보류한다. 사업자 제공 계약 또는 이용 범위가 명시된 자료를 확보하면 서비스·기종·지역·버전별 검증 후 반영한다. 서버 캐시만 허용된 자료는 클라이언트 JSON이나 공개 Git 이력에 넣지 않는다. 저장·번역·표시·갱신·삭제 조건은 [미발송 문의안](INQUIRIES.md)에서 각각 확인하도록 했다.

한국 지점은 일본 공식 링크의 원래 HTTP 경로에서 Domain forbidden, HTTPS에서 CONNECT 403을 받았다. 실행 환경의 허용 목록에는 기존 6개만 표시됐다. 운영사 답변으로 해석하지 않는다. 지점명·방 종류·모델·계약 서비스·기준일을 명시한 공식 안내나 공개 허가를 받은 회신이 확보될 때까지 지점별 수록 판정을 보류한다.

## 2026-12-23 UTC · 개인이 요청한 실시간 조회

사용자가 선택한 공개 페이지의 제목·가수·표시 번호와 버전·출처만 전달한다. 개별 사실 확인과 사이트 문서 복제, 대량 색인 생성, 상시 동기화, 공개 재배포의 범위를 구분한다. 공식 제휴 API나 자동화에 대한 명시적 허가를 확인한 것은 아니다.

- [TJ 검색](https://www.tjmedia.com/song/accompaniment_search)은 GET 폼의 nationType=JPN, strType=1, searchTxt로 일본곡 제목을 조회한다. 공백은 %20으로 전송한다. 첫 페이지의 각 목록 행에서 곡번호·제목·가수만 짝지어 표시한다. [접근 규칙](https://www.tjmedia.com/robots.txt)의 /error/, /upload/, /resources/admin/은 사용하지 않는다.
- [JOYSOUND 공개 검색 예](https://www.joysound.com/web/search/cross?match=1&keyword=innocent%20starter)는 [검색 링크 사례](https://github.com/Koios1143/uta-list/blob/f90c4dfbd68f2959ad2a1f763186c1c8aaef1411/src/lib/karaokeLinks.ts)에서 경로를 확인하고 공식 응답의 검색 탭과 곡 링크를 대조했다. GET의 keyword, match=1로 조회한다. 일치하는 제목을 우선하고 첫 후보 상세 한 건에서 배포 완료 상태와 기종이 붙은 曲番号만 읽는다. 다른 후보는 사용자 선택 시에만 조회한다. 페이지 ID나 순위, 가사 링크로 번호를 추정하지 않는다.
- [PS4 설명서](https://living.joysound.com/ps4/manual/)의 검색 방식은 곡명·가수명·키워드·선곡 번호다. 가정용 상세에 JOYSOUND.TV Plus가 명시된 번호만 PS에 표시한다. PS5는 하위 호환 문구도 확인한다. 일본 국내용이며 실기 시험은 하지 않았다.
- [JOYSOUND 접근 규칙](https://www.joysound.com/robots.txt)의 /utasuki/ 및 /web/joy/movie/는 사용하지 않는다. 5초 지연 지시는 Meta-ExternalAgent 및 ByteSpider 대상이다. [회원약관](https://www.joysound.com/web/s/pages/member) 제14조 제1항 (17)·(18)·(19)·(33)의 분석, 복제·배포 및 프로그램을 통한 회원 가입·이용 관련 제한과 [사이트 정책](https://www.joysound.com/web/s/pages/usage)을 고려해 비공개 API 분석, 회원 인증·쿠키, 문서 재게시를 제외했다. robots 규칙은 권리 허가서가 아니다.
- 공개 화면의 개별 조회에 보수적으로 프로세스별 같은 호스트 요청 간 최소 1.5초를 적용한다. 검색 응답 후 상세 조회에도 직전 요청 시작부터 남은 대기 시간을 적용한다. HTTP 429·503 때 최소 60초 또는 더 긴 Retry-After까지 중지한다. 오류 응답을 자동 재시도하거나 리디렉션을 따르거나 페이지를 순회하지 않는다. 사이트가 거부하거나 형식이 달라지면 실패로 처리한다. 공개 서비스로 전환하기 전 이용 조건과 한도를 운영사에 다시 확인한다.
- 한국 마네키네코는 실행 환경에서 HTTPS CONNECT 403을 재확인했다. 지점별 노래방 기종은 미확인이며 개인 메모의 번호로 지점 수록을 검증하지 않는다.

## #11 · 2026-12-23 UTC 실검색 검증 방법

같은 공식 응답을 두 경로로 대조했다. 제품은 Cheerio를 사용했다. 별도 검증에서는 브라우저 DOMParser로 TJ의 곡번호로 시작하는 행과 JOYSOUND의 曲番号가 포함된 최하위 목록 항목을 읽었다. 출처 URL, 곡명, 가수, 버전과 지원 서비스로 대조한 후 실제 복사 버튼을 클릭해 클립보드 값을 확인했다. 같은 번호가 서로 다른 서비스에 표시되어도 서비스별로 비교했다. 검색 순위가 다른 커버는 대상 곡의 성공으로 세지 않았다.

보고서에는 사용자가 지정한 검증 범위의 비교 결과만 전달했다. JOYSOUND 첫 상세 및 직접 선택한 상세 외에 모든 커버와 페이지를 자동 순회하지 않았다. 실검색을 정기 작업이나 CI로 만들지 않았다. 화면의 번호와 실기 재생 가능 여부는 별도다.

## #12 · 한국어로 원제 식별

- 실제 확인한 [통합 검색](https://www.joysound.com/web/search/cross?match=1&keyword=あいみょん)의 曲一覧이 원제 후보의 근거다. 歌詞一覧에만 등장한 곡을 제외한다. 가수 범위에서는 검색 결과의 숫자 형식 가수 링크 한 개에서 [가수 페이지](https://www.joysound.com/web/search/artist/402995)의 곡명을 확인한다. 동일 표기가 없으면 공식 첫 가수를 사용하므로 동명이인과 오인식이 가능하다. 각 페이지에서 보이는 곡만 사용하며 추가 페이지를 수집하지 않는다.
- 한 번의 원제 찾기는 제목 검색 1회, 결과가 없을 때 보정 검색 최대 1회다. 가수 범위는 검색과 가수 페이지 각 1회다. 동시에 들어온 같은 제목 후보 요청은 한 번으로 합친다. 사용자가 후보를 고를 때 TJ 제목과 JOYSOUND 상세를 병렬로 한 번씩 조회한다. 결과와 번호는 영구 저장하지 않는다. 서버별 대기 제어라 여러 인스턴스로 공개 운영하는 구조는 지원하지 않는다.
- [국립국어원 한국어기초사전 변경본](lexicon/README.md)의 표제어 42,669개를 서버에서 사용한다. 완성되는 단어 분할을 비용순으로 제한하고 일본어 대역·읽기를 후보로 사용한다. 순위는 정규화한 문자 일치, 읽기 일치, 편집 거리 1, 부분 일치 순으로 부여하며 메들리·후렴에 감점을 준다. 동점은 사이트 순서다. 수록이나 번역을 보증하지 않는다.
- [웹 번역 API 제안](https://github.com/webmachinelearning/translation-api)과 [LibreTranslate](https://github.com/LibreTranslate/LibreTranslate)를 비교했다. 전자는 사용 가능한 한국어→일본어 모델이 있을 때만 기기에서 실행한다. 미지원 기기와 다운로드가 필요한 환경에서는 로컬 어휘 분석과 음역으로 진행한다. 후자는 Argos 기반으로 직접 호스팅할 수 있지만 별도 모델 설치와 서비스 운영이 필요해 기본 의존성에서 제외했다. 무료 공용 번역 서버에 검색어를 보내지 않는다.
- [MusicBrainz](https://github.com/metabrainz/musicbrainz-server) 녹음 제목·가수 식별자와 별칭은 교차 확인 후보이고 선곡 번호 출처는 아니다. 이 환경에서는 MusicBrainz 문서, iTunes 검색, Wikidata 및 VocaDB 호스트가 CONNECT 403으로 거절됐다. 실제 결과·호출 정책과 한국어 별칭 범위를 검증하지 못해 기본 요청 경로에서 제외했다. 연결을 허용한 환경에서 서비스별 사용 조건, 요청 한도 및 식별 헤더를 확인한 후 공식 제목과 가수 기준으로 품질을 비교해야 한다.

## #13 · 모바일 비공개 호스팅 및 후보 평가

- JOYSOUND [사이트 정책](https://www.joysound.com/web/s/pages/usage)의 복제·변경·전시·상영·전송 등 2차 이용 제한을 다시 확인했다. [TJ 공식 검색](https://www.tjmedia.com/song/accompaniment_search)의 공개 검색 폼도 자동 수집이나 서버 재전송을 허가한다는 근거가 아니다. 자동 수집을 수행하지 않았다. 호스팅 기본값은 직접 열기이며 JOYSOUND의 가사 내용은 출력하지 않는다.
- TJ 일본곡에서 [제목 千本桜](https://www.tjmedia.com/song/accompaniment_search?nationType=JPN&strType=1&searchTxt=千本桜), [제목 일부 千本](https://www.tjmedia.com/song/accompaniment_search?nationType=JPN&strType=1&searchTxt=千本), [가수명 黒うさ](https://www.tjmedia.com/song/accompaniment_search?nationType=JPN&strType=2&searchTxt=黒うさ)를 개별 확인했다. 모두 결과 없음이다. 표기나 수록 여부를 확정할 수 없다.
- [kuromoji](https://github.com/takuyaa/kuromoji.js)의 IPADIC 읽기 자료와 [WanaKana](https://github.com/WaniKani/WanaKana)를 사용한다. 발음·번역은 추정이며 미상 항목은 미확인으로 표시한다. [사전 및 변경 내역](lexicon/README.md)을 참고한다. MusicBrainz는 별칭 품질과 API 정책 검증 전까지, LibreTranslate는 별도 모델·서버 운영 검토 전까지 요청하지 않는다. 기기 번역은 이미 사용 가능한 모델만 사용한다.
- #12의 결과 없음 자동 보정 요청을 제거했다. 첫 결과가 없을 때 다른 표기는 사용자가 선택한다. 가수 검색은 사용자가 요청한 가수의 공개 페이지 한 건만 추가로 확인한다. 제공처의 자동 조회·표시 조건과 전역 호출 제한을 확인하기 전 호스팅 중계 기능을 켜지 않는다.
- [Next.js PWA 안내](https://github.com/vercel/next.js/blob/canary/docs/01-app/02-guides/progressive-web-apps.mdx), [호스팅 비교와 인증 설정](HOSTING.md)을 참고한다.

## #14 · 비회원 개인 검색의 적용 범위 재검토 (2026-12-23 UTC)

- [TJ 일본곡 공개 검색](https://www.tjmedia.com/song/accompaniment_search) 비회원 화면에서 ‘이용약관’ 메뉴는 개인정보처리방침·내부정보관리규정·이메일무단수집거부·윤리경영방침·부정행위접수로 연결된다. [T03](https://www.tjmedia.com/terms?cate_cd=T03)의 수집 프로그램 금지 대상은 게시된 이메일 주소다. 곡 제목·가수·선곡번호에 적용된다는 문구는 확인하지 못했다. 연결된 문서에서 단건 조회 자동화에 대한 별도 허용 또는 금지 조항, 호출량 기준을 찾지 못했다. 사이트 전체에 제한이 없다는 결론은 아니다.
- [JOYSOUND 사이트 정책](https://www.joysound.com/web/s/pages/usage) ‘ご利用条件’은 사이트 이용자에게 적용되며 정보 취득 목적을 명시한다. ‘本サイト上の「情報等」の利用’은 문서·프로그램·영상·음성 등의 일부 또는 전부를 무허가로 복제·변경·전시·상영·전송하는 등의 2차 이용을 제한한다. 한 건이라도 원문 일부를 복제하는 경우 수량만으로 면제되지 않는다. 개별 곡명·가수와 번호 사실을 본인에게 일시 표시하는 행위가 그 조항에 포함되는지, 서버 중계가 허용되는지는 명시돼 있지 않다.
- [우타스키 이용규약](https://www.joysound.com/web/s/pages/member) 제1조 1~2항은 우타스키 서비스와 승인 회원을 규정한다. 제14조 1항의 주어는 회원이다. (18)은 제3자에게 복제·공중송신·재배포 등을 하는 행위, (19)는 회원 이용에 필요한 한도를 넘은 복제, (20)은 서비스 변경·방해·침입에 관한 조항이다. 제15조 1항의 허락 또는 저작권법상 사적 사용 예외도 회원 조항이다. 이를 비회원 공개 검색에 대한 일률적 금지나 서버 자동 조회 포괄 허가로 해석하지 않았다.
- [TJ 접근 규칙](https://www.tjmedia.com/robots.txt)과 [JOYSOUND 접근 규칙](https://www.joysound.com/robots.txt)은 크롤러 경로 지침이며 재이용 허가서가 아니다. 단건 요청과 DB 수집·재배포는 다른 작업이다. 이 앱은 로그인 세션을 사용하지 않고 명시적인 검색·선택에만 응답한다. 원문 페이지, 가사, 미디어, 검색 결과 목록을 Redis에 보관하거나 주기적으로 수집하지 않는다. 검토 자료만으로 명시적 자동 조회 허가를 입증할 수 없으므로 사업자별 선택을 지원하며 호스팅 기본값은 비활성이다.

## 다국어 원제 확인

- 국립국어원 한일 대역과 IPADIC의 표기·독음·활용 자료를 로컬에서 조합한다. 비용이나 서버 키가 필요 없다. [사전 출처와 가공 조건](lexicon/README.md)을 따른다. 서로 다른 한자 표기가 연결된 독음은 역색인에서 임의로 한 개를 고르지 않는다. 수동 어휘, 활용 규칙, 조사 결합, 띄어쓰기 제거 및 제한적인 오타 보정은 범용 신경망 번역 모델보다 문맥 처리 범위가 좁다.
- [브라우저 Translator API](https://developer.chrome.com/docs/ai/translator-api)는 기기에 이미 준비된 한일 번역 모델만 사용한다. 번역문은 서버의 후보 중 하나로만 사용한다. 기기·언어쌍에 따라 모델이 없어도 검색할 수 있다.
- [MusicBrainz 웹 서비스](https://musicbrainz.org/doc/MusicBrainz_API)의 비상업적 읽기 전용 검색을 선택 사항으로 제공한다. [호출 제한](https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting)에 맞춰 앱 이름·버전·저장소 URL이 포함된 User-Agent로 검색 1회만 허용하고 기존 호스트별 1.5초 간격과 공동 제한도 적용한다. 키나 결제는 사용하지 않는다. 공용 IP에서도 서비스 제한에 걸릴 수 있다. 상업적 사용 시에는 [MetaBrainz 이용 조건](https://metabrainz.org/supporters)과 최신 비용을 다시 확인해야 한다.
- [데이터 라이선스](https://musicbrainz.org/doc/About/Data_License)의 핵심 자료 CC0와 보조 자료 CC BY-NC-SA를 구분한다. 검색 결과는 저장·배포하지 않는다. 입력과 일치한 녹음명·별칭·트랙명에서 일본어 표기와 첫 가수명을 대조한다. 대체 제목을 공식 영어 제목으로 단정하지 않는다. 제공사나 가수가 정한 영문명이 메타데이터에 없을 수 있다. 외부 자료만으로 번호를 표시하지 않는다.
- 클라우드의 MusicBrainz 직접 연결은 CONNECT 403, 추가 허용 요청은 환경 정책으로 거절됐다. 위 문서의 최신 본문과 실제 서비스 응답은 이 환경에서 재확인하지 못했다. [MetaBrainz의 공개 JSON 예제](https://github.com/metabrainz/mb-solr/blob/master/mb-solr/src/test/resources/org/musicbrainz/search/solrwriter/recording-list.json)에서 artist-credit, releases, media와 track의 구조를 확인했다. 연동은 기본 비활성이다. 접근 실패 시 기본 경로를 사용한다. 유료 번역 API와 새 환경변수는 도입하지 않았다.
- 직접 실측한 JOYSOUND 검색에서 Eve 곡은 いのちの食べ方로 표시됐고 히라가나·가타카나 전체 독음으로도 검색됐다. 命の食べ方 검색은 첫 명사의 한자를 독음으로 바꾼 뒤 일치했다. TJ 일본곡 제목 검색은 해당 표기와 독음으로 일치 번호를 확인하지 못했다. 다른 곡의 독음 지원이나 수록 여부까지 일반화할 수 없다.

### 영어 제목과 외래어

- [국립국어원 한국어기초사전 가공 자료](lexicon/README.md)의 원어 철자와 가나 대역에 일반 단어의 발음 변형을 더한다. 영어 발음 사전 [CMUdict](https://github.com/cmusphinx/cmudict)와 npm의 cmu-pronouncing-dictionary 3.0.0도 검토했다. 영어 ARPAbet 표기만으로 한글 외래어 관용 표기와 일본어 대역을 확정하기 어려워 이번 변경에는 데이터를 포함하지 않았다. MusicBrainz는 기존 선택 기능으로 유지하며 필수 조회에 사용하지 않는다.
- 제목 비교에는 문자 폭·구두점·공백을 통일한 키와 버전 표지를 제외한 키를 사용한다. 기존 독음 편집거리 1 이내의 유사도는 후보 정렬에만 쓴다. 원문과 상세 ID를 유지하며 같은 제목의 가수나 다른 버전을 합치지 않는다.
- JOYSOUND 공개 통합 화면의 제목 미리보기는 관측 당시 5개였다. 영어·외래어 검색에서는 공개 곡명 검색의 첫 페이지를 요청한다. 페이지에 같은 상세로 연결되는 보조 링크가 있어 제목과 가수가 있는 항목만 ID별로 한 번 사용한다. 페이지 번호는 버튼으로 제공되며 추가 페이지를 자동 조회하지 않는다. 사용자는 공식 링크에서 이후 페이지를 확인할 수 있다.
