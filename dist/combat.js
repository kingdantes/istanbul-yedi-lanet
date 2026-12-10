import { recordQuest } from './quests.js';
import { bonuses } from './equipment.js';
import { classes } from './core.js';
export const enemies = { rat: { name: 'Sarnıç sıçanı', level: 1, hp: 24, attack: 5, armor: 2, xp: 15, coins: 3, loot: 'rat_hide' }, shade: { name: 'Kül gölgesi', level: 2, hp: 48, attack: 9, armor: 5, xp: 30, coins: 6, loot: 'ash_essence' }, watcher: { name: 'Paslı nöbetçi', level: 4, hp: 95, attack: 15, armor: 12, xp: 65, coins: 12, loot: 'rusted_blade' } };
export const maxHp = (c) => 60 + classes[c.classId].stats[3] * 3 + c.level * 10;
export const vitals = (c) => c.vitals ??= { hp: maxHp(c), resource: 100 };
export function fight(input, action, target, rng = Math.random) {
    const c = structuredClone(input), v = vitals(c);
    if (c.agent && !c.agent.online)
        throw Error('Offline');
    if (action === 'rest') {
        if (v.battle)
            throw Error('In battle');
        v.hp = Math.min(maxHp(c), v.hp + 20);
        v.resource = Math.min(100, v.resource + 20);
        return c;
    }
    if (action === 'engage') {
        if (v.battle || v.hp <= 0 || typeof target !== 'string' || !Object.hasOwn(enemies, target))
            throw Error('Invalid encounter');
        const id = target, e = enemies[id];
        if (e.level > c.level + 1)
            throw Error('Level gate');
        v.battle = { enemy: id, hp: e.hp, turn: 0 };
        return c;
    }
    const b = v.battle;
    if (!b || v.hp <= 0 || !['attack', 'skill', 'flee'].includes(String(action)))
        throw Error('Invalid combat action');
    if (action === 'flee') {
        delete v.battle;
        return c;
    }
    const e = enemies[b.enemy], s = classes[c.classId].stats;
    const magic = c.classId === 'mage' || c.classId === 'priest';
    const power = magic ? s[2] : c.classId === 'archer' || c.classId === 'assassin' ? s[1] : s[0];
    const gear = bonuses(c);
    let damage = 5 + gear.power + power * .5 + c.level * 2;
    if (action === 'skill') {
        if (v.resource < 20)
            throw Error('Insufficient resource');
        v.resource -= 20;
        damage *= 1.6;
        if (c.classId === 'priest')
            v.hp = Math.min(maxHp(c), v.hp + 15);
        if (c.classId === 'guard')
            damage *= .8;
    }
    else
        v.resource = Math.min(100, v.resource + 5);
    if (rng() < s[5] / 200)
        damage *= 1.5;
    b.hp -= Math.max(1, Math.floor(damage - e.armor));
    b.turn++;
    if (b.hp <= 0) {
        delete v.battle;
        recordQuest(c, `kill:${b.enemy}`);
        c.xp += e.xp;
        c.coins += e.coins;
        if (rng() < .35)
            c.inventory[e.loot] = (c.inventory[e.loot] ?? 0) + 1;
        while (c.level < 20 && c.xp >= c.level * 100) {
            c.xp -= c.level * 100;
            c.level++;
            v.hp = maxHp(c);
        }
        return c;
    }
    v.hp = Math.max(0, v.hp - Math.max(1, Math.floor(e.attack - gear.armor - s[3] * .12 - (action === 'skill' && c.classId === 'guard' ? 5 : 0))));
    if (v.hp === 0) {
        delete v.battle;
        c.x = 0;
        c.y = 0;
    }
    return c;
}
