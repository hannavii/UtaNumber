import { identify, tj, joySearch, detail } from "../../providers";
export const runtime = "nodejs";
export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const reply = (body: unknown, status = 200) =>
    Response.json(body, { headers, status });
  if (
    req.headers.get("x-uta-search") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply({ error: "잘못된 요청" }, 403);
  try {
    const { provider, query, scope, model } = await req.json();
    const source =
      provider === "tj"
        ? tj
        : provider === "joy"
          ? joySearch
          : provider === "detail"
            ? detail
            : null;
    if (
      (!source && provider !== "identify") ||
      typeof query !== "string" ||
      !query.trim() ||
      query.length > 100
    )
      return reply({ error: "검색어를 1~100자로 입력하세요." }, 400);
    if (!source)
      return reply(
        await identify(
          query.trim(),
          typeof scope === "string" ? scope : "통합",
          typeof model === "string" && model.length <= 100 ? model : "",
        ),
      );
    return reply(await source.lookup(query.trim()));
  } catch (err) {
    return reply(
      {
        error:
          err instanceof Error &&
          /^(잠시|공식|TJ|JOYSOUND|배포|곡 페이지)/.test(err.message)
            ? err.message
            : "조회 실패 · 공식 사이트에서 확인하세요.",
      },
      502,
    );
  }
}
