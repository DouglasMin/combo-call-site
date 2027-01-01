# COMBO CALL 사이트

COMBO CALL 앱의 소개, 지원·피드백, 개인정보 처리방침 페이지. GitHub Pages로 제공한다.

- `index.html` 소개(로고 애니메이션 `assets/media/combo-call.mp4`, 앱 음성을 이어 붙인 들어보기 `call-*.m4a`, 동작은 `assets/home.js`) · `support.html` 자주 묻는 질문과 피드백(메일 앱으로 넘김, 서버 저장 없음) · `privacy.html` 개인정보 처리방침(한국어·영어) · `delete-account.html` 커뮤니티 계정 삭제 안내(Google Play 필수)
- 빌드 도구 없음. 정적 HTML·CSS·JS만 쓴다. 외부 요청 없음(CSP `default-src 'self'`).
- 글꼴: [Archivo](https://github.com/Omnibus-Type/Archivo) 가변 글꼴(SIL OFL 1.1, `assets/fonts/OFL.txt`). 앱의 SF Pro Expanded와 비슷한 넓은 폭을 웹에서 내려고 넣었다. 자르지 않은 원본이라 658KB다.
- Google Play: https://play.google.com/store/apps/details?id=app.combocall (1.2.0용 소개 페이지는 Android가 정식 공개된 뒤에 main에 합친다)
- App Store: https://apps.apple.com/kr/app/combo-call/id6847626203

로컬 확인: `python3 -m http.server 8000` 후 http://localhost:8000
