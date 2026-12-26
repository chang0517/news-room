import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 메일 API가 실행 중에 briefings/*.json을 읽을 수 있게 함께 올림
  outputFileTracingIncludes: {
    "/api/cron/send-briefing": ["./briefings/**/*.json"],
  },
  async redirects() {
    return [
      // 예전 주소(dsk-news.vercel.app)로 들어오면 바로 레이더로
      { source: "/", has: [{ type: "host", value: "dsk-news.vercel.app" }], destination: "/news", permanent: false },
      // 레이더를 /news 아래로 옮기기 전 링크
      { source: "/:section(briefings|category|skills)/:path*", destination: "/news/:section/:path*", permanent: false },
      // 축구 앱은 별도 Vercel 프로젝트(team-manage)
      { source: "/soccer", destination: "https://soccer.mini-project.co.kr", permanent: false },
    ];
  },
};

export default nextConfig;
