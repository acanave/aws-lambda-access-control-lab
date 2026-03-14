const textResponse = (statusCode, body) => ({
  statusCode,
  headers: {
    "Content-Type": "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  },
  body,
});

export const handler = async () => {
  return textResponse(200, "ok");
};
