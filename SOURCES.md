# 출처 검토 기록 · #2 #4 #6

클라우드 프록시의 CONNECT 403으로 아래 후보 사이트의 본문을 읽지 못했다. 운영사의 거부나 공개 API 부재를 의미하지 않는다. API, 배포 목록, 자동 조회, 저장, 번역 가공 및 재배포 허가는 모두 미확인이다. 화면의 외부 링크도 현재 동작 검증 전이다. 자동 수집과 데이터 배포는 보류한다.

| 대상 | 확인할 경로 | 필요한 증거 |
|---|---|---|
| TJ | https://www.tjmedia.com/ | 일본곡 원제·가수·번호와 적용 기종, 목록 이용약관 |
| JOYSOUND 업소용 | https://www.joysound.com/web/search | 곡 상세의 번호와 대응 기종, 제휴 조건 |
| PlayStation | https://www.joysound.tv/ | PS4와 PS5 각각의 서비스 제공 기간, 지역, 대응곡과 제외곡 |
| 한국 마네키네코 | www.manekineko.kr 및 www.karaokemanekineko.jp 운영 주체부터 확인 | 한국 지점별 운영사 공지 또는 서면 회신, 설치 기종과 계약 서비스, 확인일 |

검색 결과 부재만으로 미수록 처리하지 않는다. 업소용과 가정용 번호, 일본과 한국 지점의 서비스 일치를 추정하지 않는다. 공개 API가 확인되지 않으면 운영사가 이용을 허가한 파일 또는 개별 확인 자료를 수동 검수해 JSON으로 편입한다. 허가 전에는 외부 직접 조회만 안내한다. 약관 문의 발송이나 계약은 별도 승인 후 진행한다.

## GitHub 이슈 기반 자동화

- [GitHub 공식 문서 원문](https://github.com/github/docs/blob/main/content/copilot/how-tos/copilot-on-github/use-copilot-agents/kick-off-a-task.md)에서 이슈를 Copilot에 할당하면 PR이 생성되는 기능을 확인했다. 지원 플랜과 저장소 정책 확인이 필요하다.
- [OpenAI 공식 Codex Action](https://github.com/openai/codex-action)을 GitHub Actions의 issues.labeled 이벤트와 연결할 수 있다. OpenAI 프로젝트 OIDC 신뢰 설정 또는 Actions secret의 OPENAI_API_KEY와 사용료 승인이 필요하다. 신뢰하는 관리자만 작업 라벨을 붙이도록 제한하고, 이슈 본문은 신뢰하지 않는다. 읽기 전용 실행과 검토된 변경의 PR 게시 권한을 분리한다. 자동 병합 및 배포는 제외한다.
- 인증 및 비용 승인이 없어 자동 실행을 켜지 않았다. 현재 세션 이후 상시 감시는 수행되지 않는다.
