import { classes } from './core.js';
import { enemies, vitals, maxHp } from './combat.js';
import { bonuses } from './equipment.js';
import { recordQuest } from './quests.js';
export const createParty = (leader) => ({ leader: leader.id, members: [leader.id], invites: [] });
export function invite(p, actor, target) { if (actor !== p.leader || p.members.includes(target) || p.invites.includes(target) || p.members.length >= 4)
    throw Error('Invalid invitation'); return { ...p, invites: [...p.invites, target] }; }
export function join(p, actor) { if (!p.invites.includes(actor) || p.members.length >= 4)
    throw Error('Invalid join'); return { ...p, members: [...p.members, actor], invites: p.invites.filter(x => x !== actor) }; }
export function leave(p, actor) { if (!p.members.includes(actor))
    throw Error('Not member'); const members = p.members.filter(x => x !== actor); return members.length ? { leader: actor === p.leader ? members[0] : p.leader, members, invites: actor === p.leader ? [] : p.invites } : undefined; }
// Atomic, bounded cooperative encounter; no rewards on defeat.
export function expedition(p, input, enemy, rng = Math.random) {
    if (!Object.hasOwn(enemies, enemy) || p.members.length < 2 || p.members.length > 4 || new Set(p.members).size !== p.members.length || !p.members.includes(p.leader))
        throw Error('Invalid party');
    const players = p.members.map(id => { const c = input.find(x => x.id === id); if (!c)
        throw Error('Missing member'); return structuredClone(c); });
    const e = enemies[enemy], leader = players.find(c => c.id === p.leader);
    if (players.some(c => c.agent && !c.agent.online || c.zone !== leader.zone || Math.hypot(c.x - leader.x, c.y - leader.y) > 2 || vitals(c).battle || vitals(c).hp <= 0 || e.level > c.level + 1))
        throw Error('Unavailable member');
    let hp = e.hp * players.length, rounds = 0;
    while (hp > 0 && rounds < 30) {
        rounds++;
        const alive = players.filter(c => vitals(c).hp > 0);
        if (!alive.length)
            break;
        for (const c of alive) {
            const v = vitals(c), s = classes[c.classId].stats, g = bonuses(c);
            if (c.classId === 'priest' && v.resource >= 20) {
                const t = [...alive].sort((a, b) => vitals(a).hp / maxHp(a) - vitals(b).hp / maxHp(b))[0];
                if (vitals(t).hp < maxHp(t)) {
                    vitals(t).hp = Math.min(maxHp(t), vitals(t).hp + 15);
                    v.resource -= 20;
                }
            }
            hp -= Math.max(1, Math.floor(5 + Math.max(s[0], s[1], s[2]) * .5 + c.level * 2 + g.power - e.armor));
            if (hp <= 0)
                break;
        }
        if (hp <= 0)
            break;
        const target = alive.find(c => c.classId === 'guard') ?? alive[Math.floor(rng() * alive.length)];
        vitals(target).hp = Math.max(0, vitals(target).hp - Math.max(1, e.attack * players.length - bonuses(target).armor - (target.classId === 'guard' ? 5 : 0)));
    }
    const won = hp <= 0;
    for (const c of players) {
        if (won && vitals(c).hp > 0) {
            c.xp += e.xp;
            c.coins += Math.floor(e.coins / players.length);
            recordQuest(c, `kill:${enemy}`);
            while (c.level < 20 && c.xp >= c.level * 100) {
                c.xp -= c.level * 100;
                c.level++;
                vitals(c).hp = maxHp(c);
            }
        }
        if (vitals(c).hp === 0) {
            c.x = 0;
            c.y = 0;
        }
        c.revision++;
    }
    if (won && rng() < .35) {
        const alive = players.filter(c => vitals(c).hp > 0);
        const c = alive[Math.floor(rng() * alive.length)];
        c.inventory[e.loot] = (c.inventory[e.loot] ?? 0) + 1;
    }
    return { players, won, rounds };
}
