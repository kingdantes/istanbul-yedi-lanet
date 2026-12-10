import { remember } from './psychology.js';
const life = (c) => c.agent.socialLife ??= { friends: [], meetings: {}, dialogue: [] };
export function converse(a, b) {
    if (a.id === b.id || !a.agent?.online || !b.agent?.online || a.zone !== b.zone || Math.hypot(a.x - b.x, a.y - b.y) > 1 || a.vitals?.battle || b.vitals?.battle)
        return false;
    if ((a.agent.relationships[b.id]?.grudge ?? 0) >= 25 || (b.agent.relationships[a.id]?.grudge ?? 0) >= 25)
        return false;
    for (const [c, p] of [[a, b], [b, a]]) {
        const ag = c.agent, s = life(c), r = ag.relationships[p.id] ??= { trust: 0, affinity: 0, rivalry: 0, grudge: 0 };
        r.affinity = Math.min(100, r.affinity + 2);
        r.trust = Math.min(100, r.trust + 1);
        s.meetings[p.id] = (s.meetings[p.id] ?? 0) + 1;
        ag.memories = [...ag.memories, `conversation:${p.id}`].slice(-200);
        ag.emotions.joy = Math.min(100, ag.emotions.joy + 4);
        if (ag.routine)
            ag.routine.socialNeed = Math.max(0, ag.routine.socialNeed - 15);
        s.dialogue = [...s.dialogue, { with: p.id, text: p.level > c.level ? 'Benden ileridesin, maceraların nasıl gidiyor?' : 'Bugün İstanbul sokakları nasıl geçti?' }].slice(-40);
        c.revision++;
    }
    const x = a.agent.relationships[b.id], y = b.agent.relationships[a.id];
    if (x.trust >= 10 && y.trust >= 10 && x.affinity >= 20 && y.affinity >= 20 && !life(a).friends.includes(b.id)) {
        life(a).friends.push(b.id);
        life(b).friends.push(a.id);
        remember(a, b.id, 'friendship', 65);
        remember(b, a.id, 'friendship', 65);
    }
    return true;
}
export function refreshFriends(players) { const byId = new Map(players.map(c => [c.id, c])); for (const c of players) {
    if (!c.agent?.socialLife)
        continue;
    c.agent.socialLife.friends = c.agent.socialLife.friends.filter(id => { const p = byId.get(id); return !!p?.agent?.socialLife?.friends.includes(c.id) && (c.agent.relationships[id]?.grudge ?? 0) < 25 && (p.agent.relationships[c.id]?.grudge ?? 0) < 25; });
} }
