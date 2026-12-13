import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pin the project root: a package-lock.json higher up the folder tree would otherwise be picked as the root.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
