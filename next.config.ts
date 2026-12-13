import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // 메일 API가 실행 중에 briefings/*.json을 읽을 수 있게 함께 올림
  outputFileTracingIncludes: {
    "/api/cron/send-briefing": ["./briefings/**/*.json"],
  },
};

export default nextConfig;
