import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import Header, { RadarMark } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "외부 신기술 레이더", template: "%s · 외부 신기술 레이더" },
  description: "매일 아침, 외부에서 뜬 AI·에이전트·인프라·반도체 신기술 중 굵직한 것만 골라 쉽게 풀어 쓴 업데이트",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f17" },
  ],
};

const themeScript = `try{var t=localStorage.getItem("raven-theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a href="#main" className="skip">
          본문으로 건너뛰기
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-inner">
            <span className="logo logo-sm">
              <RadarMark size={20} />
              <span className="logo-text">외부 신기술 레이더</span>
            </span>
            <p>
              매일 오전 8시쯤 지난 업데이트 이후 소식을 훑어. 출처 2곳 이상에서 확인되고, 대형 공식 발표·새 제품 분야·빠르게 크는 숫자 중 하나에 해당하는 것만 남겨. 그런 게 없는 날은 건너뛰어.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
