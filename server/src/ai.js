// LLM wrapper with safe deterministic fallback so the live feed is never blocked.
// Guardrail: commentary gets ONLY the ball JSON; Ask-the-match gets ONLY computed stats.

const PROVIDER = process.env.LLM_PROVIDER || 'mock';
const KEY = process.env.LLM_API_KEY || '';
const MODEL = process.env.LLM_MODEL || '';

async function callLLM(system, user, { timeoutMs = 2500 } = {}) {
  if (PROVIDER === 'mock' || !KEY) return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let url, body, headers = { 'Content-Type': 'application/json' };
    if (PROVIDER === 'gemini') {
      url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL || 'gemini-1.5-flash'}:generateContent?key=${KEY}`;
      body = JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [{ parts: [{ text: user }] }],
      });
    } else if (PROVIDER === 'groq') {
      url = 'https://api.groq.com/openai/v1/chat/completions';
      headers.Authorization = `Bearer ${KEY}`;
      body = JSON.stringify({
        model: MODEL || 'llama-3.1-8b-instant',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: 120,
      });
    } else if (PROVIDER === 'openrouter') {
      url = 'https://openrouter.ai/api/v1/chat/completions';
      headers.Authorization = `Bearer ${KEY}`;
      body = JSON.stringify({
        model: MODEL || 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: 120,
      });
    } else return null;

    const r = await fetch(url, { method: 'POST', headers, body, signal: ctrl.signal });
    if (!r.ok) return null;
    const j = await r.json();
    if (PROVIDER === 'gemini')
      return j?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    return j?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// M6a — commentary from ball data only, never blocks
export async function generateCommentary(ball, state) {
  const sys =
    'You are a cricket commentator. Write ONE short excited line (max 18 words) ' +
    'describing ONLY the given delivery. Do not invent player names or stats not in the JSON.';
  const user = JSON.stringify({
    over: ball.over_no,
    ball_in_over: ball.ball_in_over,
    runs: ball.runs,
    extras: ball.extras,
    extra_type: ball.extra_type,
    wicket: !!ball.wicket,
    wicket_type: ball.wicket_type,
    batter: ball.batter,
    bowler: ball.bowler,
    score: state,
  });
  const out = await callLLM(sys, user);
  if (out) return out.replace(/\s+/g, ' ').slice(0, 160);
  // deterministic fallback
  if (ball.wicket) return `WICKET! ${ball.batter} departs — ${ball.wicket_type || 'out'}.`;
  if (ball.extra_type === 'wide') return 'Wide down the leg side, extra run.';
  if (ball.runs === 6) return `SIX! ${ball.batter} launches it into the stands!`;
  if (ball.runs === 4) return `FOUR! ${ball.batter} finds the gap beautifully.`;
  if (ball.runs === 0) return `Dot ball, ${ball.bowler} keeps it tight.`;
  return `${ball.runs} run${ball.runs > 1 ? 's' : ''} off the bat of ${ball.batter}.`;
}

// M6b — grounded Q&A: answer ONLY from stats object
export async function answerQuestion(question, stats) {
  const sys =
    'You answer cricket questions using ONLY the JSON stats provided. ' +
    'If the stats do not contain the answer, reply exactly: "I do not have that data." ' +
    'Never invent numbers or names. Be concise (max 2 sentences).';
  const user = `QUESTION: ${question}\nSTATS: ${JSON.stringify(stats)}`;
  const out = await callLLM(sys, user);
  if (out) return out;
  // Deterministic grounded fallback
  const q = question.toLowerCase();
  if (q.includes('top scorer') || q.includes('most runs')) {
    const top = stats.topScorers?.[0];
    return top
      ? `${top.batter} is the top scorer with ${top.runs} runs.`
      : 'I do not have that data.';
  }
  if (q.includes('score') || q.includes('how many runs')) {
    return `The score is ${stats.runs}/${stats.wickets} in ${stats.overs} overs (RR ${stats.runRate}).`;
  }
  if (q.includes('wicket')) {
    return `So far ${stats.wickets} wicket${stats.wickets === 1 ? '' : 's'} have fallen.`;
  }
  if (q.includes('over')) return `We are at over ${stats.overs}.`;
  return 'I do not have that data.';
}

// Chat moderation — returns { allowed, reason }
export async function moderateChat(text) {
  const lower = text.toLowerCase();
  const banned = ['idiot', 'stupid', 'hate you', 'abuse', 'kill', 'f***', 'shit'];
  if (banned.some((w) => lower.includes(w)))
    return { allowed: false, reason: 'abusive language' };

  const sys =
    'You are a moderation filter for a cricket fan chat. Reply ONLY "OK" or "BLOCK". ' +
    'Block insults, abuse, hate, spam, or NSFW. Allow normal cricket talk.';
  const out = await callLLM(sys, text, { timeoutMs: 1500 });
  if (out && /BLOCK/i.test(out)) return { allowed: false, reason: 'AI moderation' };
  return { allowed: true };
}