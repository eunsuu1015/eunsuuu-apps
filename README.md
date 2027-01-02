# 은수우우 앱 홈페이지

앱 소개 페이지입니다. 주소: https://app.eunsuuu.com

- 앱 정보와 문구: `apps.json`
- 디자인: `style.css`
- 수정한 뒤 `node build.mjs`를 실행하면 페이지가 다시 만들어집니다.

- 개인정보처리방침: `privacy/<앱>.md`. 노션에서 고쳤다면 `node privacy/sync.mjs`로 다시 받아온 뒤 `node build.mjs`를 실행합니다. `apps.json`에 `privacyFixed: true`가 있는 앱(시간쌓기)은 노션에서 받아오지 않고 `privacy/<앱>.md`를 직접 고칩니다.
- 다크 모드: 색은 `style.css` 맨 위와 `apps.json`의 `accentDark`, 켜고 끄는 동작은 `theme.js`. 고친 뒤 `node build.mjs`를 실행합니다.
- 영어 페이지(/en/): 문구는 `apps.en.json`, 방침은 `privacy/en/<앱>.md`. 한국어를 고치면 영어도 같이 고칩니다. 번역이 빠지면 `node build.mjs`가 알려줍니다.
- 소개 페이지 없이 방침만 있는 앱: `apps.json`의 `policyOnly`. 소개를 추가할 때 `apps`로 옮깁니다.
