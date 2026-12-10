export function guildAction(state, player, action) {
    const s = structuredClone(state), c = structuredClone(player), g = s.guilds.find(x => Object.hasOwn(x.members, c.id));
    if (c.agent && !c.agent.online)
        throw Error('Offline');
    switch (action.type) {
        case 'found': {
            const name = action.name.trim();
            if (g || c.coins < 50 || c.level < 3 || !/^[\p{L}\p{N} _-]{3,32}$/u.test(name) || !/^[a-zA-Z0-9_-]{1,64}$/.test(action.id) || s.guilds.some(x => x.id === action.id || x.name.toLocaleLowerCase('tr') === name.toLocaleLowerCase('tr')))
                throw Error('Invalid foundation');
            c.coins -= 50;
            s.guilds.push({ id: action.id, name, leader: c.id, members: { [c.id]: 'leader' }, invites: [], treasury: 0, relations: {} });
            break;
        }
        case 'join': {
            const target = s.guilds.find(x => x.id === action.id);
            if (g || !target || !target.invites.includes(c.id) || Object.keys(target.members).length >= 20)
                throw Error('Invalid membership');
            target.members[c.id] = 'member';
            for (const x of s.guilds)
                x.invites = x.invites.filter(i => i !== c.id);
            break;
        }
        case 'invite':
            if (!g || g.members[c.id] === 'member' || !action.target || s.guilds.some(x => Object.hasOwn(x.members, action.target)) || g.invites.includes(action.target) || g.invites.length >= 40)
                throw Error('Invalid invitation');
            g.invites.push(action.target);
            break;
        case 'promote':
            if (!g || g.leader !== c.id || g.members[action.target] !== 'member')
                throw Error('Invalid promotion');
            g.members[action.target] = 'officer';
            break;
        case 'donate':
            if (!g || !Number.isSafeInteger(action.amount) || action.amount <= 0 || action.amount > c.coins || !Number.isSafeInteger(g.treasury + action.amount))
                throw Error('Invalid donation');
            c.coins -= action.amount;
            g.treasury += action.amount;
            break;
        case 'relation':
            if (!g || g.leader !== c.id || action.target === g.id || !s.guilds.some(x => x.id === action.target) || !action.stance || !['neutral', 'allied', 'rival'].includes(action.stance))
                throw Error('Invalid relation');
            g.relations[action.target] = action.stance;
            break;
        case 'leave': {
            if (!g)
                throw Error('Not member');
            delete g.members[c.id];
            const ids = Object.keys(g.members);
            if (!ids.length) {
                if (g.treasury)
                    throw Error('Treasury not empty');
                s.guilds = s.guilds.filter(x => x !== g);
                for (const x of s.guilds)
                    delete x.relations[g.id];
            }
            else if (g.leader === c.id) {
                g.leader = ids.find(id => g.members[id] === 'officer') ?? ids[0];
                g.members[g.leader] = 'leader';
                g.invites = [];
            }
            break;
        }
        default: throw Error('Invalid action');
    }
    c.revision++;
    return { state: s, player: c };
}
