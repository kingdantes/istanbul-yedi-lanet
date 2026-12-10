import { classes } from './core.js';
import { bonuses } from './equipment.js';
import { maxHp } from './combat.js';
import { social } from './world.js';
export const newArena = () => ({ ratings: {}, last: {}, history: [] });
export function duel(input, left, right, accepted, now, rng = Math.random) {
    if (left.id === right.id || !accepted.includes(left.id) || !accepted.includes(right.id) || !Number.isSafeInteger(now) || now < 0 || Math.abs(left.level - right.level) > 2 || [left, right].some(c => c.level < 3 || c.agent && !c.agent.online || c.vitals?.battle || c.vitals?.hp === 0))
        throw Error('Invalid duel');
    const key = JSON.stringify([left.id, right.id].sort());
    if (Object.hasOwn(input.last, key) && now - input.last[key] < 3600000)
        throw Error('Pair cooldown');
    const arena = structuredClone(input), players = [structuredClone(left), structuredClone(right)];
    const hp = players.map(maxHp), resource = [100, 100];
    for (let turn = 0; turn < 40 && hp.every(h => h > 0); turn++) {
        const damage = players.map((c, i) => { const s = classes[c.classId].stats, g = bonuses(c), other = players[1 - i], def = classes[other.classId].stats; const power = c.classId === 'mage' || c.classId === 'priest' ? s[2] : c.classId === 'archer' || c.classId === 'assassin' ? s[1] : s[0]; const skill = resource[i] >= 20 && turn % 3 === 0; resource[i] = skill ? resource[i] - 20 : Math.min(100, resource[i] + 5); if (skill && c.classId === 'priest')
            hp[i] = Math.min(maxHp(c), hp[i] + 10); return Math.max(1, Math.floor((5 + power * .5 + c.level * 2 + g.power) * (skill ? 1.35 : 1) * (rng() < s[5] / 200 ? 1.4 : 1) - def[3] * .15 - bonuses(other).armor)); });
        hp[0] = hp[0] - damage[1];
        hp[1] = hp[1] - damage[0];
    }
    const winner = hp[0] <= 0 && hp[1] > 0 ? left.id : hp[1] <= 0 && hp[0] > 0 ? right.id : null;
    const records = players.map(c => arena.ratings[c.id] ?? { rating: 1000, wins: 0, losses: 0, draws: 0 });
    const expected = 1 / (1 + 10 ** ((records[1].rating - records[0].rating) / 400));
    const delta = Math.round(24 * ((winner === null ? .5 : winner === left.id ? 1 : 0) - expected));
    players.forEach((c, i) => { const r = records[i]; r.rating += i === 0 ? delta : -delta; if (winner === null)
        r.draws++;
    else if (winner === c.id)
        r.wins++;
    else {
        r.losses++;
        if (c.agent)
            players[i] = social(c, players[1 - i], 'defeat');
    } arena.ratings[c.id] = r; });
    arena.last[key] = now;
    arena.history.push({ a: left.id, b: right.id, winner, at: now });
    arena.history = arena.history.slice(-1000);
    return { arena, players, winner };
}
