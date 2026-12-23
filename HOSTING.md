# PC 없이 쓰는 개인용 UtaNumber

이 문서는 배포 직전까지의 준비 기록이다. 실제 호스팅 계정을 연결하거나 사이트를 배포하지 않았다. 무료 플랜의 한도를 넘으면 일시 중단될 수 있다.

## 호스팅 비교

| 항목 | Vercel Hobby | Cloudflare Workers Free |
| --- | --- | --- |
| 실행 | Next.js Node.js 함수에 맞춰 구성. 개인 비상업 용도 | Workers 런타임과 Next용 OpenNext 어댑터가 필요 |
| 외부 요청과 자원 | 함수 시간·CPU·메모리·전송량 제한이 적용된다. 앱은 최대 45초를 요청하며 외부 요청마다 15초에 중단한다. 현재 플랜별 상한과 동시 연결 한도는 가입 전 확인 필요 | 일 10만 요청, 요청당 하위 요청 50건, 동시 외부 연결 6개, CPU 10ms, 메모리 128MB |
| 고려 사항 | 현 코드를 유지할 수 있어 우선 선택. 계정의 Node 24 지원과 함수 설정 확인 필요 | 대형 사전 초기화와 HTML 분석이 무료 CPU 한도를 넘을 위험이 크다. undici의 Node 프록시 처리도 조정해야 한다 |

[Cloudflare 공식 한도](https://developers.cloudflare.com/workers/platform/limits/)는 [공식 원문](https://github.com/cloudflare/cloudflare-docs/blob/production/src/content/docs/workers/platform/limits.mdx)으로 확인했다. [Vercel Hobby](https://vercel.com/docs/plans/hobby)와 [함수 한도](https://vercel.com/docs/functions/limitations)는 이 개발 환경에서 직접 조회가 차단됐다. [공식 CLI의 한도 처리](https://github.com/vercel/vercel/blob/main/internals/cli-core/src/commands/usage/hobby.ts)는 소진 시 중단되는 항목을 보여 준다. 고정 요금이나 무제한 사용을 보장하지 않는다.

## 승인 후 한 번만 필요한 설정

1. [Vercel 가입](https://vercel.com/signup)에서 개인 Hobby를 선택하고 GitHub의 hannavii/UtaNumber만 연결한다. [새 프로젝트](https://vercel.com/new)에서 가져온다. **첫 배포 전에 반드시 feat/verified-search가 대상인지 확인한다.** 가져오기 화면에서 main으로만 진행할 수 있으면 중단한다. 대안으로 승인 후 이 브랜치 체크아웃에서 Vercel CLI로 새 프로젝트를 연결한 다음 비공개 프리뷰부터 확인한다. Git 연동은 이후 커밋도 배포할 수 있으니 자동 배포 설정을 확인한다.
2. 루트는 저장소 최상위, 프레임워크는 Next.js, Node.js는 24.x, 설치는 npm ci, 빌드는 npm run build다. [환경 변수](https://vercel.com/docs/environment-variables)에서 Preview와 Production 모두 UTA_PRIVATE=1, UTA_ALLOW_LIVE=0을 지정한다. UTA_PASSWORD에는 비밀번호 관리기로 만든 무작위 영문 대소문자·숫자·하이픈·밑줄 32~128자를 민감 정보로 설정한다. 채팅·Git·NEXT_PUBLIC 변수에 넣지 않는다.
3. 승인 후 배포한 HTTPS 주소가 로그아웃 상태에서 401을 반환하는지 확인한다. 설정이 누락된 경우 503으로 잠긴다. 사용자명은 uta이고 암호는 위 비밀번호다. 브라우저가 인증을 기억하므로 공용 기기에서 사용하지 않는다. 암호 유출 시 변경 후 재배포하고 이전 배포 주소도 차단한다.
4. 스마트폰에서 해당 HTTPS 주소에 로그인한 뒤 iPhone은 Safari 공유 메뉴, Android는 Chrome 메뉴의 홈 화면에 추가를 선택한다. 홈 화면 실행 시 재인증이 필요할 수 있다. 설치 후 PC가 꺼져 있어도 호스팅 주소를 사용한다. 개인 곡과 즐겨찾기는 기기별로 저장되므로 주소 변경 전에 JSON을 백업한다.
5. 한국어 입력 후 원제 찾기를 누르면 변환 후보를 선택해 TJ와 JOYSOUND를 직접 열 수 있다. 인증된 페이지, 검색 결과와 번호는 서비스 워커 캐시에 넣지 않는다. 오프라인에는 안내 화면만 제공한다.

## 번호 자동 표시를 활성화하기 전

개인용 인증 자체는 운영사의 자동 조회 허가가 아니다. 기본 호스팅에서는 사용자 선택으로 공식 페이지를 열고 개인 입력 번호를 복사할 수 있다. TJ와 JOYSOUND의 서버 조회·표시 조건을 각각 확인하고 호스팅 전체의 요청 한도를 적용한 뒤에만 서버 연동을 고려한다. 현재 1.5초 간격과 429·503 대기는 프로세스 단위다. 여러 서버리스 인스턴스 사이에 공유되지 않는다. 외부 주소를 입력받는 중계 API는 제공하지 않는다. 조회 활성화에는 두 서비스 모두의 조건이 충족돼야 한다.
