const clamp = (n) => Math.max(0, Math.min(100, n));
export function psyche(c) { if (!c.agent)
    throw Error('Not agent'); return c.agent.psychology ??= { hatred: {}, memories: [], goal: 'progress' }; }
export function remember(c, target, event, weight) { const p = psyche(c); p.memories.push({ target, event, weight: clamp(weight), age: 0 }); p.memories.sort((a, b) => b.weight - a.weight); p.memories = p.memories.slice(0, 100); }
export function reflect(c) { const a = c.agent; if (!a)
    return; const p = psyche(c); for (const m of p.memories) {
    m.age++;
    m.weight = Math.max(0, m.weight - (m.weight > 70 ? .01 : .1));
} p.memories = p.memories.filter(m => m.weight > 1); let best = 0; p.goal = 'progress'; delete p.target; for (const [id, r] of Object.entries(a.relationships)) {
    const old = p.hatred[id] ?? 0;
    const desired = clamp(r.grudge * .7 + Math.max(0, -r.trust) * .3);
    p.hatred[id] = clamp(old + (desired - old) * .08);
    r.grudge = Math.max(0, r.grudge - (.02 + (100 - a.traits.vindictiveness) * .002));
    const revenge = p.hatred[id] * .6 + a.traits.vindictiveness * .3 - a.traits.empathy * .25;
    const friendship = r.affinity * .5 + r.trust * .3 + a.traits.sociability * .2;
    const reconcile = p.hatred[id] * .3 + a.traits.empathy * .5 - a.traits.vindictiveness * .3;
    for (const [goal, score] of [['revenge', revenge], ['friendship', friendship], ['reconcile', reconcile]]) {
        if (score > Math.max(40, best)) {
            best = score;
            p.goal = goal;
            p.target = id;
        }
    }
} }
