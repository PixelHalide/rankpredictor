import type { NextConfig } from "next";

// The MET model comes from NEXT_PUBLIC_MET_MODEL_COEFFICIENTS (utils/metModel.ts).
// Refuse to build a predictor without it.
if (
  process.env.NODE_ENV === "production" &&
  !process.env.NEXT_PUBLIC_MET_MODEL_COEFFICIENTS
) {
  throw new Error(
    "NEXT_PUBLIC_MET_MODEL_COEFFICIENTS is not set. Run bun utils/data/generateData.ts or set the MET_MODEL_COEFFICIENTS GitHub secret.",
  );
}

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/met2026", destination: "/met2027", permanent: true }];
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
