export async function onRequest(context) {
  const { request, env, params } = context;
  const slug = String(params.slug || "").split("/").filter(Boolean).join("");
  const asset = (path) => env.ASSETS.fetch(new Request(new URL(path, request.url)));
  const [indexResponse, metaResponse, templateResponse] = await Promise.all([
    asset("/assets/route-index.json"),
    asset("/assets/route-template-meta.json"),
    asset("/_route-template.html")
  ]);
  if (!indexResponse.ok || !metaResponse.ok || !templateResponse.ok) {
    return new Response("Halaman rute sedang disiapkan.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
  const [routes, meta, template] = await Promise.all([
    indexResponse.json(),
    metaResponse.json(),
    templateResponse.text()
  ]);
  const route = routes[slug];
  if (!route) {
    return new Response("Halaman rute tidak ditemukan.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const html = template
    .replaceAll("__FROM_ENCODED__", encodeURIComponent(route.from))
    .replaceAll("__TO_ENCODED__", encodeURIComponent(route.to))
    .replaceAll("__FROM__", String(route.from).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__TO__", String(route.to).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__PROVINCE__", String(route.province).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"))
    .replaceAll("__ROUTE_SLUG__", slug)
    .replaceAll("__REVERSE_SLUG__", route.reverseSlug);
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300, s-maxage=3600",
      "x-content-type-options": "nosniff"
    }
  });
}
