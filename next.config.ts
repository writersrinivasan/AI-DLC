import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // LangChain/LangSmith load optional deps (e.g. 'ws') dynamically; let Node resolve them at runtime.
  serverExternalPackages: ["langsmith", "@langchain/core", "@langchain/langgraph", "@langchain/groq"],
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
