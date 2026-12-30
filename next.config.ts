import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 홈 폴더의 package-lock.json 때문에 기준 폴더가 홈으로 잡히면,
  // 경로에 섞인 한글에서 Turbopack 빌드가 멈춘다. 이 폴더로 고정한다.
  turbopack: { root: __dirname },
};

export default nextConfig;
