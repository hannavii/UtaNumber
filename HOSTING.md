# PC 없이 쓰는 개인용 UtaNumber

이 문서는 배포 직전까지의 준비 기록이다. 실제 호스팅 계정을 연결하거나 사이트를 배포하지 않았다. 무료 플랜의 한도를 넘으면 일시 중단될 수 있다.

## 호스팅 비교

| 항목 | Vercel Hobby | Cloudflare Workers Free |
| --- | --- | --- |
| 실행 | Next.js Node.js 함수에 맞춰 구성. 개인 비상업 용도 | Workers 런타임과 Next용 OpenNext 어댑터가 필요 |
| 외부 요청과 자원 | 함수 시간·CPU·메모리·전송량 제한이 적용된다. 앱은 최대 45초를 요청하며 외부 요청마다 15초에 중단한다. 현재 플랜별 상한과 동시 연결 한도는 가입 전 확인 필요 | 일 10만 요청, 요청당 하위 요청 50건, 동시 외부 연결 6개, CPU 10ms, 메모리 128MB |
| 고려 사항 | 현 코드를 유지할 수 있어 우선 선택. 계정의 Node 24 지원과 함수 설정 확인 필요 | 대형 사전 초기화와 HTML 분석이 무료 CPU 한도를 넘을 위험이 크다. undici의 Node 프록시 처리도 조정해야 한다 |

