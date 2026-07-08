import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

const convexUrlSchema = (exampleHost: string) =>
  z.url().refine((url) => new URL(url).hostname !== exampleHost, {
    message: `Replace the ${exampleHost} placeholder before running the app`,
  });

const viteEnv = (import.meta as any).env ?? {};

export const env = createEnv({
  clientPrefix: "VITE_",
  client: {
    VITE_CONVEX_URL: convexUrlSchema("example.convex.cloud"),
    VITE_CONVEX_SITE_URL: z.url(),
    VITE_SITE_URL: z.url(),
  },
  runtimeEnv: {
    VITE_CONVEX_URL: process.env.VITE_CONVEX_URL ?? viteEnv.VITE_CONVEX_URL,
    VITE_CONVEX_SITE_URL: process.env.VITE_CONVEX_SITE_URL ?? viteEnv.VITE_CONVEX_SITE_URL,
    VITE_SITE_URL: process.env.VITE_SITE_URL ?? viteEnv.VITE_SITE_URL,
  },
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
});
