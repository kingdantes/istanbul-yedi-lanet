import { blockedMove } from './layout.js';
import { cityView } from './city.js';
import { converse, refreshFriends } from './social.js';
import { agentQuest } from './quests.js';
import { improve } from './equipment.js';
import { fight, vitals } from './combat.js';
import { reflect } from './psychology.js';
import { command } from './core.js';
const apply = (c, n) => { const agent = c.agent; Object.assign(c, n); c.agent = agent; };
const clamp = (n) => Math.max(0, Math.min(100, n));
export function stepPopulation(input, rng = Math.random, city) {
    const climate = city ? cityView(city) : undefined;
    const next = input.map(c => structuredClone(c));
    const met = new Set();
    refreshFriends(next);
    for (const c of next) {
        const a = c.agent;
        if (!a)
            continue;
        reflect(c);
        const r = a.routine ??= { activity: 'offline', remaining: 1 + Math.floor(rng() * 12), session: 0, socialNeed: 50 };
        for (const k of Object.keys(a.emotions))
            a.emotions[k] += (50 - a.emotions[k]) * .015;
        if (!a.online) {
            a.energy = clamp(a.energy + 8);
            r.remaining--;
            if (r.remaining <= 0) {
                a.online = true;
                r.session = 6 + Math.floor(rng() * 30);
                r.activity = 'rest';
                r.remaining = 0;
            }
            c.revision++;
            continue;
        }
        r.session--;
        r.remaining--;
        r.socialNeed = clamp(r.socialNeed + 2);
        if (r.session <= 0 || a.energy < 8) {
            if (c.vitals?.battle)
                apply(c, fight(c, 'flee'));
            a.online = false;
            r.activity = 'offline';
            r.remaining = 6 + Math.floor(rng() * 36);
            delete r.partner;
            c.revision++;
            continue;
        }
        if (!c.vitals?.battle) {
            const quest = r.socialNeed < 85 ? agentQuest(c) : undefined;
            if (quest) {
                apply(c, quest);
                c.revision++;
                continue;
            }
            const improved = improve(c);
            if (improved) {
                apply(c, improved);
                c.revision++;
                continue;
            }
        }
        const eligible = next.filter(p => p.id !== c.id && p.agent?.online && p.agent.routine?.activity !== 'offline' && (a.relationships[p.id]?.grudge ?? 0) < 25 && (p.agent.relationships[c.id]?.grudge ?? 0) < 25);
        if (!c.vitals?.battle && (r.remaining <= 0 || a.energy < 20 || (r.activity === 'social' && !eligible.some(p => p.id === r.partner)))) {
            const scores = [['rest', 100 - a.energy + (vitals(c).hp < 25 ? 100 : 0)], ['hunt', a.traits.ambition * .6 + a.traits.courage * .4 + a.motivation * .3 - (climate?.night ? (100 - a.traits.courage) * .4 : 0)], ['explore', a.traits.curiosity * .5 + a.motivation * .4 - (climate?.weather === 'rain' || climate?.weather === 'snow' ? 35 : 0)], ['social', eligible.length ? r.socialNeed * .65 + a.traits.sociability * .5 : -100]];
            scores.sort((x, y) => y[1] - x[1]);
            r.activity = scores[0][0];
            r.remaining = 2 + Math.floor(rng() * 4);
            delete r.partner;
            if (r.activity === 'social') {
                eligible.sort((x, y) => (a.relationships[y.id]?.affinity ?? 0) - (a.relationships[x.id]?.affinity ?? 0));
                r.partner = eligible[0]?.id;
            }
        }
        if (r.activity === 'hunt' || c.vitals?.battle) {
            r.activity = 'hunt';
            const v = vitals(c);
            if (v.battle)
                apply(c, fight(c, v.hp < 15 ? 'flee' : v.resource >= 20 ? 'skill' : 'attack', undefined, rng));
            else if (v.hp < 25)
                apply(c, fight(c, 'rest'));
            else
                apply(c, fight(c, 'engage', c.quests?.rat?.status === 'active' && c.quests.rat.progress < 3 ? 'rat' : c.quests?.shade?.status === 'active' && c.quests.shade.progress < 2 ? 'shade' : c.level >= 3 ? 'watcher' : c.level >= 2 ? 'shade' : 'rat', rng));
            a.energy = clamp(a.energy - 4);
        }
        if (r.activity === 'rest') {
            apply(c, fight(c, 'rest'));
            a.energy = clamp(a.energy + 12);
            a.motivation = clamp(a.motivation + 3);
        }
        if (r.activity === 'explore') {
            a.energy = clamp(a.energy - 5);
            const angle = rng() * Math.PI * 2;
            const dx = Math.cos(angle) * .8, dy = Math.sin(angle) * .8;
            if (Math.abs(c.x + dx) <= 50 && Math.abs(c.y + dy) <= 50 && !blockedMove(c.x, c.y, c.x + dx, c.y + dy))
                Object.assign(c, command(c, { type: 'move', sequence: c.sequence + 1, dx, dy }));
        }
        if (r.activity === 'social') {
            const p = eligible.find(p => p.id === r.partner);
            if (p) {
                const d = Math.hypot(p.x - c.x, p.y - c.y);
                if (d > 1) {
                    if (!blockedMove(c.x, c.y, c.x + (p.x - c.x) / d * .8, c.y + (p.y - c.y) / d * .8))
                        Object.assign(c, command(c, { type: 'move', sequence: c.sequence + 1, dx: (p.x - c.x) / d * .8, dy: (p.y - c.y) / d * .8 }));
                    a.energy = clamp(a.energy - 2);
                }
                else {
                    const key = [c.id, p.id].sort().join('|');
                    if (!met.has(key) && converse(c, p))
                        met.add(key);
                }
            }
        }
        c.revision++;
    }
    return next;
}
