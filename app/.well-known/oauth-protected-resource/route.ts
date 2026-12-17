import { corsPreflight, protectedResourceResponse } from "@/lib/oauth-routes";

export const GET = protectedResourceResponse;
export const OPTIONS = corsPreflight;
