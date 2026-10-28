# brutus-the-kot

Brutus is an orange ragdoll cat who lives on your screen. He walks around, sits, sleeps, and talks back to you. He works without any LLM. If you install Ollama and pull a small model, he becomes smarter.

## Run

```sh
npm install
npm start
```

Then open `http://localhost:3747` in your browser. Brutus appears on a dark desktop. Click him to poke him. Type in the panel to talk to him.

## LLM (optional)

Brutus uses a hardcoded personality by default. To give him a real brain:

1. Install [Ollama](https://ollama.com)
2. Pull a tiny model — any of these work:
   ```sh
   ollama pull qwen2.5:0.5b   # 395 MB, fastest
   ollama pull llama3.2:1b    # 1.3 GB, smarter
   ollama pull gemma2:2b      # 1.6 GB, eloquent
   ```
3. Keep Ollama running (`ollama serve`) and restart Brutus.

The status in the chat panel shows which mode is active. Ollama runs entirely locally — no cloud, no API keys.

## Configure

| Env var | Default | What it does |
|---|---|---|
| `PORT` | `3747` | Port the server listens on |
| `OLLAMA_HOST` | `http://localhost:11434` | Ollama endpoint |

## What Brutus does

- Walks around the bottom edge of the screen.
- Sits, sleeps, and idles on a weighted random state machine.
- Follows your cursor when poked.
- Speaks unprompted every 30–90 seconds.
- Replies to anything you type in the panel.

## Architecture

```
src/
  engine/states.js     state machine definition (BEHAVIOR table + weighted picker)
  engine/cat.js        CatEntity, tickCat(), speakCat(), pokeCat()
  renderer/draw.js     procedural pixel-art renderer + speech bubble
  llm/bridge.js        Ollama proxy client + fallback personality table
  ui/app.js            game loop, canvas sizing, input wiring
server.js              Express static server + /api/ollama proxy
index.html             shell, dark theme, chat panel
```

No bundler. Vanilla ES modules, importmap, canvas 2D. The whole thing loads in under 10 KB.

## Hardware footprint

Without Ollama: near zero. One `requestAnimationFrame` loop at 60 fps, a few canvas draws per frame. CPU stays under 0.3% on any modern machine.

With Ollama: the LLM runs in its own process. `qwen2.5:0.5b` uses about 400 MB RAM and spikes one CPU core only when generating a reply (once every 30–90 seconds or when you type). It idles between replies.
