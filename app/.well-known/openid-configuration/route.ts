import { authServerMetadataResponse, corsPreflight } from "@/lib/oauth-routes";

export const GET = authServerMetadataResponse;
export const OPTIONS = corsPreflight;
