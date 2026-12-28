import { LimitError } from "../../limit";
import { plan, describe } from "../../identify";
import { identify, tj, joySearch, detail } from "../../providers";
import { access, servicesEnabled } from "../../access";
export const maxDuration = 45;
export const runtime = "nodejs";
export async function POST(req: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  const reply = (body: unknown, status = 200) =>
    Response.json(body, { headers, status });
  const denied = access(req);
  if (denied) return denied;
  if (Number(req.headers.get("content-length")) > 2048)
    return reply({ error: "요청이 너무 큽니다." }, 413);
  if (
    req.headers.get("x-uta-search") !== "1" ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return reply({ error: "잘못된 요청" }, 403);
  try {
    const text = await req.text();
    if (Buffer.byteLength(text) > 2048)
      return reply({ error: "요청이 너무 큽니다." }, 413);
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return reply({ error: "잘못된 형식" }, 400);
    }
    const { provider, query, scope, model } = body ?? {};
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
    const enabled = servicesEnabled();
    if (provider === "tj" ? !enabled.tj : !enabled.joy) {
      const note = enabled.tj
        ? "원제 후보를 선택하고 TJ 번호를 조회하세요."
        : enabled.joy
          ? "TJ 조회가 꺼져 있습니다."
          : "개인 서버의 공식 조회가 꺼져 있습니다. 표기를 선택하고 공식 사이트에서 직접 확인하세요.";
      if (source)
        return reply(
          { error: enabled.tj ? "JOYSOUND 조회가 꺼져 있습니다." : note },
          403,
        );
      const options =
        scope === "직접"
          ? [query.trim()]
          : plan(
              query.trim(),
              typeof scope === "string" ? scope : "통합",
              typeof model === "string" && model.length <= 100 ? model : "",
            ).slice(0, 10);
      return reply({
        choices: [],
        options,
        keyword: options[0] ?? "",
        manual: true,
        labels: options.map((title) => ({ title, ...describe(title) })),
        note,
      });
    }
    if (!source)
      return reply(
        await identify(
          query.trim(),
          typeof scope === "string" ? scope : "통합",
          typeof model === "string" && model.length <= 100 ? model : "",
          undefined,
          body.external === true,
        ),
      );
    return reply(await source.lookup(query.trim()));
  } catch (err) {
    if (err instanceof LimitError)
      return Response.json(
        { error: err.message },
        {
          status: err.status,
          headers: {
            ...headers,
            ...(err.seconds ? { "Retry-After": String(err.seconds) } : {}),
          },
        },
      );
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
