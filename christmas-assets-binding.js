/* P07.0 native game binding; executed before Collection06 builds its roster map. */
NexusChristmasAssets70.installRoster(BVB.roster,BALL_SPRITES,SKINS);
NexusChristmasAssets70.installCombat(BVB.World.prototype);
const ChristmasCombatArt70=(()=>{
 const A=NexusChristmasAssets70,oldDraw=drawBall,oldAbility=abilityPaint,oldProfile=combatProfile;
 combatProfile=function(id,v,bot=false,progress=true,scale=1){
  const cfg=BVB.roster.find(p=>p.id===id);
  const event=cfg?.rarity==='Eventowa';
  const p=oldProfile(id,event?1:v,bot,progress,scale);
  if(event)p.version=1;
  p.cx70Skin=!bot&&progress?A.skinByName(state.extras.equipped[id])?.name:null;
  return p;
 };
 drawBall=function(b){
  const entry=A.byId(b.kind);
  if(!entry||!b.event70||b.fusionAppearance04){oldDraw(b)}
  else{
   // Use actual new roster sprite in the same game canvas and simulation.
   const r=b.r,c=b.color,t=world.t;
   ctx.save();ctx.translate(b.x,b.y);
   ctx.fillStyle='#061025aa';ctx.beginPath();ctx.ellipse(2,r*.66,r*1.08,r*.46,0,0,Math.PI*2);ctx.fill();
   let im=spriteImages[b.kind+'1'];
   if(im?.complete&&im.naturalWidth){
    ctx.save();ctx.rotate((b.rot||0)*.20);ctx.globalAlpha=b.cx70Ghost>t?.66:1;ctx.drawImage(im,-r*1.4,-r*1.4,r*2.8,r*2.8);ctx.restore()
   }else{ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill()}
   if(b.shield>0&&b.shieldUntil>t){ctx.strokeStyle='#e3f6ff';ctx.lineWidth=2;for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(0,0,r+5,i*Math.PI/3+t*.3,i*Math.PI/3+t*.3+.8);ctx.stroke()}}
   ctx.restore();textAt(b.id===0?'A':'B',b.x,b.y-r-12,13,c);
  }
  if(b.cx70Skin&&!(world.v53Boss&&b===world.balls[1])&&!(b.camouflage5>world.t))A.skinOverlay(ctx,b.x,b.y,b.r,world.t,b.cx70Skin,state.settings.quality==='low');
 };
 abilityPaint=function(){oldAbility();A.paintEffects(ctx,world)};
 return true;
})();
