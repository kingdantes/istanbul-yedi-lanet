export const buildings = [
 {x:3,y:4,w:2.6,d:2.4,n:'Han'}, {x:-4,y:2,w:2.6,d:2.4,n:'Demirci'}, {x:4,y:-3,w:2.6,d:2.4,n:'Sarnıç'}, {x:-3,y:-4,w:2.6,d:2.4,n:'Kahvehane'},
 {x:7,y:4,w:3,d:3,n:'Konak'}, {x:-7,y:-4,w:3,d:3,n:'Konak'}, {x:7,y:-4,w:3,d:3,n:'Aktar'}, {x:-7,y:4,w:3,d:3,n:'Saraç'}, {x:0,y:7,w:2.6,d:2.4,n:'Şifahane'}
];
export function blocked(x:number,y:number){return buildings.some(b=>Math.abs(x-b.x)<b.w/2+.2&&Math.abs(y-b.y)<b.d/2+.2)}
export function blockedMove(x:number,y:number,nx:number,ny:number){if(blocked(x,y))return blocked(nx,ny);for(let i=1;i<=10;i++)if(blocked(x+(nx-x)*i/10,y+(ny-y)*i/10))return true;return false}

export const venues={coffee:{x:-3,y:-2.3},smith:{x:-4,y:.3},healing:{x:0,y:5.3},inn:{x:3,y:2.3}} as const;

type Point={x:number,y:number};
// Bounded A* on a half-unit grid, with collision-checked edges.
export function nextStep(from:Point,to:Point):Point|undefined{
 const direct=(p:Point)=>{const d=Math.hypot(p.x-from.x,p.y-from.y);if(d<.001)return;const k=Math.min(.8,d)/d;const n={x:from.x+(p.x-from.x)*k,y:from.y+(p.y-from.y)*k};if(!blockedMove(from.x,from.y,n.x,n.y))return n};
 if(!blockedMove(from.x,from.y,to.x,to.y))return direct(to);
 const key=(x:number,y:number)=>x+','+y, sx=Math.round(from.x*2),sy=Math.round(from.y*2),gx=Math.round(to.x*2),gy=Math.round(to.y*2);
 type Node={x:number,y:number,g:number,f:number,first:Point};
 const open:Node[]=[],best=new Map<string,number>();
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const x=sx+dx,y=sy+dy,p={x:x/2,y:y/2};if(blocked(p.x,p.y)||blockedMove(from.x,from.y,p.x,p.y)||Math.hypot(p.x-from.x,p.y-from.y)<.001)continue;const g=Math.hypot(p.x-from.x,p.y-from.y)*2;open.push({x,y,g,f:g+Math.hypot(x-gx,y-gy),first:p});best.set(key(x,y),g)}
 for(let i=0;i<1500&&open.length;i++){open.sort((a,b)=>b.f-a.f);const n=open.pop()!;if(n.g>(best.get(key(n.x,n.y))??Infinity))continue;if(Math.hypot(n.x-gx,n.y-gy)<=1&&!blockedMove(n.x/2,n.y/2,to.x,to.y))return direct(n.first);
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]] as const){const x=n.x+dx,y=n.y+dy;if(Math.abs(x)>100||Math.abs(y)>100||blockedMove(n.x/2,n.y/2,x/2,y/2))continue;const g=n.g+Math.hypot(dx,dy),k=key(x,y);if(g>=(best.get(k)??Infinity))continue;best.set(k,g);open.push({x,y,g,f:g+Math.hypot(x-gx,y-gy),first:n.first})}}
 return undefined;
}
