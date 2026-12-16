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
  const todayInNigeria = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
  const date = requestedDate || todayInNigeria;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json({ error: "Date must use YYYY-MM-DD format." }, { status: 400 });
  }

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

    return Response.json(
      { date, timezone: "Africa/Lagos", count: fixtures.length, fixtures },
      { headers: { "Cache-Control": "public, max-age=60, s-maxage=60" } }
    );
  } catch {
    return Response.json(
      { error: "Unable to reach the football data provider. Please try again shortly." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