[Cloudflare 공식 한도](https://developers.cloudflare.com/workers/platform/limits/)는 [공식 원문](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/platform/limits.mdx)으로 확인했다. [Vercel Hobby](https://vercel.com/docs/plans/hobby)와 [함수 한도](https://vercel.com/docs/functions/limitations)는 이 개발 환경에서 직접 조회가 차단됐다. [공식 CLI의 한도 처리](https://github.com/vercel/vercel/blob/main/internals/cli-core/src/commands/usage/hobby.ts)는 소진 시 중단되는 항목을 보여 준다. 고정 요금이나 무제한 사용을 보장하지 않는다.

## 비공개 실시간 번호 조회 설정

아직 배포하지 않았다. PC를 켜 두지 않고 사용하려면 인증된 웹 호스팅과 모든 인스턴스에서 공유하는 한 개의 Redis가 필요하다. 현재 구현은 Vercel Node.js 24와 Upstash Redis REST를 대상으로 한다. [사이트별 근거와 불확실성](SOURCES.md)을 먼저 확인한다. 계정 인증은 운영사의 이용 허가를 대신하지 않는다.

### 필요한 값

| 환경 변수 | 설정 |
| --- | --- |
| UTA_PRIVATE | vercel.json에서 1로 지정. VERCEL 시스템 변수도 비공개 모드를 강제한다. |
| UTA_PASSWORD | 비밀번호 관리기로 발급한 무작위 32~128자. 영문 대소문자, 숫자, 밑줄, 하이픈만 허용한다. 로그인 ID는 uta다. |
| UTA_ALLOW_LIVE | 1은 양사, tj는 TJ만, joy는 JOYSOUND만 활성화한다. 0·미설정·기타 값은 모두 꺼진다. 조건이 충족된 제공처만 선택한다. |
| UPSTASH_REDIS_REST_URL | 같은 단일 지역 DB의 HTTPS REST 주소. Redis TCP 주소가 아니다. |
| UPSTASH_REDIS_REST_TOKEN | 동일 DB의 쓰기 가능 REST 토큰. 읽기 전용 토큰은 사용할 수 없다. |

Vercel Marketplace가 KV_REST_API_URL, KV_REST_API_TOKEN 쌍을 자동 주입한 경우 이를 대신 사용할 수 있다. 두 종류를 섞지 않는다. UTA_PASSWORD와 토큰은 민감 변수이며 NEXT_PUBLIC 접두사를 쓰지 않는다. DB 공용 키 공간을 공유하는 배포본에서 같은 변수를 사용한다. 미리보기에는 꼭 필요한 경우에만 비밀을 넣고 외부 PR에 전달하지 않는다.

### 승인 후 최소 절차

1. [Vercel 가입](https://vercel.com/signup)에서 개인 Hobby 계정을 만들고 GitHub의 hannavii/UtaNumber만 연결한다. [프로젝트 가져오기](https://vercel.com/new)에서 Next.js, 저장소 루트, Node 24.x를 사용한다. 첫 배포 대상이 feat/verified-search의 최신 커밋인지 확인한다. **main만 선택할 수 있으면 바로 배포하지 않는다.** 기존 브랜치를 체크아웃한 환경에서 Vercel CLI로 프로젝트 연결 후 해당 소스를 직접 배포하거나, 추후 별도 승인한 병합 후 진행한다. 본인만 쓰는 프로젝트에서 자동 배포 범위를 확인한다.
2. [Upstash 콘솔](https://console.upstash.com/redis)에서 Free 단일 지역 Redis 하나를 만든다. 과금 플랜을 선택하지 않는다. [Vercel 환경 변수 설정](https://vercel.com/docs/environment-variables)에서 위 비밀번호와 REST 두 값, 제공처 모드를 지정한다. 계정 연결과 배포를 별도 승인하기 전에는 서비스를 시작하지 않는다. 설정 변경 후에는 재배포가 필요하다.
3. 승인 후 HTTPS 주소를 시크릿 창에서 열어 인증 전 401을 확인한다. uta로 로그인하고 휴대폰에서 번역 → 가루눈 → 번호 찾기 → 粉雪 · レミオロメン을 선택한다. 번호가 직접 나오고 복사되는지 확인한다. 결과가 없거나 제한 메시지가 뜨면 반복 호출하지 않는다. iPhone은 Safari 공유 메뉴, Android는 Chrome 메뉴에서 홈 화면에 추가한다.

### 공동 제한과 실패 처리

- [Upstash Free FAQ](https://github.com/upstash/docs/blob/main/redis/help/faq.mdx)는 월 50만 명령과 약 30일 미사용 시 삭제 가능성을 안내한다. [현재 요금표](https://upstash.com/pricing/redis)와 가입 화면이 우선한다. 한 검색이 한 명령인 것은 아니다. 호출 예산을 넘거나 DB가 사라지면 조회가 차단된다.
- [REST](https://github.com/upstash/docs/blob/main/redis/features/restapi.mdx)와 [EVAL](https://github.com/upstash/docs/blob/main/redis/commands/scripting/eval.mdx)로 제공처 호스트별 임대 잠금과 고정 시간창 카운터를 원자적으로 검사한다. 시작 간격 1.5초, 동시 1건, 첫 요청부터 60초에 12건 및 24시간에 120건이다. 이는 운영사가 발표한 한도가 아니라 앱의 자체 제한이다. 가타카나 제목은 TJ에서 최대 2건, 한국어 통합·발음은 JOYSOUND 검색 최대 3건과 상세 1건이다. 가수 검색은 가수 페이지 1건이 추가될 수 있다. 모든 재시도에도 같은 제한이 적용된다. 선택한 곡의 상세 ID를 재사용한다.
- 임대 만료는 30초, 공식 응답 시간 제한 15초, Redis 요청당 2.5초다. 잠금 소유자만 해제한다. 공식 429·503은 최소 60초, 403은 최소 1시간, 기타 서버 장애와 연결 실패는 최소 10초 대기하며 더 긴 Retry-After를 우선한다. 공식 실패를 자동 재시도하지 않는다. 공동 제한 장애 때 503으로 차단한다. Redis에 검색어·번호·사용자 IP를 쓰지 않는다.
- 대안으로 Cloudflare Durable Objects는 동일 객체에 요청을 직렬화할 수 있지만 별도 Worker, 객체 저장 및 인증 연동이 필요하다. 인스턴스 메모리나 브라우저 타이머만으로는 Vercel 전체 제한을 보장할 수 없다. Redis 장애 시 이를 대체 경로로 사용하지 않는다.
- 서버 조회 허용 범위가 불명확하면 제공처의 승인된 API나 개인용 라이선스 파일이 가장 확실한 경로다. 직접 확인한 번호를 개인 곡에 넣으면 이후 앱이 검색과 복사를 제공하지만 현행 번호로 자동 갱신되지 않는다. 직접 공식 화면을 열면 최신 정보를 확인할 수 있으나 앱 내 자동 표시는 되지 않는다. 로컬 실행으로 바꿔도 사이트 이용 조건은 유지된다.

### 다국어 검색

- 한국어·일본어·영어 통합 검색에서 원제 후보를 만들고 JOYSOUND의 곡 목록과 대조한다. 단독 가수 검색은 가수 페이지를 조회한다. 입력 형식에 따라 한 요청의 외부 검색 횟수가 달라진다. 모든 조회는 제공처별 기존 제한을 따른다.
- MusicBrainz는 선택한 경우에만 제목과 가수명을 전달한다. 비상업용 읽기 검색이며 한 번의 통합 검색당 최대 한 건이다. 비공개 호스팅에서 인증에 실패하거나 JOYSOUND 실시간 조회를 비활성화하면 이 경로로 외부 음악 메타데이터를 요청할 수 없다. [이용 조건 및 검증 한계](SOURCES.md#다국어-원제-확인)를 확인한다. Vercel 환경변수와 Redis 연결을 변경할 필요는 없다.
