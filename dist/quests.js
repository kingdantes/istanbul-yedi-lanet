export const quests = { rat: { name: 'Şehrin İlk Çığlığı', npc: 'Han bekçisi', event: 'kill:rat', count: 3, level: 1, xp: 25, coins: 8 }, shade: { name: 'Külün İzleri', npc: 'Sarnıç araştırmacısı', event: 'kill:shade', count: 2, level: 2, xp: 40, coins: 12, requires: 'rat' }, coat: { name: 'Saraçhanenin Emeği', npc: 'Saraç ustası', event: 'craft:hide_coat', count: 1, level: 1, xp: 20, coins: 6 } };
export function available(c, id) { const q = quests[id]; return !c.quests?.[id] && c.level >= q.level && (!('requires' in q) || c.quests?.[q.requires]?.status === 'claimed'); }
export function recordQuest(c, event) { for (const id of Object.keys(quests)) {
    const s = c.quests?.[id], q = quests[id];
    if (s?.status === 'active' && q.event === event)
        s.progress = Math.min(q.count, s.progress + 1);
} }
export function questAction(input, action, target, choice) { const c = structuredClone(input); if (c.vitals?.battle || c.agent && !c.agent.online || typeof target !== 'string' || !Object.hasOwn(quests, target))
    throw Error('Invalid quest'); const id = target, q = quests[id]; c.quests ??= {}; if (action === 'accept') {
    if (!available(c, id))
        throw Error('Unavailable quest');
    c.quests[id] = { progress: 0, status: 'active' };
    return c;
} const s = c.quests[id]; if (action !== 'claim' || s?.status !== 'active' || s.progress < q.count || !['share', 'keep'].includes(String(choice)))
    throw Error('Invalid claim'); s.status = 'claimed'; s.choice = choice; c.coins += choice === 'share' ? Math.floor(q.coins / 2) : q.coins; c.reputation = (c.reputation ?? 0) + (choice === 'share' ? 5 : 1); c.xp += q.xp; while (c.level < 20 && c.xp >= c.level * 100) {
    c.xp -= c.level * 100;
    c.level++;
} return c; }
export function agentQuest(c) { if (!c.agent?.online || c.vitals?.battle)
    return; for (const id of Object.keys(quests)) {
    const s = c.quests?.[id];
    if (s?.status === 'active' && s.progress >= quests[id].count)
        return questAction(c, 'claim', id, c.agent.traits.helpfulness >= 60 ? 'share' : 'keep');
} for (const id of Object.keys(quests)) {
    if (available(c, id))
        return questAction(c, 'accept', id);
} }
