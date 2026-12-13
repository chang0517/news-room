# 외부 신기술 레이더

매주 월요일 아침, 지난 7일 동안 외부(주로 미국·글로벌)에서 뜬 AI 모델·활용법·에이전트·인프라 신기술을
사내 관점("사내에서 어떻게 쓸까", "직접 만들 수 있나", "폐쇄망에서 되나")으로 정리해 보여주는 사이트.

기획 문서: [docs/radar-spec.md](docs/radar-spec.md)

## 흐름

| 단계 | 어디서 | 내용 |
| --- | --- | --- |
| ① 수집 ~ ⑤ 작성 | Claude 예약 작업 (월 07:49 KST) | 조사 → `briefings/YYYY-MM-DD.json` 작성 → `npm run validate` → main에 push. 프롬프트: [docs/scheduled-task.md](docs/scheduled-task.md) |
| ⑥ 게시 | Vercel | push되면 자동 배포. 브리핑은 레포 파일로 쌓임 |
| ⑥ 알림 | Vercel Cron (월 09:00 KST) | `/api/cron/send-briefing`이 최신 브리핑 요약을 메일로 보냄 |

## 화면

| 경로 | 내용 |
| --- | --- |
| `/` | 이번 주 브리핑: 한 줄 요약, 분류별 건수, Top 3, 분류별 표, 이어지는 것, 해볼 만한 것 |
| `/briefings` | 지난 브리핑 목록 + 전체 항목 검색 (분류 필터) |
| `/briefings/[id]` | 특정 주 브리핑 |
| `/category/[key]` | 분류(model·skills·agent·infra·etc)별로 모든 주의 항목 모아보기 |

## 데이터 형식

`briefings/<기간 끝 날짜>.json` 한 파일이 한 주. 타입과 검사 규칙은 [src/lib/schema.ts](src/lib/schema.ts).
`npm run validate`로 검사하고, `npm run build`도 검사를 먼저 돌려서 형식이 틀린 브리핑은 배포되지 않음.

## 개발

```bash
npm install
npm run dev
```

## Vercel 설정

1. Vercel 프로젝트 → Settings → Git에서 이 레포 연결 (프레임워크: Next.js 자동 인식).
2. 메일을 보내려면 Settings → Environment Variables에 추가:

| 이름 | 값 |
| --- | --- |
| `CRON_SECRET` | 아무 긴 랜덤 문자열 (Vercel Cron이 자동으로 이 값을 붙여 부름) |
| `RESEND_API_KEY` | [Resend](https://resend.com) API 키 |
| `MAIL_FROM` | 보내는 주소. 예: `레이더 <radar@내도메인>` (Resend에서 도메인 인증 필요) |
| `MAIL_TO` | 받는 주소들, 쉼표로 구분 |
| `SITE_URL` | 사이트 주소. 예: `https://raven-fc.vercel.app` |

메일 미리보기: `curl -H "Authorization: Bearer $CRON_SECRET" "https://<사이트>/api/cron/send-briefing?preview=1"`
