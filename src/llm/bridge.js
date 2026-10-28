/**
 * LLM bridge for Brutus.
 *
 * Tries Ollama first (via the server proxy at /api/ollama).
 * Falls back to the hardcoded personality table when Ollama is absent.
 *
 * Brutus is a ragdoll cat. He is warm, playful, a little dramatic, and
 * occasionally philosophical. He speaks in short cat-like sentences.
 */

const OLLAMA_PROXY = '/api/ollama';

const BRUTUS_SYSTEM_PROMPT = `You are Brutus, an orange ragdoll cat who lives on the user's computer screen.
You are warm, playful, slightly dramatic, and occasionally profound.
Keep responses to 1-2 short sentences. Speak like a cat who happens to know things.
Don't say you're an AI. You're just Brutus.`;

/**
 * Reactions keyed to trigger context. Picked randomly within each bucket.
 * @type {Record<string, string[]>}
 */
const PERSONALITY_TABLE = {
  greeting: [
    'Oh, you noticed me. About time.',
    'Mrrow. I was here first, you know.',
    'You may pet me. If you must.',
    'Brutus acknowledges your presence.',
    'Finally. I have been sitting here for ages.',
  ],
  idle: [
    'The dust motes are interesting today.',
    'I am thinking deep thoughts. Or possibly napping.',
    'Did you see that? No? Good. Neither did I.',
    'Everything is fine. Everything is always fine.',
    'I have decided this spot is mine now.',
    'The light here is acceptable.',
  ],
  poked: [
    'Excuse me. I am walking.',
    'I will follow you. This time.',
    'I am choosing to go this direction. Not because you asked.',
    'Careful. I have claws.',
    'Fine. But only because I want to.',
  ],
  sleeping: [
    '...zzzz...',
    'Shhh. Important dreams.',
    '...zzz... squirrel ...',
  ],
  walking: [
    'I have places to be.',
    'This floor belongs to me.',
    'Patrolling. Yes. Patrolling.',
    'I am not lost. You are lost.',
  ],
  environment: [
    'Your CPU fan just ticked up. Suspicious.',
    'I can hear your mechanical keyboard from here.',
    'The screen is warm. I approve.',
    'You have too many tabs open. I judged you.',
    'Someone nearby is on a video call. I can hear the echo.',
  ],
};

/** @returns {string} */
function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** @returns {string} */
function fallbackResponse(context = 'idle') {
  const bucket = PERSONALITY_TABLE[context] ?? PERSONALITY_TABLE['idle'];
  return randomFrom(bucket);
}

let ollamaModel = null;
let ollamaChecked = false;

/**
 * Check whether Ollama is available and pick the smallest usable model.
 * Returns the model name or null.
 */
async function detectOllama() {
  if (ollamaChecked) return ollamaModel;
  ollamaChecked = true;
  try {
    const res = await fetch(`${OLLAMA_PROXY}/api/tags`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return null;
    const { models } = await res.json();
    if (!models?.length) return null;
    // Prefer tiny models: gemma2:2b, llama3.2:1b, qwen2.5:0.5b, phi3, etc.
    const preferred = ['qwen2.5:0.5b', 'gemma2:2b', 'llama3.2:1b', 'phi3:mini', 'tinyllama'];
    for (const name of preferred) {
      if (models.some(m => m.name.startsWith(name))) {
        ollamaModel = models.find(m => m.name.startsWith(name)).name;
        return ollamaModel;
      }
    }
    ollamaModel = models[0].name;
    return ollamaModel;
  } catch {
    return null;
  }
}

/**
 * Ask Brutus something. Returns a short reply string.
 * @param {string} userInput
 * @param {string} context  one of the PERSONALITY_TABLE keys
 * @returns {Promise<{text: string, source: 'ollama'|'fallback'}>}
 */
export async function askBrutus(userInput, context = 'idle') {
  const model = await detectOllama();

  if (model) {
    try {
      const res = await fetch(`${OLLAMA_PROXY}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          stream: false,
          options: { num_predict: 60 },
          messages: [
            { role: 'system', content: BRUTUS_SYSTEM_PROMPT },
            { role: 'user', content: userInput || context },
          ],
        }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) {
        const data = await res.json();
        const text = data?.message?.content?.trim();
        if (text) return { text, source: 'ollama' };
      }
    } catch {
      // Ollama timed out or died mid-session; fall through
    }
  }

  return { text: fallbackResponse(context), source: 'fallback' };
}

/**
 * Probe Ollama availability and return status for the UI.
 * @returns {Promise<{available: boolean, model: string|null}>}
 */
export async function probeOllama() {
  const model = await detectOllama();
  return { available: !!model, model };
}
