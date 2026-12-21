# UtaNumber
일본 노래방 통합 검색 서비스

## 개발과 검증

Node.js 24, npm, Next.js App Router, TypeScript를 사용한다. 저장소 루트에서 `npm ci` 후 `npm run dev`로 개발한다. `npm test`는 검색과 데이터 검증을 실행한다. `npm run build` 후 `npm start`로 프로덕션 서버를 시작한다. 3000번 포트에서 실행 중일 때 `npm run mobile`로 360px 폭의 Chromium 검증을 실행한다. 기본 실행 파일은 /usr/bin/chromium이며 CHROMIUM_PATH로 변경할 수 있다.

공개 배포 전 데이터 재배포 범위, 링크, 모바일 검색과 복사를 검토하고 승인을 받는다. 승인 후 Node 24 환경에서 위 프로덕션 빌드와 시작 절차를 사용하고 HTTPS를 적용한다. 즐겨찾기는 현재 브라우저의 로컬 저장소에만 남는다. 저장소가 차단되면 현재 화면에서만 유지된다. 브라우저로 전달되는 카탈로그에 비밀이나 비공개 계약 내용을 넣지 않는다.

## 데이터 반영

[조사 기록](SOURCES.md)을 확인한다. 허가된 목록만 사람이 검토하여 app/verified.json 배열에 편입한다. app/catalog.ts의 Song 타입에 따라 영구 id, 원제 title, 번역 translation, 독음 reading, artist, aliases 배열과 listings를 작성한다. 번역과 독음이 미확인이라면 빈 문자열을 쓴다. 같은 곡은 기존 id에 서비스별 근거를 병합한다. 제목과 가수가 같은 다른 버전은 공식 버전명을 확인할 때까지 보류한다.

수록·미수록은 HTTPS source, 확인일 checked(YYYY-MM-DD), 공개 가능한 이용 근거 permission이 필요하다. 지점은 branch에 기록한다. 현재 한 곡에 한국 지점 근거 한 건만 지원한다. 확인된 번호만 문자열 number로 입력한다. 누락은 미확인이며 조회 실패를 미수록으로 해석하지 않는다. 테스트와 빌드가 형식과 중복을 검사한다. 출처의 진위와 허가 범위는 PR 검토에서 별도로 확인한다.

## 과거 자료와 현재 수록 구분

app/references.ts에는 과거 자료 3곡과 창작자 안내 1곡만 둔다. 전체 검색에서 162880, 星空のSpica, 호시조라노 스피카, 타무라 유카리를 대조할 수 있다. 과거 번호는 현행 수록 필터에서 제외한다. 자료 기준일과 원문은 [조사 기록](SOURCES.md)을 참고한다. 추후 현행 검증 시 참고곡과 중복되지 않도록 같은 곡을 병합하고 즐겨찾기 ID 변경을 처리한다.

PR에는 읽기 전용 검증 작업이 등록되어 있다. 개발 세션에서 GitHub CLI로 인증된 경우 `npm run feedback`으로 미해결 작업과 의견을 확인한다. 이 명령은 GitHub에 쓰거나 별도 AI 서비스를 호출하지 않는다.
