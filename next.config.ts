import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // Keep Turbopack scoped to this app. Without this, Next may walk up to
  // /Documents/Projects because of a parent package-lock.json and balloon memory.
  turbopack: {
    root: path.join(__dirname),
  },
};

export default nextConfig;
