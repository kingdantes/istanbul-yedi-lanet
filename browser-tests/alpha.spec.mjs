import {test,expect} from '@playwright/test';
async function create(page,name){
 await page.goto('/');
 await page.locator('#name').fill(name);
 await expect(page.locator('#cls option')).toHaveCount(7);
 await page.locator('#create button').click();
 await expect(page.locator('#game')).toBeVisible();
 await expect(page.locator('#who')).toContainText(name);
}
test('character creation, reload and shared chat',async({browser})=>{
 const a=await browser.newContext(),b=await browser.newContext();
 const p=await a.newPage(),q=await b.newPage();
 await create(p,'Alfa Turgut'); await create(q,'Alfa Ayca');
 await p.reload(); await expect(p.locator('#who')).toContainText('Alfa Turgut');
 await p.locator('[data-tab="chat"]').click();
 await q.locator('[data-tab="chat"]').click();
 await p.locator('#chatInput').fill('Selam Istanbul');
 await p.locator('#chatSend').click();
 await expect(q.locator('#chatLog')).toContainText('Alfa Turgut: Selam Istanbul',{timeout:10000});
 await a.close();await b.close();
});
test('3D scene is the default and toggle works',async({page})=>{
 await create(page,'Alfa Grafik');
 await expect(page.locator('#map3d')).toBeVisible({timeout:20000});
 await expect(page.locator('#map')).toBeHidden();
 await page.locator('#toggle3d').click();
 await expect(page.locator('#map')).toBeVisible();
 await expect(page.locator('#map3d')).toBeHidden();
 await page.locator('#toggle3d').click();
 await expect(page.locator('#map3d')).toBeVisible();
});

for(const [name,width,height] of [['phone',844,390],['tablet',1280,800]]){
 test(name+' landscape touch controls',async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  try{
   await create(page,'Alfa '+name);
   await expect(page.locator('#joystick')).toBeVisible();
   await expect(page.locator('[data-m]').first()).toBeHidden();
   await expect(page.locator('#fullscreen')).toBeVisible();
   const joy=page.locator('#joystick');
   await joy.dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',clientX:0,clientY:0});
   await joy.dispatchEvent('pointercancel',{pointerId:1,pointerType:'touch'});
   await expect(page.locator('#stick')).toHaveCSS('transform','none');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }finally{await context.close()}
 });
}

test('opening navigation stays focused until story progress',async({page})=>{await create(page,'Alfa Panel');for(const id of ['craft','bag','character','quests']){await page.locator('[data-tab="'+id+'"]').click();await expect(page.locator('[data-panel="'+id+'"]')).toBeVisible();await expect(page.locator('[data-panel]:visible')).toHaveCount(1);await expect(page.locator('[data-tab="'+id+'"]')).toHaveAttribute('aria-pressed','true');}for(const id of ['dungeon','market','chat'])await expect(page.locator('[data-tab="'+id+'"]')).toBeHidden();});
