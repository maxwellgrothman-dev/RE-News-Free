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
  "date": "Apr 28, 2026"
}

Cover: Loop office leasing, River North/West Loop multifamily, O'Hare/I-55 industrial, investment sales, distressed assets, adaptive reuse, Fulton Market development, CMBS stress, cap rate trends, REIT moves.`;

  const apiKey = process.env.GEMINI_API_KEY;

  // Return the real error to the browser so we can see what's wrong
  if (!apiKey) {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ error: "GEMINI_API_KEY is not set in Netlify environment variables" })
    };
  }

  // Try models in order — in case one is deprecated
  const models = [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-flash-latest",
  ];

  let lastError = "";

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2500 }
        }),
      });

      const responseText = await resp.text();

      if (!resp.ok) {
        lastError = `Model ${model} failed with status ${resp.status}: ${responseText.slice(0, 400)}`;
        continue; // try next model
      }

      const data = JSON.parse(responseText);
      let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      raw = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

      const start = raw.indexOf("[");
      const end = raw.lastIndexOf("]");
      if (start === -1 || end === -1) {
        lastError = `Model ${model} returned no JSON array. Raw response: ${raw.slice(0, 200)}`;
        continue;
      }

      raw = raw.slice(start, end + 1);
      const articles = JSON.parse(raw);

      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ articles, modelUsed: model })
      };

    } catch (err) {
      lastError = `Model ${model} threw: ${err.message}`;
      continue;
    }
  }

  // All models failed — return the real error visibly
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ error: `All models failed. Last error: ${lastError}` })
  };
};
