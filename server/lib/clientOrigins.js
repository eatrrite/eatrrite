// The website addresses that may call this API. The first one is used in email links
export const CLIENT_ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:3000").split(",").map((origin) => origin.trim());

export const SITE_URL = CLIENT_ORIGINS[0];
