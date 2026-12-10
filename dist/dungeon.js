import { classes } from './core.js';
import { vitals, maxHp } from './combat.js';
import { bonuses } from './equipment.js';
export const bosses = [{ name: 'Paslı Bekçi', hp: 65, attack: 12, armor: 4 }, { name: 'Suyun Yankısı', hp: 90, attack: 15, armor: 6 }, { name: 'Medusa’nın Sureti', hp: 120, attack: 18, armor: 8 }];
export function dungeonAction(input, action) {
    const c = structuredClone(input), v = vitals(c);
    if (c.agent && !c.agent.online || v.battle)
        throw Error('Unavailable');
    const h = c.dungeonHistory ??= { attempts: 0, wins: 0, failures: 0, lessons: 0 };
    if (action === 'enter') {
        if (c.level < 3 || v.hp <= 0 || c.dungeon?.status === 'active')
            throw Error('Cannot enter');
        h.attempts++;
        c.dungeon = { room: 0, hp: bosses[0].hp, turn: 0, warning: false, status: 'active', checkpoint: 0 };
        return c;
    }
    const d = c.dungeon;
    if (!d || d.status !== 'active' || v.hp <= 0 || !['attack', 'guard', 'skill', 'retreat'].includes(String(action)))
        throw Error('Invalid dungeon action');
    if (action === 'retreat') {
        d.status = 'defeat';
        h.failures++;
        return c;
    }
    const b = bosses[d.room], s = classes[c.classId].stats, g = bonuses(c);
    const phase = d.hp <= b.hp / 2 ? 2 : 1;
    if (action === 'skill') {
        if (v.resource < 20)
            throw Error('Insufficient resource');
        v.resource -= 20;
        if (c.classId === 'priest')
            v.hp = Math.min(maxHp(c), v.hp + 15);
    }
    if (action === 'attack')
        v.resource = Math.min(100, v.resource + 5);
    if (action !== 'guard')
        d.hp -= Math.max(1, Math.floor((5 + Math.max(s[0], s[1], s[2]) * .5 + c.level * 2 + g.power) * (action === 'skill' ? 1.6 : 1) - b.armor));
    if (d.hp <= 0) {
        d.checkpoint = d.room + 1;
        if (d.room === bosses.length - 1) {
            d.status = 'complete';
            h.wins++;
            c.coins += 30;
            c.xp += 150;
            c.inventory.cistern_relic = (c.inventory.cistern_relic ?? 0) + 1;
            while (c.level < 20 && c.xp >= c.level * 100) {
                c.xp -= c.level * 100;
                c.level++;
                v.hp = maxHp(c);
            }
            return c;
        }
        d.room++;
        d.hp = bosses[d.room].hp;
        d.turn = 0;
        d.warning = false;
        return c;
    }
    const heavy = d.warning;
    const damage = Math.max(1, Math.floor((b.attack + (heavy ? 12 * phase : 0) - g.armor - s[3] * .12) * (action === 'guard' ? .25 : 1)));
    v.hp = Math.max(0, v.hp - damage);
    if (heavy && action !== 'guard')
        h.lessons = Math.min(100, h.lessons + 1);
    d.turn++;
    d.warning = !heavy && d.turn % (phase === 2 ? 2 : 3) === 0;
    if (v.hp === 0) {
        d.status = 'defeat';
        h.failures++;
        c.x = 0;
        c.y = 0;
    }
    return c;
}
export function dungeonStrategy(c) { const d = c.dungeon; if (d?.warning && (c.dungeonHistory?.lessons ?? 0) > 0)
    return 'guard'; return (c.vitals?.resource ?? 100) >= 20 ? 'skill' : 'attack'; }
