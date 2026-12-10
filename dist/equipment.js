import { recordQuest } from './quests.js';
export const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'cursed'];
export const items = Object.assign(Object.create(null), { rusted_blade: { slot: 'weapon', power: 3, armor: 0, level: 1, rarity: 'common' }, iron_blade: { slot: 'weapon', power: 8, armor: 0, level: 1, rarity: 'uncommon' }, hide_coat: { slot: 'armor', power: 0, armor: 4, level: 1, rarity: 'common' }, ash_charm: { slot: 'accessory', power: 4, armor: 1, level: 2, rarity: 'rare' } });
export const recipes = Object.assign(Object.create(null), { iron_blade: { materials: { rusted_blade: 2 }, cost: 8, profession: 'smithing' }, hide_coat: { materials: { rat_hide: 2, linen: 1 }, cost: 4, profession: 'smithing' }, ash_charm: { materials: { ash_essence: 2 }, cost: 6, profession: 'alchemy' } });
export function bonuses(c) { let power = 0, armor = 0; for (const id of Object.values(c.equipment ?? {})) {
    const i = items[id];
    if (i) {
        power += i.power;
        armor += i.armor;
    }
} return { power, armor }; }
export function equipmentAction(input, action, id) { const c = structuredClone(input); if (c.vitals?.battle || c.agent && !c.agent.online || typeof id !== 'string' || !Object.hasOwn(items, id))
    throw Error('Invalid equipment action'); const item = items[id]; if (c.level < item.level || item.classId && item.classId !== c.classId)
    throw Error('Restricted item'); if (action === 'craft') {
    const r = recipes[id];
    if (!r || c.coins < r.cost || Object.entries(r.materials).some(([k, n]) => (c.inventory[k] ?? 0) - (Object.values(c.equipment ?? {}).includes(k) ? 1 : 0) < n))
        throw Error('Missing materials');
    c.coins -= r.cost;
    for (const [k, n] of Object.entries(r.materials))
        c.inventory[k] -= n;
    c.inventory[id] = (c.inventory[id] ?? 0) + 1;
    recordQuest(c, `craft:${id}`);
    return c;
} if (action === 'equip') {
    if ((c.inventory[id] ?? 0) < 1)
        throw Error('Not owned');
    c.equipment ??= {};
    c.equipment[item.slot] = id;
    return c;
} throw Error('Invalid action'); }
export function improve(c) { for (const [id, i] of Object.entries(items)) {
    if (c.level < i.level)
        continue;
    const old = items[c.equipment?.[i.slot] ?? ''];
    if ((i.power + i.armor) <= (old ? old.power + old.armor : 0))
        continue;
    if ((c.inventory[id] ?? 0) > 0)
        return equipmentAction(c, 'equip', id);
    const r = recipes[id];
    if (r && c.coins >= r.cost && Object.entries(r.materials).every(([k, n]) => (c.inventory[k] ?? 0) - (Object.values(c.equipment ?? {}).includes(k) ? 1 : 0) >= n))
        return equipmentAction(c, 'craft', id);
} return undefined; }
