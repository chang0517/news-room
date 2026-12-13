import { CATEGORY_KEYS, CATEGORY_META, type Briefing } from "./schema";
import { itemCount, periodLabel } from "./briefings";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function emailSubject(b: Briefing) {
  return `🛰️ 주간 외부 신기술 레이더 (${periodLabel(b)})`;
}

/** 메일은 요약·Top 3·분류별 이름만. 자세한 표는 사이트 링크로. */
export function emailHtml(b: Briefing, siteUrl: string) {
  const url = `${siteUrl.replace(/\/$/, "")}/briefings/${b.id}`;
  const font = "font-family:-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;";
  const sections = b.quiet
    ? `<p style="margin:0 0 16px;color:#5b6677">이번 주는 조용함. 억지로 채우지 않았어.</p>`
    : CATEGORY_KEYS.map((k) => {
        const list = b.sections[k];
        const body = list.length
          ? list.map((it) => `<li style="margin:0 0 4px"><b>${esc(it.name)}</b> — ${esc(it.what.length > 70 ? it.what.slice(0, 70) + "…" : it.what)}</li>`).join("")
          : `<li style="color:#8a94a3">이번 주 없음</li>`;
        return `<h3 style="margin:20px 0 6px;font-size:15px">${CATEGORY_META[k].emoji} ${CATEGORY_META[k].name}</h3><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6">${body}</ul>`;
      }).join("");

  const top = b.quiet
    ? ""
    : `<h2 style="margin:24px 0 8px;font-size:16px">이번 주 Top 3</h2><ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.7">${b.top3
        .map((t) => `<li>${CATEGORY_META[t.category].emoji} <b>${esc(t.name)}</b> — ${esc(t.line)}</li>`)
        .join("")}</ol>`;

  const lvColor = { 긴급: "#b42318", 주의: "#9a5b00", 참고: "#1d5fc4" } as const;
  const security = b.security?.length
    ? `<div style="margin:24px 0 0;background:#121d30;color:#e9eef6;border-radius:10px;padding:16px 18px"><p style="margin:0 0 8px;font-weight:800;font-size:15px">🛡️ 보안 레이더 · ${b.security.length}건</p>${b.security
        .map(
          (s) =>
            `<p style="margin:8px 0 0;font-size:14px;line-height:1.6"><span style="background:${lvColor[s.level]};color:#fff;border-radius:4px;padding:1px 6px;font-size:12px;font-weight:700">${s.level}</span> <b>${esc(s.title)}</b><br><span style="color:#a3b0c4">할 일: ${esc(s.action)}</span></p>`,
        )
        .join("")}</div>`
    : "";

  const tryThis = b.tryThis.length
    ? `<h2 style="margin:24px 0 8px;font-size:16px">이번 주 해볼 만한 것</h2><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">${b.tryThis.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
    : "";

  return `<!doctype html><html lang="ko"><body style="margin:0;background:#f3f5f8;${font}color:#0f1b2d">
<div style="max-width:640px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 8px;font-size:12px;color:#5b6677;letter-spacing:.04em">주간 외부 신기술 레이더 · ${periodLabel(b)} · 신호 ${itemCount(b)}건</p>
<h1 style="margin:0 0 8px;font-size:22px;line-height:1.45">${esc(b.summary)}</h1>
${security}
${top}
<h2 style="margin:28px 0 0;font-size:16px">분류별 정리</h2>
${sections}
${tryThis}
<p style="margin:32px 0 0"><a href="${esc(url)}" style="display:inline-block;background:#0b6e99;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;font-size:14px">전체 브리핑 보기 (표·링크·활용 아이디어)</a></p>
</div></body></html>`;
}

export function emailText(b: Briefing, siteUrl: string) {
  const lines = [`주간 외부 신기술 레이더 (${periodLabel(b)})`, "", b.summary, ""];
  if (!b.quiet) {
    lines.push("Top 3");
    b.top3.forEach((t, i) => lines.push(`${i + 1}. ${t.name} — ${t.line}`));
  }
  lines.push("", `전체 보기: ${siteUrl.replace(/\/$/, "")}/briefings/${b.id}`);
  return lines.join("\n");
}
