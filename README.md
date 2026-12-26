# 외부 신기술 레이더

매일 아침, 외부(주로 미국·글로벌)에서 뜬 AI 모델·활용법·에이전트·AI 브라우저·인프라·반도체·보안 신기술 중 **기준을 넘는 것만** 골라
사내 관점("어떻게 쓸까", "직접 만들 수 있나", "폐쇄망에서 되나")으로, 이 분야를 모르는 사람도 이해하게 풀어 쓰는 사이트.
좋은 소식이 없는 날은 건너뜀. 기준은 [docs/radar-spec.md](docs/radar-spec.md) 5절.

기획 문서: [docs/radar-spec.md](docs/radar-spec.md)

## 흐름

| 단계 | 어디서 | 내용 |
| --- | --- | --- |
| ① 수집 ~ ⑤ 작성 | Claude 예약 작업 (매일 07:52 KST) | 조사 → 기준 통과한 게 있으면 `briefings/YYYY-MM-DD.json` 작성 (없으면 아무것도 안 함) → `npm run validate` → main에 push. 프롬프트: [docs/scheduled-task.md](docs/scheduled-task.md) |
| ⑥ 게시 | Vercel | push되면 자동 배포. 브리핑은 레포 파일로 쌓임 |
| ⑥ 메일 | GitHub Actions + Vercel | 새 소식 배포가 끝나면 [send-mail.yml](.github/workflows/send-mail.yml)이 `/api/cron/send-briefing`을 불러 신청자에게 바로 보냄. 놓치면 Vercel Cron(09:30 KST쯤)이 한 번 더. 하루치는 한 번만 나감 |

## 화면

| 경로 | 내용 |
| --- | --- |
| `/` | 대문: 뉴스와 축구 앱으로 가는 카드 |
| `/news` | 최신 소식: 최근 3주 소식 레이더, 소식마다 한 줄 설명 + 눌러 가며 보는 그림(`scene`) + 핵심 숫자, 주제별 최근 소식 |
| `/news/topic/[key]` | 큰 주제 5개(ai·dev·semi·security·work)별 소식. 12개 분류를 묶는 규칙은 `src/lib/topics.ts` |
| `/news/briefings` | 날짜별 업데이트 목록 + 전체 항목 검색 (분류 필터) |
| `/news/briefings/[id]` | 특정 날 업데이트 |
| `/news/briefings/[id]/[item]` | 항목 정리: 한 줄로 말하면, 쉽게 풀어보면, 용어 풀이, 핵심, 우리한테는, 적용 방법, 출처 |
| `/news/skills` | Skills 골라 담기: 여러 개를 담으면 설치 명령을 한 번에 만들어 줌 (`src/lib/install.ts`) |
| `/news/skills/[slug]` | skill 하나 자세히 |
| `/news/category/[key]` | 분류(model·skills·agent·browser·dev·knowledge·work·data·infra·semi·security·etc)별로 모든 날의 항목 모아보기 |

## 데이터 형식

`briefings/<날짜>.json` 한 파일이 하루 업데이트. 타입과 검사 규칙은 [src/lib/schema.ts](src/lib/schema.ts).
`npm run validate`로 검사하고, `npm run build`도 검사를 먼저 돌려서 형식이 틀린 브리핑은 배포되지 않음.

## 개발

```bash
npm install
npm run dev
```

## Vercel 설정

1. Vercel 프로젝트 → Settings → Git에서 이 레포 연결 (프레임워크: Next.js 자동 인식).
2. 메일 신청·발송을 켜려면 Settings → Environment Variables(Production)에 추가하고 다시 배포. 전부 있어야 사이트에 신청 칸이 보임:

| 이름 | 값 |
| --- | --- |
| `GMAIL_USER` | 보내는 전용 Gmail 주소 (받는 사람에게 보임) |
| `GMAIL_APP_PASSWORD` | 그 계정의 [앱 비밀번호](https://myaccount.google.com/apppasswords) 16자리. 2단계 인증을 켜야 만들 수 있음 |
| `BLOB_READ_WRITE_TOKEN` 또는 `BLOB_STORE_ID` | 직접 안 넣음. Vercel → Storage에서 **Private** Blob 저장소를 만들어 이 프로젝트에 연결하면 자동으로 생김 |
| `CRON_SECRET` | 아무 긴 랜덤 문자열. GitHub 레포의 Actions secret에도 같은 이름·같은 값으로. 바꾸면 이미 보낸 메일의 "구독 취소" 링크가 안 먹힘 |
| `SITE_URL` | 선택. 기본값 `https://mini-project.co.kr` |

신청 → 확인 메일의 버튼 → 저장소의 `subscribers/`에 추가. 구독을 취소하면 삭제. `sent/`는 하루치 발송 기록(주소 대신 되돌릴 수 없는 이름표)이고 며칠 뒤 저절로 지워짐.
Gmail은 하루 500통쯤이 한도(확인 메일 포함)라, 신청자가 400명쯤 되면 발송 전문 서비스로 바꾸기.

메일 미리보기: `curl -H "Authorization: Bearer $CRON_SECRET" "https://<사이트>/api/cron/send-briefing?preview=1"`
