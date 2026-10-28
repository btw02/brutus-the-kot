/** @typedef {'idle'|'walking'|'sitting'|'sleeping'|'talking'|'following'} CatState */

/**
 * For each state: duration range in ticks (at 60 tps), weighted next-state
 * transitions, number of animation frames, and frame rate.
 *
 * Weights are relative — they don't have to sum to 1.
 * @type {Record<CatState, {durationRange:[number,number], transitions:Partial<Record<CatState,number>>, frameCount:number, fps:number}>}
 */
export const BEHAVIOR = {
  idle: {
    durationRange: [120, 300],
    transitions: { walking: 5, sitting: 3, sleeping: 1, following: 2 },
    frameCount: 2,
    fps: 2,
  },
  walking: {
    durationRange: [60, 240],
    transitions: { idle: 4, sitting: 2, following: 3 },
    frameCount: 4,
    fps: 8,
  },
  sitting: {
    durationRange: [180, 480],
    transitions: { idle: 3, sleeping: 2, walking: 1 },
    frameCount: 2,
    fps: 2,
  },
  sleeping: {
    durationRange: [300, 900],
    transitions: { idle: 1, sitting: 2 },
    frameCount: 2,
    fps: 1,
  },
  talking: {
    durationRange: [60, 180],
    transitions: { idle: 5, sitting: 2, following: 2 },
    frameCount: 2,
    fps: 6,
  },
  following: {
    durationRange: [60, 180],
    transitions: { idle: 3, walking: 3, sitting: 1 },
    frameCount: 4,
    fps: 10,
  },
};

/** Pick a weighted random next state from a transitions map. */
export function pickNextState(transitions) {
  const entries = Object.entries(transitions);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [state, weight] of entries) {
    r -= weight;
    if (r <= 0) return state;
  }
  return entries[0][0];
}
