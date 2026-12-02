import { ITEMS } from "../../js/data.js";
import { getCatalog } from "../../js/season-fetch.js";
import snapshot from "../../data/season.json" with { type: "json" };

export async function GET(request) {
  const fresh = new URL(request.url).searchParams.get("fresh") === "1";
  try {
    const catalog = await getCatalog({
      fresh,
      names: ITEMS.map((item) => ({ name: item.name, en: item.en })),
    });
    return Response.json(catalog, { headers: { "cache-control": "public, max-age=300" } });
  } catch {
    return Response.json(
      { ...snapshot, stale: true },
      { headers: { "cache-control": "no-store" } },
    );
  }
}
