export const emptyMarket = () => ({ next: 1, listings: [], sales: {}, fees: 0 });
const valid = (n) => Number.isSafeInteger(n) && Number(n) > 0 && Number(n) <= 1000000;
export function marketAction(input, market, actorId, p) {
    const players = structuredClone(input), m = structuredClone(market), a = players.find(c => c.id === actorId);
    if (!a || a.vitals?.battle || a.agent && !a.agent.online)
        throw Error('Unavailable');
    if (p.action === 'list') {
        const { item, count, price } = p;
        if (typeof item !== 'string' || !/^[a-z0-9_]{1,64}$/.test(item) || !valid(count) || !valid(price) || !valid(count * price) || !Object.hasOwn(a.inventory, item) || a.inventory[item] - (Object.values(a.equipment ?? {}).includes(item) ? 1 : 0) < count || m.listings.filter(l => l.seller === a.id).length >= 20)
            throw Error('Invalid listing');
        a.inventory[item] -= count;
        m.listings.push({ id: String(m.next++), seller: a.id, item, count, price });
    }
    else {
        const i = m.listings.findIndex(l => l.id === p.id);
        const l = m.listings[i];
        if (!l)
            throw Error('Missing listing');
        if (p.action === 'cancel') {
            if (l.seller !== a.id)
                throw Error('Forbidden');
            a.inventory[l.item] = (a.inventory[l.item] ?? 0) + l.count;
        }
        else if (p.action === 'buy') {
            const seller = players.find(c => c.id === l.seller), total = l.price * l.count, fee = Math.floor(total * .05);
            if (!seller || seller.id === a.id || a.coins < total || !Number.isSafeInteger(seller.coins + total - fee))
                throw Error('Invalid purchase');
            a.coins -= total;
            seller.coins += total - fee;
            seller.revision++;
            a.inventory[l.item] = (a.inventory[l.item] ?? 0) + l.count;
            m.fees += fee;
            const s = m.sales[l.item] ??= { volume: 0, value: 0 };
            s.volume += l.count;
            s.value += total;
        }
        else
            throw Error('Invalid action');
        m.listings.splice(i, 1);
    }
    a.revision++;
    return { players, market: m };
}
export function referencePrice(m, item) { const s = m.sales[item]; return s?.volume ? Math.max(1, Math.round(s.value / s.volume)) : 4; }
export function agentMarket(input, market) { let players = input, m = market; for (const id of input.filter(c => c.agent?.online && !c.vitals?.battle && c.agent.traits.thrift >= 65).map(c => c.id)) {
    const a = players.find(c => c.id === id);
    const offer = m.listings.find(l => l.seller !== id && l.price <= referencePrice(m, l.item) && l.price * l.count <= a.coins - 10 && ['linen', 'rat_hide', 'ash_essence', 'rusted_blade'].includes(l.item) && (a.inventory[l.item] ?? 0) < 2);
    const surplus = Object.entries(a.inventory).find(([k, n]) => ['rat_hide', 'ash_essence', 'rusted_blade'].includes(k) && n >= 4);
    try {
        const result = offer ? marketAction(players, m, id, { action: 'buy', id: offer.id }) : surplus ? marketAction(players, m, id, { action: 'list', item: surplus[0], count: 1, price: referencePrice(m, surplus[0]) }) : null;
        if (result) {
            players = result.players;
            m = result.market;
        }
    }
    catch { /* rejected action leaves state unchanged */ }
} return { players, market: m }; }
