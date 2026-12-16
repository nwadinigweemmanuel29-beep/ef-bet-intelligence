export async function onRequestGet(context) {
  const key = context.env.API_FOOTBALL_KEY;
  if (!key) {
    return Response.json(
      { error: "Football data API key is not configured on the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const url = new URL(context.request.url);
  const requestedDate = url.searchParams.get("date");
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const part = (type) => dateParts.find((item) => item.type === type)?.value;
  const todayInNigeria = `${part("year")}-${part("month")}-${part("day")}`;
  const date = requestedDate || todayInNigeria;

  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)) {
    return Response.json({ error: "Date must use YYYY-MM-DD format." }, { status: 400 });
  }

  // Cache each requested date for five minutes to reduce provider requests.
  const cache = caches.default;
  const cacheKey = new Request(new URL(`/api/fixtures?date=${date}`, url.origin).toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    const apiUrl = new URL("https://v3.football.api-sports.io/fixtures");
    apiUrl.searchParams.set("date", date);
    apiUrl.searchParams.set("timezone", "Africa/Lagos");

    const upstream = await fetch(apiUrl, {
      headers: { "x-apisports-key": key }
    });
    const payload = await upstream.json();

    if (!upstream.ok || (payload.errors && Object.keys(payload.errors).length > 0)) {
      return Response.json(
        { error: "The football data provider could not complete the fixtures request.", details: payload.errors || null },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

    const fixtures = (payload.response || []).map((item) => ({
      id: item.fixture?.id,
      date: item.fixture?.date,
      status: item.fixture?.status?.short,
      elapsed: item.fixture?.status?.elapsed,
      league: item.league?.name || "Unknown league",
      country: item.league?.country || "",
      home: item.teams?.home?.name || "Home team",
      away: item.teams?.away?.name || "Away team",
      homeLogo: item.teams?.home?.logo || null,
      awayLogo: item.teams?.away?.logo || null,
      homeGoals: item.goals?.home ?? null,
      awayGoals: item.goals?.away ?? null
    }));

    const response = Response.json(
      { date, timezone: "Africa/Lagos", count: fixtures.length, fixtures },
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } }
    );
    context.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  } catch {
    return Response.json(
      { error: "Unable to reach the football data provider. Please try again shortly." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
