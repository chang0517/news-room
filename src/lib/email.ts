import { CATEGORY_META, type Briefing } from "./schema";
import { briefingItems, dayLabel, itemHref } from "./briefings";
import { topicOf, type TopicKey } from "./topics";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const FONT = "font-family:-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;";
// globals.css의 --ts와 같은 색
const COLOR: Record<TopicKey, string> = { ai: "#0d6c9c", dev: "#7440b4", semi: "#0f7655", security: "#bb3524", work: "#0a6d78" };

const page = (inner: string) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#eef2f4;${FONT}color:#16191d"><div style="max-width:620px;margin:0 auto;padding:24px 14px">${inner}</div></body></html>`;
const head = (small: string, title: string) =>
  `<div style="background:#0b3444;color:#ffffff;border-radius:14px;padding:26px 24px"><p style="margin:0 0 8px;font-size:14px;color:#b5d0da">${esc(small)}</p><h1 style="margin:0;font-size:22px;line-height:1.45">${esc(title)}</h1></div>`;
const button = (href: string, label: string, color: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:${color};color:#ffffff;text-decoration:none;padding:11px 18px;border-radius:9px;font-weight:700;font-size:15px">${esc(label)}</a>`;

export function emailSubject(b: Briefing) {
  const items = briefingItems(b);
  const first = b.top3[0]?.name ?? items[0]?.name ?? b.summary;
  return `[레이더 ${dayLabel(b.id)}] ${first}${items.length > 1 ? ` 외 ${items.length - 1}건` : ""}`;
}

/** 소식마다 이름, 한 줄 설명, 할 일. 그림과 자세한 설명은 사이트에서 */
export function emailHtml(b: Briefing, site: string, stopUrl: string) {
  const cards = briefingItems(b)
    .map((it) => {
      const color = COLOR[topicOf(it.category)];
      return `<div style="background:#ffffff;border-radius:14px;padding:22px 24px;margin-top:14px;border-top:5px solid ${color}">
<p style="margin:0;font-size:14px;font-weight:700;color:${color}">${esc(CATEGORY_META[it.category].name)}</p>
<h2 style="margin:6px 0 8px;font-size:19px;line-height:1.4">${esc(it.name)}</h2>
<p style="margin:0;font-size:16px;line-height:1.65">${esc(it.detail?.oneLine ?? it.what)}</p>
<p style="margin:12px 0 16px;font-size:15px;line-height:1.6;color:#5c636d"><b>${it.category === "security" ? "할 일" : "활용 아이디어"}</b> ${esc(it.idea)}</p>
${button(site + itemHref(b.id, it.name), "그림으로 보기", color)}</div>`;
    })
    .join("");
  return page(`${head(`외부 신기술 레이더, ${dayLabel(b.id)}`, b.summary)}${cards}
<p style="margin:24px 6px 0;font-size:13px;line-height:1.7;color:#5c636d">AI·개발·반도체·보안 소식을 새로 올린 날에만 보내. <a href="${esc(`${site}/news`)}" style="color:#0b6794">사이트 열기</a> &nbsp; <a href="${esc(stopUrl)}" style="color:#0b6794">구독 취소</a></p>`);
}

export function emailText(b: Briefing, site: string, stopUrl: string) {
  return [
    `외부 신기술 레이더, ${dayLabel(b.id)}`,
    b.summary,
    ...briefingItems(b).map((it) => `[${CATEGORY_META[it.category].name}] ${it.name}\n${it.detail?.oneLine ?? it.what}\n${site}${itemHref(b.id, it.name)}`),
    `구독 취소: ${stopUrl}`,
  ].join("\n\n");
}

export const confirmSubject = "메일 신청을 확인해 줘 (외부 신기술 레이더)";
export const confirmHtml = (url: string) =>
  page(`${head("외부 신기술 레이더", "매일 아침 소식, 메일로 받을까?")}
<div style="background:#ffffff;border-radius:14px;padding:24px;margin-top:14px"><p style="margin:0 0 18px;font-size:16px;line-height:1.7">이 주소로 메일 신청이 들어왔어. 아래 버튼을 누르고 열린 화면에서 한 번 더 확인하면 신청이 끝나.</p>${button(url, "신청 확인하기", "#0d6c9c")}
<p style="margin:18px 0 0;font-size:14px;line-height:1.7;color:#5c636d">링크는 이틀 동안 쓸 수 있어. 신청한 적이 없으면 그냥 지워도 돼. 아무 메일도 안 가.</p></div>`);
export const confirmText = (url: string) => `이 주소로 외부 신기술 레이더 메일 신청이 들어왔어.\n아래 주소를 열고 확인을 누르면 신청이 끝나.\n\n${url}\n\n신청한 적이 없으면 그냥 지워도 돼.`;

export const stopSubject = "구독 취소 링크야 (외부 신기술 레이더)";
export const stopHtml = (url: string) =>
  page(`${head("외부 신기술 레이더", "구독을 취소할까?")}
<div style="background:#ffffff;border-radius:14px;padding:24px;margin-top:14px"><p style="margin:0 0 18px;font-size:16px;line-height:1.7">아래 버튼을 누르고 열린 화면에서 한 번 더 누르면 구독이 취소되고 메일 주소도 지워져.</p>${button(url, "구독 취소하기", "#bb3524")}
<p style="margin:18px 0 0;font-size:14px;line-height:1.7;color:#5c636d">요청한 적이 없으면 그냥 지워도 돼. 바뀌는 건 없어.</p></div>`);
export const stopText = (url: string) => `아래 주소를 열고 버튼을 누르면 외부 신기술 레이더 구독이 취소되고 메일 주소도 지워져.\n\n${url}\n\n요청한 적이 없으면 그냥 지워도 돼.`;
