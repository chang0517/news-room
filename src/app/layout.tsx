import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import Header, { RadarMark } from "@/components/Header";

export const metadata: Metadata = {
  title: { default: "외부 신기술 레이더", template: "%s · 외부 신기술 레이더" },
  description: "매주 월요일, 지난 7일 동안 외부에서 뜬 AI 모델·에이전트·인프라 신기술을 사내 관점으로 정리한 브리핑",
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
              매주 월요일 07:49에 지난 7일을 훑어서 올려. 서로 다른 소스 2곳 이상에서 화제거나, 숫자가 빠르게 크거나, 대형 발표인 것만 남겨.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
