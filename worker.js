const PROMPTS = {
  "miss-me": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short letter for a moment when she thinks of me. Say I am glad she did and that I think of her too. 80-130 words. Sign off simply.",
  "bad-day": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, comforting letter for a bad day. Say the day was really hard, she need not fix her mood right away, and I am happy to listen if she wants. 90-140 words. Sign off simply.",
  "cant-sleep": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, soft, calming letter for when she can't sleep, with quiet late-night imagery. End with a gentle goodnight. 80-130 words. Sign off simply.",
  "need-laugh": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, playful letter to cheer her up, with a couple of silly, harmless jokes. 80-130 words. Sign off simply.",
  "accomplished": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, celebratory letter for when she accomplishes something, praising her effort and not just the result. 90-140 words. Sign off simply.",
  "overwhelmed": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, grounding letter for when she feels overwhelmed. Remind her she can pause and take one thing at a time. 90-140 words. Sign off simply.",
  "vault": "I am courting her; we are not a couple yet. Be sincere, light and respectful, with no pressure, no pet names like 'love' or 'baby', and do not assume she feels the same. Do not use a name. Write a short, warm letter for a special day of hers, celebrating who she is. 110-160 words. Sign off simply.",
};

const MODEL = "gemini-3.8-flash";
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};
const reply = (data, status = 200) => Response.json(data, { status, headers: CORS });

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: CORS });
    if (request.method !== "POST") return reply({ error: "POST only" }, 405);

    let id;
    try { ({ id } = await request.json()); } catch { return reply({ error: "bad JSON" }, 400); }
    if (!Object.hasOwn(PROMPTS, id)) return reply({ error: "unknown letter" }, 400);

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: PROMPTS[id] }] }] }),
      }
    );
    return reply(await res.json(), res.status);
  },
};
