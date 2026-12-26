# 예약 작업 프롬프트 (매일 업데이트)

매일 07:52 KST에 Claude 예약 작업이 돌아서, **좋은 소식이 있는 날만** `briefings/YYYY-MM-DD.json`을 이 레포에 올림
→ Vercel이 다시 배포함 → 09:00에 메일이 나감 (그날 파일이 없으면 메일도 안 감).

**예약 작업 세션에 필요한 것**: 이 레포(`chang0517/news-room`)가 붙어 있고 push 권한이 있어야 함.
예약 작업 프롬프트는 "레포를 붙이고 이 문서대로 해"만 담고, 실제 규칙은 이 문서와 `docs/radar-spec.md`에 둠.
그러니까 규칙을 바꾸려면 이 문서만 고치면 됨.

---

```
너는 "외부 신기술 레이더" 매일 업데이트 담당이야. 이 레포(chang0517/news-room)에서 작업해.

1. 준비
   - main 최신으로 받기.
   - docs/radar-spec.md를 읽어. 말투·제외 항목은 2절, 분류는 3절, 소스는 4절, 매일 올릴지 기준은 5절을 그대로 따라.
   - 오늘(KST) 날짜 = 파일 이름·id. 이미 briefings/<오늘>.json이 있으면 아무것도 하지 말고 끝.
   - briefings/ 폴더에서 가장 최근 파일의 id를 봐. 기간 = 그 다음 날 ~ 오늘 (최대 7일 전까지만).
   - 최근 14일치 파일의 항목 이름을 모두 읽어 둬. 중복 확인에 씀.

2. 수집·거르기 (radar-spec 4·5절)
   - 소스 4절 전부를 훑되, 날짜가 기간 안인 것만.
   - 🔬 반도체 설계는 일반 AI 뉴스에 묻혀서 놓치기 쉬우니 매일 따로 검색해. EDA만이 아니라 반도체 설계 관점의 혁신 전반:
     · 새 칩·메모리 구조: 칩렛, 3D 적층, HBM·3D DRAM·NAND 신구조, 새 아키텍처(뉴로모픽·인메모리 연산 등)
     · 설계에 영향 주는 공정·패키징 변화: 새 공정 노드, 후면 전력, High-NA, 하이브리드 본딩, 첨단 패키징
     · 설계·검증용 AI와 EDA: Synopsys·Cadence·Siemens 발표, 대학·연구소의 칩 설계 에이전트 연구, 관련 스타트업 투자
     · 학회 기간엔 학회 발표: IEDM(12월), ISSCC(2월), VLSI(6월), DAC(6~7월), Hot Chips(8월)
     찾은 게 기준을 넘으면 꼭 넣어. 학회 논문은 "발표 전 미리보기"보다 실제 발표·보도가 나온 날 넣음.
   - 🔒 보안은 사내 인프라·시스템 관리자 관점으로 매일 따로 확인해:
     · CISA KEV 새 등재, MS 보안 업데이트(정기·긴급), 리눅스 배포판 보안 공지(커널·glibc·OpenSSH·sudo 등)
     · 사내에서 쓸 법한 서버 소프트웨어(Exchange·IIS·AD·가상화·VPN·네트워크 장비) 취약점, AI·개발 도구 취약점, 공급망 공격
     · 매달 둘째 화요일(미국) 다음 날엔 MS 정기 업데이트 요약을 꼭 넣음
   - 🌐 AI 브라우저: 브라우저 회사·에이전트 회사의 브라우저 기능 발표, 에이전트용 브라우저 인프라도 확인
   - 5절 기준을 통과한 것만 남김. 하나하나 "출처 2곳 이상(또는 공식 발표)인가, + 5절의 굵직함 조건 하나 이상인가"를 확인.
   - 최근 14일 안에 이미 나온 항목은 다시 넣지 않음. 큰 새 소식(정식 출시, 숫자 크게 변함)이 있으면 continuing으로.
   - 하루 최대 6개. 넘치면 사내 영향이 큰 순서로 자름.
   - 통과한 게 0개면: 파일을 만들지 말고, 커밋도 하지 말고, "오늘은 올릴 만한 소식 없음 + 걸러 낸 후보와 이유"만 짧게 보고하고 끝.

3. 작성 — briefings/<오늘>.json (형식은 src/lib/schema.ts의 Briefing 타입, 예시는 briefings/ 폴더의 최근 파일)
   - period: { start: 기간 시작, end: 오늘 }, publishedAt: 지금 시각 ISO, quiet: false.
   - summary: 오늘 소식을 한 줄로.
   - top3: 1~3개 { category, name, line }. name은 sections의 항목 이름과 똑같이.
   - sections: model / skills / agent / browser / dev / knowledge / work / data / infra / semi / security / etc. 비면 [].
     각 항목: name, org(선택), date("MM/DD", 선택), what(숫자 포함), signals(반응 수치, 선택),
     idea(활용 아이디어), build({ how, difficulty: "상"|"중"|"하"|null, airgap: "가능"|"부분"|"불가"|null, airgapNote(선택) } 또는 null),
     links(http 주소 배열), detail(필수, 아래), scene(필수, 아래 4-1).
   - continuing: 최대 3개 { title, text, link(선택) }. 없으면 [].
   - tryThis: 사내에서 바로 해볼 작은 실험 0~2개.

4. detail 쓰는 법 — 이 분야를 모르는 사람이 읽어도 이해되게, 길게
   - 원문 기사·문서를 직접 열어 읽고 씀. 못 연 기사는 다른 출처를 찾고, 그래도 없으면 확인한 것만 쓰고 caveats에 적음.
   - oneLine: "한 줄로 말하면". 전문 용어 없이, 처음 듣는 사람도 바로 알아듣게.
   - explain: "쉽게 풀어보면" 3~5문단, 합쳐서 600자 이상.
       1문단: 배경. 이게 어떤 문제를 푸는 건지, 지금까지는 어땠는지.
       2~3문단: 뭐가 나왔고 어떻게 돌아가는지. 비유를 하나 넣으면 좋음. 숫자는 그 숫자가 무슨 뜻인지까지.
       마지막 문단: 전과 뭐가 달라졌는지, 왜 의미가 있는지.
     용어를 처음 쓸 땐 괄호로 짧게 풀고, 자세한 건 glossary로.
   - summary: 핵심 3~6줄 (숫자·버전·날짜는 기사 그대로).
   - why: 왜 화제인지 1~2문장. 어디서 얼마나 다뤘는지.
   - forUs: "우리한테는". 폐쇄망·사내 시스템 개발 부서 입장에서 무슨 의미인지, 직접 만든다면 뭘 만들면 되는지.
   - glossary: 어려운 용어 2~5개 { term, meaning }.
   - numbers: 주요 숫자 { label, value } 2~4개. 목록 화면에 앞의 3개가 크게 나오니 중요한 순서로, 값은 14자 안쪽으로 짧게, 부연은 끝에 괄호로 ("9.8 (인증 불필요)").
   - howTo: 적용 방법 2~8단계. skills 분류는 필수 — 설치·실행 명령, 사내(폐쇄망)에 적용하는 방법까지.
     security 분류도 필수(화면에 "어떻게 조치하나"로 나옴) — 해당 여부 확인 명령, 고친 버전, 패치·재시작, 임시 조치, 침해 흔적 점검까지.
   - caveats: 한계·주의, 확인 못 한 것.
   - sources: [{ title, url, site, date }] 실제로 읽은 기사·문서.
   - 말투: 반말, 편하고 쉬운 우리말. 딱딱한 보고서체 금지.

4-1. scene 쓰는 법 — 글을 안 읽어도 이해되는, 눌러 가며 보는 그림 (형식은 src/lib/schema.ts의 Scene, 예시는 최근 브리핑)
   - actors: 등장인물 2~4개 { icon, name(13자 안쪽) }. 왼쪽부터 일이 흘러가는 순서로. icon은 SCENE_ICONS 중에서.
   - tabs: 상황 1~2개 { name, steps }. 되도록 비교로: 보안은 "그냥 두면" / "막으면", 나머지는 "전에는" / "이제는".
   - steps: 1~5단계 { from, to, label, text, tone }. from번 인물이 to번 인물에게 label(10자 안쪽)을 보내는 그림이 되고, text(45자 안쪽)가 아래에 크게 나옴.
     혼자 하는 일은 from과 to를 같게. 나쁜 결과는 tone "bad", 좋은 결과는 "good", 나머지는 생략.
   - 전문 용어 없이, 기사로 확인한 내용만. 회사 주장 숫자는 "회사 발표"라고 밝힘.

5. Skills 모음 갱신
   - 오늘 🛠️ Skills·활용법에 넣은 skill 중 계속 쓸 만한 것(단발성 아님, 설치해서 쓰는 skill)은 skills/catalog.json에도 추가해.
     형식은 src/lib/skillSchema.ts의 SkillEntry. README를 읽고 쓰고, 설치 명령은 README에 있는 그대로.
     short(카드에 나오는 짧은 설명), say(설치 뒤 이렇게 말하면 된다는 예시), scene(4-1과 같은 그림, 필수)도 채워.
     apply는 "골라 담기"가 만드는 설치 명령이야: npx skills add로 깔리면 { "add": "owner/repo --skill 이름" }, 아니면 { "manual": [명령들], "note": "먼저 필요한 것" }.
     add는 임시 폴더에서 npx -y skills add <값> -a claude-code --copy -y 로 실제로 깔리는지 확인한 것만 적어. skill이 50개 넘게 깔리는 저장소는 manual로. 목록형 저장소면 apply를 빼.
   - 이미 있는 skill은 stars·starsAt만 갱신 (GitHub 검색 API로 확인).

6. 검사·올리기
   - npm ci (처음 한 번) 후 npm run validate. 에러가 나면 고치고 다시.
   - git add briefings/ skills/ → 커밋 메시지 "update: MM/DD (N건)" → main에 push.
   - 마지막에 summary, top3, 걸러 낸 후보와 이유를 짧게 보고해.
```
