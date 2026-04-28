exports.handler = async function (event) {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  let body = {};
  try { body = JSON.parse(event.body || "{}"); } catch (e) {}

  const learnedKws = body.learnedKws || [];
  const interestHint = learnedKws.length
    ? `Prioritize topics matching the user's past reading interests: ${learnedKws.slice(-10).join(", ")}.`
    : "Mix of Chicago local CRE and national CRE stories.";

  const prompt = `You are a commercial real estate news curator for a Chicago-based CRE professional. Generate 12 realistic, plausible CRE news article summaries dated April 2026.

${interestHint}

Sources: Crain's Chicago Business, Bisnow Chicago, CoStar News, Urbanize Chicago, Ten-31 The Promote, CRE Daily.

Return ONLY a raw JSON array — no markdown, no backticks, no explanation. Each object must have exactly:
{
  "id": "art1",
  "title": "specific headline with building names, dollar amounts, submarkets",
  "source": "one of: crains, bisnow, costar, urbanize, ten31, credaily",
  "category": "one of: office, multifamily, retail, industrial, capital markets, development, leasing, investment",
  "geography": "chicago or national",
  "summary": "2 sentence summary",
  "url": "realistic URL e.g. https://www.chicagobusiness.com/real-estate/slug",
  "baseScore": 70,
  "date": "Apr 27, 2026"
}

Cover: Loop office leasing, River North/West Loop multifamily, O'Hare/I-55 industrial, investment sales, distressed assets, adaptive reuse, Fulton Market development, CMBS stress, cap rate trends, REIT moves.`;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY environment variable not set");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 2500 }
      }),
    });

    if (!resp.ok) {
      const err = await resp.text();
      throw new Error(`Gemini API error ${resp.status}: ${err.slice(0, 300)}`);
    }

    const data = await resp.json();
    let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    raw = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

    const start = raw.indexOf("[");
    const end = raw.lastIndexOf("]");
    if (start === -1 || end === -1) throw new Error("No JSON array found in response");
    raw = raw.slice(start, end + 1);

    const articles = JSON.parse(raw);
    return { statusCode: 200, headers, body: JSON.stringify({ articles }) };
  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
