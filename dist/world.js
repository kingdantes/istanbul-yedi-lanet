import { remember } from './psychology.js';
import { createCharacter, classes } from './core.js';
export function population(rng = Math.random) {
    const names = ['Turgut', 'Ayça', 'Akşems', 'Gölge', 'Demir', 'Suna', 'Bora', 'Selin', 'Alp', 'Derya'];
    const keys = Object.keys(classes);
    return Array.from({ length: 100 }, (_, i) => createCharacter(`ai-${i + 1}`, `${names[i % 10]} ${Math.floor(i / 10) + 1}`, keys[i % 7], 'agent', rng));
}
export function social(actor, target, event) {
    if (!actor.agent || actor.id === target.id)
        throw Error('Invalid relationship');
    const a = structuredClone(actor.agent), r = a.relationships[target.id] ?? { trust: 0, affinity: 0, rivalry: 0, grudge: 0 };
    const clamp = (v) => Math.max(-100, Math.min(100, v));
    const mood = (v) => Math.max(0, Math.min(100, v));
    if (event === 'help') {
        r.trust += 15;
        r.affinity += 10;
        a.emotions.gratitude = mood(a.emotions.gratitude + 15);
    }
    else if (event === 'betrayal') {
        r.trust -= 35;
        r.affinity -= 20;
        r.grudge += 10 + a.traits.vindictiveness / 4;
        a.emotions.anger = mood(a.emotions.anger + 25);
    }
    else if (event === 'defeat') {
        r.rivalry += 5 + a.traits.competitiveness / 5;
        a.emotions.envy = mood(a.emotions.envy + 5);
    }
    else if (event === 'apology') {
        r.grudge -= 5 + a.traits.empathy / 5;
        r.trust += 5;
    }
    else
        throw Error('Invalid event');
    for (const k of Object.keys(r))
        r[k] = clamp(r[k]);
    a.relationships[target.id] = r;
    a.memories = [...a.memories, `${event}:${target.id}`].slice(-200);
    const result = { ...actor, agent: a, revision: actor.revision + 1 };
    remember(result, target.id, event, event === 'betrayal' ? 90 : event === 'help' ? 65 : 40);
    return result;
}
export function transfer(from, to, item, count) {
    if (from.id === to.id || !Number.isSafeInteger(count) || count <= 0 || !Object.hasOwn(from.inventory, item) || from.inventory[item] - (Object.values(from.equipment ?? {}).includes(item) ? 1 : 0) < count)
        throw Error('Invalid transfer');
    const a = { ...from.inventory }, b = { ...to.inventory };
    const total = (Object.hasOwn(b, item) ? b[item] : 0) + count;
    if (!Number.isSafeInteger(total))
        throw Error('Overflow');
    a[item] = a[item] - count;
    if (!a[item])
        delete a[item];
    b[item] = total;
    return [{ ...from, inventory: a, revision: from.revision + 1 }, { ...to, inventory: b, revision: to.revision + 1 }];
}
