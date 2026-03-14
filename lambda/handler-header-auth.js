const SHARED_SECRET = process.env.SHARED_SECRET;

const textResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  },
  body,
});

export const handler = async (event) => {
  if (!SHARED_SECRET) {
    return textResponse(500, "missing SHARED_SECRET");
  }

  const headers = event?.headers ?? {};
  const apiKey =
    headers["x-api-key"] ??
    headers["X-API-Key"] ??
    headers["X-Api-Key"] ??
    "";

  if (apiKey !== SHARED_SECRET) {
    return textResponse(403, "forbidden");
  }

  return textResponse(200, "ok");
};
