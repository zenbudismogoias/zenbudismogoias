import test from 'node:test';
import assert from 'node:assert/strict';
import {recentTotp,validOtp} from '../src/lib/admin-security.ts';
import {heroGeometry,panHero,defaultHeroSlide} from '../src/lib/hero-photo.ts';
test('MFA rejects missing, expired, future and password-only claims',()=>{
 const now=100000;
 assert.equal(recentTotp([{method:'password',timestamp:now}],300,now),false);
 assert.equal(recentTotp([{method:'totp',timestamp:now-301}],300,now),false);
 assert.equal(recentTotp([{method:'mfa/totp',timestamp:now+31}],300,now),false);
 assert.equal(recentTotp([{method:'totp',timestamp:now-10}],300,now),true);
 assert.equal(recentTotp(['totp'],300,now),false);
 assert.equal(validOtp('012345'),true);assert.equal(validOtp('12345'),false);
});
test('rotated image covers all frame corners for every permitted pan and rotation',()=>{
 for(const angle of [-180,-135,-90,-45,0,20,45,90,135,180])for(const zoom of [1,1.1,3])for(const x of [0,50,100])for(const y of [0,50,100])for(const [w,h] of [[680,510],[1200,675],[287,510]]){
  const g=heroGeometry(w,h,{x,y,rotation:angle,zoom});
  const iw=g.widthPct*4/100,ih=g.heightPct*3/100,tx=g.shiftX*iw/100,ty=g.shiftY*ih/100;
  for(const fx of [-2,2])for(const fy of [-1.5,1.5]){
   assert.ok(Math.abs(fx*g.c+fy*g.s-tx)<=iw/2+1e-8);
   assert.ok(Math.abs(-fx*g.s+fy*g.c-ty)<=ih/2+1e-8);
  }
 }
});
test('drag left reveals right and clamps focal point',()=>{
 const settings={...defaultHeroSlide('bundled-test'),zoom:1.5};
 assert.ok(panHero(1200,675,settings,400,-20,0).x>50);
 assert.equal(panHero(1200,675,settings,400,-10000,0).x,100);
});
