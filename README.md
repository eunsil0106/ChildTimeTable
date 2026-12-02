# ChildTimeTable

가족용 시간표 웹페이지입니다. 내용은 가족 비밀번호로 암호화되어 있어요 (`data.enc`).

- `index.html` : 페이지
- `data.enc` : 암호화된 시간표·급식·학습안내
- `tools/crypt.mjs` : 암호화/복호화 도구 (`private/` 폴더는 올리지 않아요)
- `apps-script/Code.gs` : 체크 기록을 구글 스프레드시트에 저장하는 코드
