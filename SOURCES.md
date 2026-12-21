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
