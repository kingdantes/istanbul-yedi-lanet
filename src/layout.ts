export const buildings = [
 {x:3,y:4,w:2.6,d:2.4,n:'Han'}, {x:-4,y:2,w:2.6,d:2.4,n:'Demirci'}, {x:4,y:-3,w:2.6,d:2.4,n:'Sarnıç'}, {x:-3,y:-4,w:2.6,d:2.4,n:'Kahvehane'},
 {x:7,y:4,w:3,d:3,n:'Konak'}, {x:-7,y:-4,w:3,d:3,n:'Konak'}, {x:7,y:-4,w:3,d:3,n:'Aktar'}, {x:-7,y:4,w:3,d:3,n:'Saraç'}, {x:0,y:7,w:2.6,d:2.4,n:'Şifahane'}
];
export function blocked(x:number,y:number){return buildings.some(b=>Math.abs(x-b.x)<b.w/2+.2&&Math.abs(y-b.y)<b.d/2+.2)}
export function blockedMove(x:number,y:number,nx:number,ny:number){if(blocked(x,y))return blocked(nx,ny);for(let i=1;i<=10;i++)if(blocked(x+(nx-x)*i/10,y+(ny-y)*i/10))return true;return false}

export const venues={coffee:{x:-3,y:-2.3},smith:{x:-4,y:.3},healing:{x:0,y:5.3},inn:{x:3,y:2.3}} as const;
