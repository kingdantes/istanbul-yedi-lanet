export const buildings = [
    { x: 3, y: 4, w: 2.6, d: 2.4, n: 'Han' }, { x: -4, y: 2, w: 2.6, d: 2.4, n: 'Demirci' }, { x: 4, y: -3, w: 2.6, d: 2.4, n: 'Sarnıç' }, { x: -3, y: -4, w: 2.6, d: 2.4, n: 'Kahvehane' },
    { x: 7, y: 4, w: 3, d: 3, n: 'Konak' }, { x: -7, y: -4, w: 3, d: 3, n: 'Konak' }, { x: 7, y: -4, w: 3, d: 3, n: 'Aktar' }, { x: -7, y: 4, w: 3, d: 3, n: 'Saraç' }
];
export function blocked(x, y) { return buildings.some(b => Math.abs(x - b.x) < b.w / 2 + .2 && Math.abs(y - b.y) < b.d / 2 + .2); }
export function blockedMove(x, y, nx, ny) { if (blocked(x, y))
    return blocked(nx, ny); for (let i = 1; i <= 10; i++)
    if (blocked(x + (nx - x) * i / 10, y + (ny - y) * i / 10))
        return true; return false; }
