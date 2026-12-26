import { CATEGORY_KEYS, CATEGORY_META, type Briefing } from "./schema";
import { dayLabel, itemCount, itemHref } from "./briefings";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function emailSubject(b: Briefing) {
  return `🛰️ 외부 신기술 레이더 · ${dayLabel(b.id)} (${itemCount(b)}건)`;
}

/** 메일은 요약·핵심·분류별 이름만. 쉽게 풀어 쓴 정리는 사이트 링크로. */
export function emailHtml(b: Briefing, siteUrl: string) {
  const base = siteUrl.replace(/\/$/, "");
  const url = `${base}/news/briefings/${b.id}`;
  const font = "font-family:-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;";
  const sections = CATEGORY_KEYS.filter((k) => b.sections[k].length)
    .map((k) => {
      const body = b.sections[k]
        .map((it) => {
          const line = it.detail?.oneLine ?? it.what;
          const short = line.length > 90 ? line.slice(0, 90) + "…" : line;
          return `<li style="margin:0 0 6px"><a href="${esc(base + itemHref(b.id, it.name))}" style="color:#0b6e99;font-weight:700;text-decoration:none">${esc(it.name)}</a> — ${esc(short)}</li>`;
        })
        .join("");
      return `<h3 style="margin:20px 0 6px;font-size:15px">${CATEGORY_META[k].emoji} ${CATEGORY_META[k].name}</h3><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.6">${body}</ul>`;
    })
    .join("");

  const top = b.top3.length
    ? `<h2 style="margin:24px 0 8px;font-size:16px">핵심</h2><ol style="margin:0;padding-left:20px;font-size:14px;line-height:1.7">${b.top3
        .map((t) => `<li>${CATEGORY_META[t.category].emoji} <b>${esc(t.name)}</b> — ${esc(t.line)}</li>`)
        .join("")}</ol>`
    : "";

  const tryThis = b.tryThis.length
    ? `<h2 style="margin:24px 0 8px;font-size:16px">해볼 만한 것</h2><ul style="margin:0;padding-left:18px;font-size:14px;line-height:1.7">${b.tryThis.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`
    : "";

  return `<!doctype html><html lang="ko"><body style="margin:0;background:#f3f5f8;${font}color:#0f1b2d">
<div style="max-width:640px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 8px;font-size:12px;color:#5b6677;letter-spacing:.04em">외부 신기술 레이더 · ${dayLabel(b.id)} · 소식 ${itemCount(b)}건</p>
<h1 style="margin:0 0 8px;font-size:22px;line-height:1.45">${esc(b.summary)}</h1>
${top}
<h2 style="margin:28px 0 0;font-size:16px">분류별 정리</h2>
${sections}
${tryThis}
<p style="margin:32px 0 0"><a href="${esc(url)}" style="display:inline-block;background:#0b6e99;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:700;font-size:14px">사이트에서 쉽게 풀어 쓴 정리 보기</a></p>
</div></body></html>`;
}

export function emailText(b: Briefing, siteUrl: string) {
  const base = siteUrl.replace(/\/$/, "");
  const lines = [`외부 신기술 레이더 · ${dayLabel(b.id)}`, "", b.summary, ""];
  if (b.top3.length) {
    lines.push("핵심");
    b.top3.forEach((t, i) => lines.push(`${i + 1}. ${t.name} — ${t.line}`));
  }
  lines.push("", `전체 보기: ${base}/news/briefings/${b.id}`);
  return lines.join("\n");
}
