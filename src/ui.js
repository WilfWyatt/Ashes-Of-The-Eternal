const $=id=>document.getElementById(id), canvas=$('map'),ctx=canvas.getContext('2d');

// The world's calendar. Days are how the simulation counts; years are how a player reads it.
function yearOf(day){return Math.floor((Math.max(1,day)-1)/365)+1}
function dayOfYear(day){return (Math.max(1,day)-1)%365+1}
function fmtDay(day){return `Year ${yearOf(day)}, day ${dayOfYear(day)}`}
// A sentence built from ` · ` separated parts leaves the dot stranded at the start of a line once
// the column is narrow enough to wrap it. The dot is glued to the part before it instead, so a
// break can only fall after the dot.
const DOT='\u00a0· ';

// Caravans. A barter deal is settled instantly, so the caravan that carried it is read back off
// the route graph rather than simulated: the route between the two settlements is the road the
// goods took, and that is what the map draws and the player can follow.
function routePathFor(aId,bId){
 const r=(world.routes||[]).find(r=>(r.a===aId&&r.b===bId)||(r.a===bId&&r.b===aId));
 if(!r)return null;
 const path=r.path||r.corridor;
 if(!path||!path.length)return null;
 return r.a===aId?path:path.slice().reverse();
}
function caravanRoutes(limit){
 const out=[],seen=new Set();
 for(const e of (world.tradeEvents||[]).slice(0,300)){
  if(out.length>=limit)break;
  const key=[e.a,e.b].sort().join('|');
  if(seen.has(key))continue;
  const path=routePathFor(e.a,e.b);
  if(!path)continue;
  seen.add(key);
  out.push({key,day:e.day,path,aName:e.aName,bName:e.bName,labelA:e.labelA,labelB:e.labelB,qtyA:e.qtyA,qtyB:e.qtyB,distance:e.distance});
 }
 return out;
}
// A followed caravan is looked up by its key alone: the ledger keeps more deals than the map has
// room to draw, so an older row must still resolve to the road it used.
function caravanByKey(key){
 if(!key)return null;
 const [a,b]=key.split('|');
 if(!a||!b)return null;
 const e=(world.tradeEvents||[]).find(e=>[e.a,e.b].sort().join('|')===key);
 const path=routePathFor(a,b);
 if(!e||!path)return null;
 return {key,day:e.day,path,aName:e.aName,bName:e.bName,labelA:e.labelA,labelB:e.labelB,qtyA:e.qtyA,qtyB:e.qtyB,distance:e.distance};
}
function followCaravan(key){
 world.followCaravan=key||null;draw();renderFollowBar();
}
function renderRealms(){
 const realms=world.realms||[],wars=world.wars||[];
 const contested=world.settlements.filter(s=>s.contestedBy&&s.contestedBy.length).length;
 $('realmSummary').textContent=[`${realms.length} crown${realms.length===1?'':'s'}`,`${wars.length} war${wars.length===1?'':'s'} in progress`,`${contested} settlement${contested===1?'':'s'} claimed by more than one crown`,`${world.warDeaths||0} residents have died in battle`].join(DOT);
 $('realms').innerHTML=realms.length?realms.map(r=>{
  const members=(r.members||[]).map(id=>world.settlements.find(s=>s.id===id)).filter(Boolean);
  const pop=members.reduce((a,s)=>a+s.people.filter(p=>p.alive).length,0);
  const cap=world.settlements.find(s=>s.id===r.capitalId);
  const war=wars.filter(x=>x.a===r.id||x.b===r.id).map(x=>{const other=realmById(x.a===r.id?x.b:x.a);return other?other.name:'a fallen crown'}).join(', ');
  return `<div class="settlement">
   <div class="settlementhead"><div><strong>${r.name}</strong><div class="small">${members.length} settlements · ${pop} residents · capital: ${cap?cap.name:'none, its seat was taken'}</div></div><span class="pill ${war?'warn':''}">${war?'At war with '+war:'At peace'}</span></div>
   <div class="jobgrid"><div class="job"><span>⚔️</span><strong>${r.muster||0}</strong> Muster</div><div class="job"><span>🏳️</span><strong>${r.warsWon||0}</strong> Wars won</div><div class="job"><span>🔥</span><strong>${r.battles||0}</strong> Battles fought</div><div class="job"><span>🕊️</span><strong>${Math.round(r.warWeariness||0)}</strong> War weariness</div></div>
   <div class="small">${(r.history||[]).slice(0,4).join('<br>')||'No war has touched this crown yet.'}</div>
  </div>`
 }).join(''):'<p class="small">Fewer than two communities survived to raise crowns against each other.</p>';
}
function renderFollowBar(){
 const bar=$('followBar');if(!bar)return;
 const c=world&&world.followCaravan?caravanByKey(world.followCaravan):null;
 if(!c){if(world)world.followCaravan=null;bar.innerHTML='<span>Tap a settlement marker to inspect it, or a caravan on a road to follow its route.</span>';return}
 bar.innerHTML=`<span>Following the caravan from <b>${c.aName}</b> to <b>${c.bName}</b> — day ${c.day}, ${c.qtyA} ${c.labelA} carried out and ${c.qtyB} ${c.labelB} back along ${c.distance} tiles.</span><button class="secondary" id="clearFollow">Clear</button>`;
 $('clearFollow').addEventListener('click',()=>followCaravan(null));
}

function terrainColor(t){if(t.river)return C.river;return C[t.terrain]||C.grass}
// ── The map: what it draws, and the key that explains it ─────────────────────────────────────
// The map is a view of the world and never a source of it: layers and zoom change what is painted
// and nothing else. Territory is read from the crowns' own member lists, so the ground a crown is
// shown holding is the ground its towns actually answer from.
const MAP_SCALE=10;
const MAP_LAYERS={terrain:true,crowns:true,resources:false,pressure:false};
const mapView={zoom:1,panX:0,panY:0};
let mapTerritoryCache={signature:null,owners:null},mapLegendSignature='';
function mapSignature(w){
 if(!w)return '';
 return (w.realms||[]).map(r=>r.id+r.colour).join('|')+'#'+w.settlements.map(s=>s.id+s.realmId+s.x+','+s.y+(s.abandoned?'A':'')).join('|');
}
// Whose ground is this: each living town claims the five-tile neighbourhood the simulation already
// uses for its resources, and where two crowns overlap the nearer town's crown holds the tile.
// Water belongs to nobody, and land no town reaches is unclaimed rather than painted by distance.
function territoryOwners(w){
 const signature=mapSignature(w);
 if(mapTerritoryCache.signature===signature)return mapTerritoryCache.owners;
 const owners=new Int8Array(w.tiles.length).fill(-1),reach=new Float32Array(w.tiles.length).fill(Infinity);
 const crowns=new Map((w.realms||[]).map((r,i)=>[r.id,i]));
 for(const s of w.settlements){
  const crown=crowns.get(s.realmId);
  if(crown===undefined||s.abandoned||!s.people.some(p=>p.alive))continue;
  for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
   const d=Math.hypot(dx,dy);if(d>5)continue;
   const x=s.x+dx,y=s.y+dy;if(x<0||y<0||x>=w.W||y>=w.H)continue;
   const i=y*w.W+x,t=w.tiles[i];
   if(t.terrain==='deep'||t.terrain==='shallow')continue;
   if(d<reach[i]-1e-9){reach[i]=d;owners[i]=crown}
  }
 }
 mapTerritoryCache={signature,owners};
 return owners;
}
// A contested town stores the rival crown's id, not the crown itself, so the ring has to resolve it.
// Reading `.colour` off the id drew nothing at all until this was fixed.
function contestedRealm(s){
 const first=(s&&s.contestedBy||[])[0];
 if(!first||!world)return null;
 const id=typeof first==='string'?first:first.id;
 return (world.realms||[]).find(r=>r.id===id)||null;
}
function clampMapView(){
 if(!world)return;
 const baseW=world.W*MAP_SCALE,baseH=world.H*MAP_SCALE;
 mapView.zoom=clamp(mapView.zoom,1,3);
 mapView.panX=clamp(mapView.panX,0,Math.max(0,baseW-baseW/mapView.zoom));
 mapView.panY=clamp(mapView.panY,0,Math.max(0,baseH-baseH/mapView.zoom));
}
function setMapLayer(layer,on){
 if(!Object.prototype.hasOwnProperty.call(MAP_LAYERS,layer))return;
 MAP_LAYERS[layer]=on===undefined?!MAP_LAYERS[layer]:!!on;
 const button=$('layer-'+layer);
 if(button){button.classList.toggle('active',MAP_LAYERS[layer]);button.classList.toggle('secondary',!MAP_LAYERS[layer]);button.setAttribute('aria-pressed',MAP_LAYERS[layer]?'true':'false')}
 draw();
}
function zoomMap(next){
 mapView.zoom=clamp(next,1,3);
 clampMapView();
 const reset=$('zoomReset');if(reset)reset.textContent=`${mapView.zoom}×`;
 draw();
}
function resetMapView(){mapView.zoom=1;mapView.panX=0;mapView.panY=0;const reset=$('zoomReset');if(reset)reset.textContent='1×';draw()}
// The key is written from the same state the map draws, so a colour cannot drift from its meaning.
function renderMapLegend(){
 const el=$('legend');if(!el||!world)return;
 const signature=mapSignature(world)+'#'+(world.realms||[]).map(r=>r.members.length).join(',');
 if(signature===mapLegendSignature&&el.innerHTML)return;
 mapLegendSignature=signature;
 const sw=(style,label)=>`<span><i class="swatch" style="${style}"></i>${label}</span>`;
 const title=label=>`<span style="font-size:.66rem;letter-spacing:.09em;text-transform:uppercase;color:#9aa58c;font-weight:800;margin-left:4px">${label}</span>`;
 const parts=[title('Terrain'),
  sw('background:#244f69','Deep water'),sw('background:#477e91','Shallow water'),sw('background:#b8a477','Coast'),
  sw('background:#78965b','Grassland'),sw('background:#a1a95e','Fertile'),sw('background:#9aa86a','Steppe'),
  sw('background:#b9b9a8','Tundra'),sw('background:#5a6f5a','Swamp'),sw('background:#426847','Forest ▲'),
  sw('background:#7e806e','Hills'),sw('background:#d1d0c3','Mountains ▲'),sw('background:#d7e1dc','Peak'),sw('background:#58c6d6','River'),
  title('Settlements'),
  sw('background:#111411;border:1px solid #7c826f;width:8px;height:8px','Village'),sw('background:#111411;border:1px solid #7c826f;width:14px;height:14px','Town and city'),
  sw('background:none;border:2px solid #6fa6c2','Crown capital'),sw('background:none;border:2px dashed #9b9b8f','Abandoned'),sw('background:#f3d17b','Selected'),
  title('Roads and trade'),
  sw('background:#8c7f66;width:16px;height:3px','Dirt road'),sw('background:#e6d2a6;width:16px;height:3px','Paved road'),sw('background:#d9b86c99;width:16px;height:3px','Caravan route'),sw('background:#f3d17b;width:16px;height:3px','Followed route'),
  title('Resources'),
  sw('background:#e08a3c','Ore seam'),sw('background:#cfcfc4;width:8px;height:8px','Stone'),
  title('Crowns')];
 const realms=world.realms||[];
 if(realms.length)for(const r of realms)parts.push(sw(`background:${r.colour}`,`${r.name} · ${r.members.length} town${r.members.length===1?'':'s'}`));
 else parts.push('<span>No crown holds ground yet</span>');
   parts.push(title('State'),sw('background:none;border:3px solid #e3b155;border-radius:50%','Food shortage'),sw('background:none;border:2px dashed #e2683f;border-radius:50%','Harvest shortfall'),sw('background:none;border:2px dotted #b48ce0;border-radius:50%','Fever'),sw('background:none;border:2px dashed #d88773;border-radius:50%','Contested, in the rival crown colour'));
 el.innerHTML=parts.join('');
}
// Text on the map gets a dark halo rather than a plate behind it: terrain colours are too varied
// for a bare label to read, and a filled plate hid whatever marker it landed on.
function mapText(text,x,y,colour){
 ctx.lineWidth=2.5;ctx.strokeStyle='#0d120d';ctx.strokeText(text,x,y+1);
 ctx.fillStyle=colour;ctx.fillText(text,x,y+1);
}
function draw(){
 const w=world,scale=MAP_SCALE;canvas.width=w.W*scale;canvas.height=w.H*scale;clampMapView();
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#101510';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(mapView.zoom,0,0,mapView.zoom,-mapView.panX*mapView.zoom,-mapView.panY*mapView.zoom);
 for(const t of w.tiles){
  const x=t.x*scale,y=t.y*scale;
  if(!MAP_LAYERS.terrain){ctx.fillStyle=['deep','shallow'].includes(t.terrain)?'#141c22':'#2b3229';ctx.fillRect(x,y,scale,scale);continue}
  ctx.fillStyle=terrainColor(t);ctx.fillRect(x,y,scale,scale);if(['mountain','peak'].includes(t.terrain)){ctx.fillStyle='#ffffff35';ctx.beginPath();ctx.moveTo(x+2,y+8);ctx.lineTo(x+5,y+2);ctx.lineTo(x+8,y+8);ctx.fill()}else if(t.forest){ctx.fillStyle='#152d20';ctx.beginPath();ctx.moveTo(x+2,y+8);ctx.lineTo(x+5,y+2);ctx.lineTo(x+8,y+8);ctx.fill()}
 }
 // Crowns: ground held by member towns, not by distance to a capital. Tinted in the crown's own
 // colour, with a border only where two crowns meet, so one realm's edge is not painted as a wall.
 if(MAP_LAYERS.crowns){
  const owners=territoryOwners(w),realms=w.realms||[];
  for(const t of w.tiles){
   const crown=owners[t.y*w.W+t.x];if(crown<0)continue;
   const realm=realms[crown];if(!realm)continue;
   ctx.fillStyle=realm.colour+'73';ctx.fillRect(t.x*scale,t.y*scale,scale,scale);
  }
  const landAt=(x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&!['deep','shallow'].includes(w.tiles[y*w.W+x].terrain);
  for(const t of w.tiles){
   const here=owners[t.y*w.W+t.x];if(here<0)continue;
   const realm=realms[here];if(!realm)continue;
   const right=t.x+1<w.W?owners[t.y*w.W+t.x+1]:-1,down=t.y+1<w.H?owners[(t.y+1)*w.W+t.x]:-1;
   const x=t.x*scale,y=t.y*scale;
   // Two crowns meeting get the crown colour over a dark under-line; land held by nobody gets a
   // single dark line, so a realm's edge against the wilds is visible without reading as a border.
   if(right>=0&&right!==here){ctx.fillStyle='#0d120dcc';ctx.fillRect(x+scale-3,y,3,scale);ctx.fillStyle=realm.colour+'e6';ctx.fillRect(x+scale-2,y,2,scale)}
   else if(right<0&&landAt(t.x+1,t.y)){ctx.fillStyle='#0d120dcc';ctx.fillRect(x+scale-2,y,2,scale)}
   if(down>=0&&down!==here){ctx.fillStyle='#0d120dcc';ctx.fillRect(x,y+scale-3,scale,3);ctx.fillStyle=realm.colour+'e6';ctx.fillRect(x,y+scale-2,scale,2)}
   else if(down<0&&landAt(t.x,t.y+1)){ctx.fillStyle='#0d120dcc';ctx.fillRect(x,y+scale-2,scale,2)}
  }
  for(const realm of realms){
   const seat=w.settlements.find(s=>s.id===realm.capitalId);if(!seat)continue;
   const x=seat.x*scale+scale/2,y=seat.y*scale+scale/2;
   ctx.strokeStyle=realm.colour;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.stroke();
   const crownSize=Math.round(11/mapView.zoom),label=realm.name.replace(/^The /,'');
   ctx.font=`bold ${crownSize}px system-ui,sans-serif`;
   // Beside the ring, not above or centred on it: either of those put the plate across its own
   // capital's marker, and the crown is named after that town anyway.
   mapText(label,x+13/mapView.zoom,y+crownSize*.35,'#f2ecdc');
  }
 }
 // Roads: surfaced ground is laid by a paved route, so the map can tell a dirt track from the stone
 // road a century of quarrying paid for.
 const pavedTiles=new Set();
 for(const r of (w.routes||[]))if(r.paved)for(const i of r.path)pavedTiles.add(i);
 // A road is drawn as a band through the tile and out to each neighbouring road tile, so a road
 // reads as a line rather than a row of specks.
 const roadAt=(x,y)=>x>=0&&y>=0&&x<w.W&&y<w.H&&w.tiles[y*w.W+x].road;
 for(const t of w.tiles){
  if(!t.road)continue;
  const x=t.x*scale,y=t.y*scale;
  ctx.fillStyle=pavedTiles.has(t.y*w.W+t.x)?'#e6d2a6':'#8c7f66';
  ctx.fillRect(x+3.5,y+3.5,3,3);
  if(roadAt(t.x+1,t.y))ctx.fillRect(x+scale/2,y+3.5,scale/2,3);
  if(roadAt(t.x-1,t.y))ctx.fillRect(x,y+3.5,scale/2,3);
  if(roadAt(t.x,t.y+1))ctx.fillRect(x+3.5,y+scale/2,3,scale/2);
  if(roadAt(t.x,t.y-1))ctx.fillRect(x+3.5,y,3,scale/2);
 }
 // Resources: the ground itself already shows fertile soil by its colour, so this marks only what
 // no terrain colour tells you — the ore seam and the quarryable stone. Fertile pips were drawn
 // once and put a mark on fifteen per cent of the map; the terrain colour does that job better.
 if(MAP_LAYERS.resources){
  for(const t of w.tiles){
   const res=t.resources||[],x=t.x*scale,y=t.y*scale;
   const ore=res.some(r=>r.includes('ore')),stone=res.includes('stone');
   if(!ore&&!stone)continue;
   // Ore is the scarce one and gets a rimmed pip; stone is guaranteed at every site now, so it is
   // only a small grey speck rather than a second set of markers competing with the towns.
   if(ore){ctx.fillStyle='#0d120d';ctx.fillRect(x+scale-5,y+scale-5,5,5);ctx.fillStyle='#e08a3c';ctx.fillRect(x+scale-4,y+scale-4,3,3)}
   else{ctx.fillStyle='#cfcfc4';ctx.fillRect(x+scale-3,y+scale-3,2,2)}
  }
 }
 // Recent caravan routes are drawn faintly so there is something to click; the followed one is
 // drawn alone and in gold, so a single road stays legible across a busy map.
 const followed=w.followCaravan?caravanByKey(w.followCaravan):null;
 for(const c of (followed?[followed]:caravanRoutes(24))){
  const on=!!followed;
  ctx.strokeStyle=on?'#f3d17b':'#d9b86c44';ctx.lineWidth=on?2:1;ctx.beginPath();
  c.path.forEach((i,k)=>{const t=w.tiles[i],px=t.x*scale+scale/2,py=t.y*scale+scale/2;k?ctx.lineTo(px,py):ctx.moveTo(px,py)});
  ctx.stroke();
  const m=w.tiles[c.path[Math.floor(c.path.length/2)]];
  ctx.fillStyle=on?'#f3d17b':'#d9b86c';ctx.fillRect(m.x*scale+3,m.y*scale+3,4,4);
  if(on){ctx.font='11px system-ui,sans-serif';ctx.fillStyle='#f3d17b';ctx.fillText(`${c.aName} to ${c.bName}`,Math.min(canvas.width-140,m.x*scale+8),Math.max(12,m.y*scale-6))}
 }
 for(const s of w.settlements){
  const x=s.x*scale+scale/2,y=s.y*scale+scale/2,living=!s.abandoned&&s.people.some(p=>p.alive);
  const radius=5+(s.kind==='town'?1:s.kind==='city'?2:0);
  if(s.id===w.selectedId){ctx.strokeStyle='#f3d17b';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,radius+3.5,0,Math.PI*2);ctx.stroke()}
  if(!living){
   // A town nobody lives in is drawn open, not solid: an abandoned site used to look inhabited.
   ctx.strokeStyle='#9b9b8f';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();
   ctx.beginPath();ctx.moveTo(x-3,y-3);ctx.lineTo(x+3,y+3);ctx.moveTo(x+3,y-3);ctx.lineTo(x-3,y+3);ctx.stroke();
  }else{
   ctx.fillStyle='#111411';ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle=s.id===w.selectedId?'#f3d17b':'#7c826f';ctx.lineWidth=s.id===w.selectedId?2:1;ctx.stroke();
   ctx.fillStyle=s.id===w.selectedId?'#f3d17b':'#292e29';ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();
  }
  // Pressure is drawn as rings around the town rather than pips beside it: a 3px dot disappeared at
  // 1× on a busy map, and a ring cannot be mistaken for a tile mark. The radii are spaced so none of
  // them touches the gold selection ring at +3.5, and the dash says the same thing as the colour, so
  // a shortage ring on a selected town still reads as two rings. Short rations is the stronger mark —
  // solid and 3px, a town running its store out — and a harvest shortfall the quieter one, dashed and
  // 2px, because it marks a projected year rather than a hungry town.
  if(MAP_LAYERS.pressure&&living){
   const ring=(gap,colour,width,dash)=>{ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.arc(x,y,radius+gap,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])};
   if((s.rationDays||0)>0)ring(9,'#e3b155',3,[]);
   else if((s.famineDays||0)>0)ring(9,'#e2683f',2,[4,3]);
   if((s.epidemicDays||0)>0)ring(12,'#b48ce0',2,[2,2]);
   const rival=contestedRealm(s);
   if(rival)ring(15,rival.colour,2,[6,4]);
  }
 }
 // Names: towns and cities at any zoom, hamlets once the map is magnified enough to hold them. A
 // capital keeps only its crown's name, since the crown is named after it and two labels collided.
 const labelSize=Math.round(10/mapView.zoom);
 ctx.font=`${labelSize}px system-ui,sans-serif`;
 const capitals=new Set((w.realms||[]).map(r=>r.capitalId));
 for(const s of w.settlements){
  if(capitals.has(s.id))continue;
  if(s.kind==='hamlet'&&mapView.zoom<2)continue;
  if((s.abandoned||!s.people.some(p=>p.alive))&&mapView.zoom<2)continue;
  mapText(s.name,s.x*scale+scale/2+7/mapView.zoom,s.y*scale+scale/2-6/mapView.zoom,s.id===w.selectedId?'#f3d17b':'#d8ddcd');
 }
 ctx.setTransform(1,0,0,1,0,0);
 renderMapLegend();
 const selected=w.settlements.find(s=>s.id===w.selectedId);
 $('seedLabel').textContent=`Seed ${w.seedText} · ${fmtDay(w.day)} · ${selected?'Selected: '+selected.name:'No settlement selected'} · ${mapView.zoom}×`;
}
function stats(){
 const ss=world.settlements,alive=ss.flatMap(s=>s.people.filter(p=>p.alive)),people=alive.length,male=alive.filter(p=>p.gender==='man').length,female=alive.filter(p=>p.gender==='woman').length,children=alive.filter(p=>p.age<raceProfile(p.race).workStart).length,elderly=alive.filter(p=>p.age>raceProfile(p.race).workEnd).length,food=ss.reduce((a,s)=>a+s.food,0),produce=ss.reduce((a,s)=>a+(s.produce||0),0),wood=ss.reduce((a,s)=>a+s.wood,0),short=ss.filter(s=>(s.rationDays||0)>0).length,deaths=ss.reduce((a,s)=>a+s.starvationDeaths+s.naturalDeaths,0),births=ss.reduce((a,s)=>a+s.births,0),spoiled=ss.reduce((a,s)=>a+s.foodSpoiled,0),overflowWaste=ss.reduce((a,s)=>a+s.foodWasted,0),manufactured=ss.reduce((a,s)=>a+(s.planks||0)+(s.charcoal||0)+(s.cutStone||0)+(s.metalBars||0)+(s.tools||0)+(s.furniture||0),0),shipments=ss.reduce((a,s)=>a+(s.tradeInBy?.food||0),0),allTraded=ss.reduce((a,s)=>a+s.tradeIn,0),cities=ss.filter(s=>s.kind==='city').length,towns=ss.filter(s=>s.kind==='town').length,famines=world.famines||0,famineDeaths=world.famineDeaths||0,granaries=ss.reduce((a,s)=>a+(s.businesses||[]).filter(b=>b.kind==='granary').length,0),grainMedian=(()=>{const v=ss.filter(s=>s.people.some(p=>p.alive)).map(s=>(s.market&&s.market.food)||1).sort((a,b)=>a-b);return v.length?v[Math.floor(v.length/2)]:1})();
 $('stats').innerHTML=[['Day '+dayOfYear(world.day)+' of 365','Year '+yearOf(world.day)],['Living population',people],['Male population',male],['Female population',female],['Children under 16',children],['Elderly 68+',elderly],['Active communities',ss.filter(s=>s.people.some(p=>p.alive)).length],['Towns / cities',`${towns} / ${cities}`],['Food stores',Math.floor(food+produce)],['Roots, meat and fish',Math.floor(produce)],['Granaries raising capacity',granaries],['Harvest shortfalls / deaths',`${famines} / ${famineDeaths}`],['Grain index (median town)',grainMedian.toFixed(2)],['Timber stores',Math.floor(wood)],['Settlements on short rations',short],['Total deaths',deaths],['Births',births],['Food spoiled',Math.floor(spoiled)],['Overflow waste',Math.floor(overflowWaste)],['Farmers reassigned',ss.reduce((a,s)=>a+(s.farmersReassigned||0),0)],['Manufactured goods stored',Math.floor(manufactured)],['Food traded in',Math.floor(shipments)],['All resources received',Math.floor(allTraded)],['Paved road pairs',`${(world.routes||[]).filter(r=>r.paved).length} / ${(world.routes||[]).length} (${world.tiles.filter(t=>t.road).length} tiles)`],['Bandit raids',world.banditRaids||0],['Wars / battles',`${(world.wars||[]).length} / ${(world.realms||[]).reduce((a,r)=>a+(r.battles||0),0)}`],['Deaths in battle',world.warDeaths||0],['Fever outbreaks / deaths',`${world.plagues||0} / ${world.plagueDeaths||0}`],['Deaths to wildlife',world.wildlifeDeaths||0],['World seed',world.seed.toString(16).toUpperCase()]].map(([a,b])=>`<div class="stat"><strong>${b}</strong><span>${a}</span></div>`).join('');
 $('worldProfile').textContent=`${world.W} × ${world.H} map · ${world.settlements.length} generated settlements · ${world.settlements.reduce((a,s)=>a+s.population,0)} starting residents`;
 $('dayStatus').textContent=`${fmtDay(world.day)}. ${short===0?'No settlement is on short rations.':short+' settlement(s) are on short rations.'} ${world.lastTradeShipments?`Last monthly market: ${world.lastTradeShipments} shipments moved ${Math.floor(world.lastTradeUnits||0)} resource units.`:''}`;
}
function renderSettlements(){
 const resource=(label,value,cap)=>{const pct=cap>0?clamp(value/cap*100,0,100):0;return `<div class="resrow"><div class="resrowtop"><span>${label}</span><span>${Number(value).toFixed(1).replace(/\.0$/,"")} / ${Number(cap).toFixed(1).replace(/\.0$/,"")}</span></div><div class="bar"><span class="${pct<15?'low':''}" style="width:${pct}%"></span></div></div>`};
 $('settlements').innerHTML=world.settlements.map(s=>{
  const alive=s.people.filter(p=>p.alive),pop=alive.length,men=alive.filter(p=>p.gender==='man').length,women=alive.filter(p=>p.gender==='woman').length,children=alive.filter(p=>p.age<raceProfile(p.race).workStart).length,elderly=alive.filter(p=>p.age>=68).length,need=Math.max(1,pop*2),cover=grainCover(s,pop),bar=clamp(cover/30*100,0,100),abandoned=s.abandoned||pop===0;
  const workshopTypes={logging:{icon:'🪵',label:'Timber yards'},mine:{icon:'⛏️',label:'Mines'},stonework:{icon:'🪨',label:'Stoneworks'},craft:{icon:'🔨',label:'Workshops'},smelter:{icon:'🔥',label:'Smelters'},blacksmith:{icon:'⚒️',label:'Blacksmiths'},furniture:{icon:'🪑',label:'Furniture workshops'}};
  const workshopCounts={};for(const b of (s.businesses||[])){if(workshopTypes[b.kind])workshopCounts[b.kind]=(workshopCounts[b.kind]||0)+1;}
  const workshopEntries=Object.entries(workshopCounts).map(([kind,count])=>`<div class="job"><span>${workshopTypes[kind].icon}</span><strong>${abandoned?0:count}</strong> ${workshopTypes[kind].label}</div>`).join('');
  const workshopSection=workshopEntries?`<div class="settlementsection"><div class="sectionlabel">Workshops & infrastructure</div><div class="jobgrid">${workshopEntries}</div></div>`:'';
  return `<div class="settlement ${abandoned?'settlement-abandoned':''}" data-id="${s.id}">
   <div class="settlementhead"><div><strong>${s.name}</strong><div class="small">${s.kind} · ${s.culture} · Predominantly ${s.dominantRace} · ${s.specialisation||'mixed'} economy</div></div><span class="pill ${abandoned?'dead':(s.famineDays||0)>0||cover<7?'warn':''}">${abandoned?'Abandoned':(s.famineDays||0)>0?`Harvest shortfall, ${s.famineDays} days`:cover.toFixed(1)+' days food'}</span></div>
   <div class="bar"><span class="${!abandoned&&cover<7?'low':''}" style="width:${abandoned?0:bar}%"></span></div>
   <div class="settlementsection"><div class="sectionlabel">Population</div><div class="popgrid"><div class="popcell"><strong>${pop}</strong><span>Residents</span></div><div class="popcell"><strong>${men}</strong><span>Men</span></div><div class="popcell"><strong>${women}</strong><span>Women</span></div><div class="popcell"><strong>${children}</strong><span>Pre-working age</span></div><div class="popcell"><strong>${elderly}</strong><span>Past work age</span></div><div class="popcell"><strong>${s.housingCapacity||0}</strong><span>Housing cap.</span></div></div></div>
   <div class="settlementsection"><div class="sectionlabel">Workforce</div><div class="jobgrid"><div class="job"><span>🌾</span><strong>${(s.abandoned||pop===0)?0:s.farmers}</strong> Farmers</div><div class="job"><span>🪵</span><strong>${(s.abandoned||pop===0)?0:s.loggers}</strong> Loggers</div><div class="job"><span>⛏️</span><strong>${(s.abandoned||pop===0)?0:s.miners}</strong> Miners</div><div class="job"><span>🔨</span><strong>${(s.abandoned||pop===0)?0:s.craftspeople}</strong> Craftspeople</div><div class="job"><span>🧺</span><strong>${(s.abandoned||pop===0)?0:s.traders}</strong> Traders</div><div class="job"><span>🛡️</span><strong>${(s.abandoned||pop===0)?0:(s.guards||0)}</strong> Guards</div></div></div>
   ${workshopSection}<div class="settlementsection"><div class="sectionlabel">Production · last simulated day</div><div class="small">Output requires assigned workers, actual inputs and the relevant facility. New facilities must be built with stored materials; depleted deposits can stop production.</div><div class="resgrid">${resource("Food",s.lastProduction?.food||0,Math.max(1,pop*3))}${resource("Timber",s.lastProduction?.timber||0,Math.max(1,(s.loggers||0)*.28))}${resource("Stone",s.lastProduction?.stone||0,Math.max(1,(s.miners||0)*.025))}${resource("Ore",s.lastProduction?.ore||0,Math.max(1,(s.miners||0)*.012))}${resource("Planks",s.lastProduction?.planks||0,Math.max(1,(s.craftspeople||0)*.035))}${resource("Charcoal",s.lastProduction?.charcoal||0,Math.max(1,(s.loggers||0)*.025+(s.craftspeople||0)*.012))}${resource("Cut stone",s.lastProduction?.cutStone||0,Math.max(1,(s.craftspeople||0)*.012))}${resource("Metal bars",s.lastProduction?.metalBars||0,Math.max(1,(s.craftspeople||0)*.009))}${resource("Tools",s.lastProduction?.tools||0,Math.max(1,(s.craftspeople||0)*.004))}${resource("Furniture",s.lastProduction?.furniture||0,Math.max(1,(s.craftspeople||0)*.012))}</div></div>
   <div class="settlementsection"><div class="sectionlabel">Raw resource stores</div><div class="resgrid">${resource('Food',s.food,s.granaryCapacity||Math.max(25,pop*30))}${resource('Timber',s.wood,s.woodCapacity||Math.max(20,pop*8))}${resource('Stone',s.stone,s.stoneCapacity||Math.max(20,pop*4))}${resource('Ore',s.ore,s.oreCapacity||Math.max(10,pop*2))}</div><div class="small">${(s.businesses||[]).filter(b=>b.kind==='granary').length} granar${(s.businesses||[]).filter(b=>b.kind==='granary').length===1?'y':'ies'} holding ${Math.floor(s.granaryCapacity||0)} units; without one the store would waste everything above ${Math.floor(Math.max(180,pop*210))}.</div></div>
   <div class="settlementsection"><div class="sectionlabel">Manufactured goods</div><div class="resgrid">${resource('Planks',s.planks||0,s.goodsCapacity||Math.max(20,pop*5))}${resource('Charcoal',s.charcoal||0,s.goodsCapacity||Math.max(20,pop*5))}${resource('Cut stone',s.cutStone||0,s.goodsCapacity||Math.max(20,pop*5))}${resource('Metal bars',s.metalBars||0,s.goodsCapacity||Math.max(20,pop*5))}${resource('Tools',s.tools||0,s.goodsCapacity||Math.max(20,pop*5))}${resource('Furniture',s.furniture||0,s.goodsCapacity||Math.max(20,pop*5))}</div></div>
   <div class="settlementsection"><div class="sectionlabel">Economy & population movement</div><div class="settlementmeta">
    <div class="economyitem"><span class="econicon">🪙</span><strong class="econvalue">${Math.floor(s.coin||0)}</strong><span class="econlabel">Coins reserved</span></div>
    <div class="economyitem"><span class="econicon">📥</span><strong class="econvalue">${Math.floor(s.tradeIn||0)}</strong><span class="econlabel">Trade received</span></div>
    <div class="economyitem"><span class="econicon">📤</span><strong class="econvalue">${Math.floor(s.tradeOut||0)}</strong><span class="econlabel">Trade sent</span></div>
    <div class="economyitem"><span class="econicon">🚶</span><strong class="econvalue">${s.immigrants||0}</strong><span class="econlabel">Immigrants</span></div>
    <div class="economyitem"><span class="econicon">↗️</span><strong class="econvalue">${s.emigrants||0}</strong><span class="econlabel">Emigrants</span></div>
    <div class="economyitem"><span class="econicon">↔️</span><strong class="econvalue">${(s.netMigration||0)>0?'+':''}${s.netMigration||0}</strong><span class="econlabel">Net migration</span></div>
    <div class="economyitem"><span class="econicon">📅</span><strong class="econvalue">+${s.annualMigration?.in||0} / −${s.annualMigration?.out||0}</strong><span class="econlabel">This year<small>Arrivals / departures</small></span></div>
    <div class="economyitem"><span class="econicon">🏘️</span><strong class="econvalue">${s.relocations||0}</strong><span class="econlabel">Relocations</span></div>
    <div class="economyitem"><span class="econicon">📈</span><strong class="econvalue">${s.stageChanges||0}</strong><span class="econlabel">Development changes</span></div>
    ${abandoned?`<div class="economyitem"><span class="econicon">🏚️</span><strong class="econvalue">${s.abandonedDay||'—'}</strong><span class="econlabel">Abandoned on day</span></div>`:''}
   </div></div>
   ${!abandoned?`<div class="small">Local investment is autonomous: residents assess resources, workforce, shortages and available materials before attempting construction.</div><div class="small">Standing timber within five tiles: <strong>${Math.floor(s.woodlandStock||0)}</strong> · ${(s.timberCrisisDays||0)>0?`<strong>timber shortage, ${s.timberCrisisDays} days</strong> — the woodland cannot keep up with households and workshops`:(s.settledIntoStagnation?'secure, and the settlement holds at what the woodland can regrow':'sufficient for current household and workshop demand')}</div>`:''}
   <div class="actions"><button class="secondary inspectBtn" data-id="${s.id}">Inspect settlement</button></div>
  </div>`
 }).join('');
 document.querySelectorAll('.inspectBtn').forEach(b=>b.addEventListener('click',()=>selectSettlement(b.dataset.id)));
 document.querySelectorAll('.buildBtn').forEach(b=>b.addEventListener('click',()=>{const result=buildFacility(b.dataset.id,b.dataset.kind);const msg=$('buildmsg-'+b.dataset.id);if(msg)msg.textContent=result.reason;if(result.ok)render()}));
}
function renderLog(){
 const events=(world.events||[]).filter(e=>{
  if(filter==='births')return e.type==='people' && /\bis born\b/i.test(e.text);
  if(filter==='deaths')return e.type==='people' && /\bdies at age\b|\bhas died\b|\bdeath\b/i.test(e.text);
  if(filter==='emigration')return e.type==='people' && /\b(MIGRATION:|EMERGENCY EVACUATION:)\b/i.test(e.text);
  return false;
 }).slice(0,200);
 $('log').innerHTML=events.length?events.map(e=>`<div class="logitem"><strong>Day ${e.day}</strong> · ${e.text}</div>`).join(''):`<p class="small">No ${filter==='births'?'births':filter==='deaths'?'deaths':'emigration events'} recorded yet.</p>`;
 document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filter);if(b.dataset.filter!==filter)b.classList.add('secondary');else b.classList.remove('secondary')});
}
function renderTradeLedger(){
 const events=world.tradeEvents||[],resource=$('tradeFilter')?.value||'all',settlement=$('tradeSettlementFilter')?.value||'all';
 const filtered=events.filter(e=>(resource==='all'||e.giveA===resource||e.giveB===resource)&&(settlement==='all'||e.a===settlement||e.b===settlement));
 $('tradeSummary').textContent=[`${events.length} completed barter deals recorded`,`${filtered.length} match current filters`,'Currency not used'].join(DOT);
 // One side of the exchange per line, the arrow opening the second: as a single sentence the deal
 // wrapped wherever it ran out of room, so `7 cut stone ⇄` ended one line and the second town
 // began the next. The reference values stay in the small line under them, as they were.
 $('tradeLedger').innerHTML=filtered.length?filtered.slice(0,160).map(e=>`<div class="logitem"><strong>${fmtDay(e.day)}</strong><div><b>${e.aName}</b> gives ${e.qtyA} ${e.labelA}</div><div><span class="muted">⇄</span> <b>${e.bName}</b> gives ${e.qtyB} ${e.labelB}</div><div class="small">Reference values at agreement: ${e.valueA} vs ${e.valueB} · Route ${e.distance} map tiles · No coins exchanged</div><button class="secondary followBtn" data-key="${[e.a,e.b].sort().join('|')}">Follow route</button></div>`).join(''):'<p class="small">No completed barter deals match these filters yet. Advance time to allow the settlements to negotiate exchanges.</p>';
 document.querySelectorAll('.followBtn').forEach(b=>b.addEventListener('click',()=>followCaravan(b.dataset.key)));
 const sel=$('tradeSettlementFilter'),prev=sel.value;sel.innerHTML='<option value="all">All settlements</option>'+world.settlements.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');if([...sel.options].some(o=>o.value===prev))sel.value=prev;
}
function renderSettlementLog(){const events=world.settlementEvents||[];const moves=events.filter(e=>e.text.startsWith('RELOCATED')).length,failed=events.filter(e=>e.text.startsWith('RELOCATION FAILED')).length,abandoned=events.filter(e=>e.text.startsWith('ABANDONED')).length;$('settlementLogSummary').textContent=[`${moves} successful relocations`,`${failed} failed relocation checks`,`${abandoned} abandonments`,`${events.length} recorded events`].join(DOT); $('settlementLog').innerHTML=events.length?events.map(e=>`<div class="logitem"><strong>Day ${e.day}</strong> · ${e.text}</div>`).join(''):'<p class="small">No relocations or abandonments recorded yet. Failed relocation checks will appear here once a settlement reaches the crisis threshold.</p>'}
function renderMigration(){
 const events=world.migrationEvents||[];
 const totalIn=world.settlements.reduce((n,s)=>n+(s.immigrants||0),0),totalOut=world.settlements.reduce((n,s)=>n+(s.emigrants||0),0);
 $('migrationSummary').textContent=[`${totalIn} arrivals`,`${totalOut} departures`,`Net regional migration ${totalIn-totalOut}`,`${events.length} recorded moves`].join(DOT);
 $('migrationLedger').innerHTML=events.length?events.slice(0,120).map(e=>{const from=world.settlements.find(s=>s.id===e.from),to=world.settlements.find(s=>s.id===e.to);return `<div class="logitem"><strong>Day ${e.day}</strong> · ${e.name} (${e.occupation||'resident'}) moved from ${from?.name||e.from} to ${to?.name||e.to}<div class="small">Reason: ${e.reason}. The profession was ${e.professionNeeded?'needed at the destination':'not in current demand there'}.</div></div>`}).join(''):'<p class="small">No residents have migrated yet. Moves are triggered by serious food pressure and viable receiving communities.</p>';
}
// ── Reading the region: menus, settlement tabs and the chronicle ──────────────────────────────
// Presentation only. Every view here is rendered from state the simulation already keeps: the
// record panels are the same lists as before, the settlement panel is the same facts split into
// views, and the chronicle is the settlement's own history read back as dates.
const RECORD_VIEWS=['settlements','realms','trade','log','relocations','migration'];
let recordView='settlements';
function showRecordView(view){
 if(!RECORD_VIEWS.includes(view))view='settlements';
 recordView=view;
 for(const v of RECORD_VIEWS){
  const panel=$('view-'+v);if(panel)panel.hidden=v!==view;
  const b=$('menu-'+v);
  if(b){b.classList.toggle('active',v===view);b.classList.toggle('secondary',v!==view);b.setAttribute('aria-pressed',v===view?'true':'false')}
 }
}
function renderRecordSummary(){
 const el=$('recordSummary');if(!el)return;
 const living=world.settlements.filter(s=>s.people.some(p=>p.alive));
 el.textContent=[`${living.length} living of ${world.settlements.length} communities`,`${(world.realms||[]).length} crowns, ${(world.wars||[]).length} at war`,`${(world.tradeEvents||[]).length} recorded deals`,`${(world.events||[]).length} daily events`,`${(world.settlementEvents||[]).length} relocations and abandonments`,`${(world.migrationEvents||[]).length} migrations`].join(DOT);
}
const INSPECT_VIEWS=['overview','economy','land','residents','register','chronicle'];
let inspectTab='overview';
function showInspectTab(view){
 if(!INSPECT_VIEWS.includes(view))view='overview';
 inspectTab=view;
 for(const v of INSPECT_VIEWS){
  const body=$('inspect-'+v);if(body)body.hidden=v!==view;
  const b=$('tab-'+v);
  if(b){b.classList.toggle('active',v===view);b.classList.toggle('secondary',v!==view);b.setAttribute('aria-pressed',v===view?'true':'false')}
 }
 const tabs=$('inspectTabs');if(tabs)tabs.hidden=false;
}
// The simulation writes history as "Day 412: ...". The chronicle reads those back as calendar
// dates and shows the most recent first, without adding any new state to the world.
function chronicleEntries(s){
 const out=[];
 for(const entry of s.history||[]){
  const text=String(entry),m=/^Day (\d+):\s*([\s\S]*)$/.exec(text);
  if(m)out.push({day:Number(m[1]),text:m[2]});
  // The only undated entries a settlement writes are the two it is founded with, so they are
  // dated from its founding rather than shown as "undated".
  else out.push({day:Number(s.foundedDay)||1,text});
 }
 return out.sort((a,b)=>(b.day||0)-(a.day||0));
}
function renderChronicle(s){
 const entries=chronicleEntries(s),dated=entries.filter(e=>e.day);
 const span=dated.length?`${fmtDay(dated[dated.length-1].day)} to ${fmtDay(dated[0].day)}`:'undated throughout';
 const head=`<p class="small">${entries.length} recorded ${entries.length===1?'entry':'entries'} · ${span} · ${s.famineCount||0} harvest shortfall${s.famineCount===1?'':'s'}, ${s.warDeaths||0} dead in war, ${s.plagueDeaths||0} dead of fever${s.abandonedDay?`, abandoned ${fmtDay(s.abandonedDay)}`:''}.</p>`;
 if(!entries.length)return head+'<p class="small">Nothing has been written here yet. Harvest shortfalls and fevers, sieges and seizures, new buildings, new roads and relocations all add an entry as they happen.</p>';
 return head+'<div class="chronicle">'+entries.map(e=>`<div class="logitem"><strong>${e.day?fmtDay(e.day):'Undated'}</strong> · ${e.text}</div>`).join('')+'</div>';
}
// The register reads the settlement's own birth and death entries. It is presentation only: the
// dates were written by the simulation as the events happened, so nothing is reconstructed here.
const REGISTER_SHOWN=250;
function registerEntries(s){
 const newest=list=>(list||[]).slice().sort((a,b)=>(b.day||0)-(a.day||0));
 return {births:newest(s.birthRegister),deaths:newest(s.deathRegister)};
}
function registerList(rows,empty){
 if(!rows.length)return `<p class="small">${empty}</p>`;
 const shown=rows.slice(0,REGISTER_SHOWN),hidden=rows.length-shown.length;
 const body='<div class="chronicle">'+shown.map(e=>`<div class="logitem"><strong>Year ${yearOf(e.day)}</strong> · ${e.name}</div>`).join('')+'</div>';
 return body+(hidden?`<p class="small">Showing the most recent ${shown.length} of ${rows.length}; ${hidden} earlier ${hidden===1?'entry is':'entries are'} not listed here.</p>`:'');
}
function renderRegister(s){
 const {births,deaths}=registerEntries(s);
 const plural=(n,one,many)=>`${n} ${n===1?one:many}`;
 return `<h3>Register of ${s.name}</h3><p class="small">${plural(births.length,'birth','births')} and ${plural(deaths.length,'death','deaths')} recorded here. Entries are written as they happen, so a resident keeps the birth recorded in the town they were born in even after moving away. The register opens with the region's founding: the people already living then have no birth recorded.</p><h3 style="margin-top:12px">Birth register</h3>${registerList(births,'No births have been recorded here yet.')}<h3 style="margin-top:12px">Death register</h3>${registerList(deaths,'No deaths have been recorded here yet.')}`;
}
function selectSettlement(id){
 world.selectedId=id;const s=world.settlements.find(x=>x.id===id);if(!s)return;
 draw();
 const alive=s.people.filter(p=>p.alive),sample=alive.slice(0,10);
 const granaries=(s.businesses||[]).filter(b=>b.kind==='granary').length;
 const paved=world.routes&&world.routes.some(r=>r.paved&&(r.a===s.id||r.b===s.id));
 const set=(target,html)=>{const el=$(target);if(el)el.innerHTML=html};
 const place=$('inspect');if(place)place.textContent='';
 const near=world.tiles.filter(t=>Math.hypot(t.x-s.x,t.y-s.y)<=5);
 const resources=[['Forest',t=>t.forest],['Fertile soil',t=>t.resources.includes('fertile soil')],['Grazing',t=>t.resources.includes('grazing')],['Stone',t=>t.resources.includes('stone')],['Iron ore',t=>t.resources.includes('iron ore')],['Copper ore',t=>t.resources.includes('copper ore')],['Fish',t=>t.resources.includes('fish')]].map(([name,test])=>({name,count:near.filter(test).length})).filter(x=>x.count>0);
 set('inspect-overview',`<h3>${s.name}</h3><p>${s.kind} of the ${s.culture}; predominantly ${s.dominantRace}. Founded beside ${world.tiles[s.y*world.W+s.x].terrain} terrain at tile ${s.x}, ${s.y}; its people live mainly by ${s.specialisation||'mixed farming and trade'}. Paved roads reached it ${paved?'by at least one route':'not yet'}.</p><p class="small">Health — fever outbreaks ${s.plagueCount||0}, deaths to sickness ${s.plagueDeaths||0}, deaths to wildlife ${s.wildlifeDeaths||0}, bandit raids on its caravans ${(s.history||[]).filter(h=>h.includes('bandits')).length}.</p><div class="stats"><div class="stat"><strong>${alive.length}</strong><span>Living residents</span></div><div class="stat"><strong>${alive.filter(p=>p.gender==='man').length} / ${alive.filter(p=>p.gender==='woman').length}</strong><span>Men / women</span></div><div class="stat"><strong>${alive.filter(p=>p.age<16).length}</strong><span>Pre-working age</span></div><div class="stat"><strong>${s.fields}</strong><span>Fields</span></div><div class="stat"><strong>${s.food.toFixed(1)}</strong><span>Grain units</span></div><div class="stat"><strong>${(s.produce||0).toFixed(0)}</strong><span>Roots, meat and fish</span></div><div class="stat"><strong>${s.wood.toFixed(1)}</strong><span>Timber units</span></div><div class="stat"><strong>${(s.houseFurniture||0).toFixed(1)} / ${Math.max(1,Math.ceil(alive.length/3))*10}</strong><span>Household furniture</span></div><div class="stat"><strong>${(s.foodProducedTotal||0).toFixed(0)}</strong><span>Food produced (cumulative)</span></div><div class="stat"><strong>${(s.foodConsumedTotal||0).toFixed(0)}</strong><span>Food consumed (cumulative)</span></div><div class="stat"><strong>${(s.foodSpoiledTotal||0).toFixed(0)}</strong><span>Food spoiled (cumulative)</span></div></div>`);
 // The Economy tab is laid out as labelled blocks rather than prose: a wall of numbers in two
 // paragraphs was hard to scan. Indices and flows read as stat cards, the two harvest judgements
 // as one line of bold values, and the price history as a table.
 const indices=[['Food',s.market.food],['Timber',s.market.wood],['Stone',s.market.stone],['Ore',s.market.ore],['Planks',s.market.planks||1],['Charcoal',s.market.charcoal||1],['Tools',s.market.tools||1]];
 const garden=s.secondaryBlight?'<strong class="bad">failed this year</strong>':`<strong>${s.currentSecondaryQuality>1.1?'flourishing':s.currentSecondaryQuality<.7?'poor':'fair'} (${Math.round((s.currentSecondaryQuality||1)*100)}%)</strong>`;
 const grainYear=s.harvestRust?'<strong class="bad">lost to rust</strong>':`<strong>${s.currentHarvestQuality>1.2?'bumper':s.currentHarvestQuality<.6?'poor':'average'} (${Math.round((s.currentHarvestQuality||1)*100)}%)</strong>`;
 const shortfall=(s.famineDays||0)>0?`<p class="small"><strong class="bad">Harvest shortfall: ${s.famineDays} days, ${s.famineDeaths||0} dead of hunger.</strong></p>`:(s.famineCount?`<p class="small">${s.famineCount} harvest shortfall${s.famineCount===1?'':'s'} in its history, ${s.famineDeaths||0} dead of hunger.</p>`:'');
 const prices=(s.priceHistory||[]).slice(0,8);
 set('inspect-economy',[
  '<h3>Economy</h3>',
  '<div class="sectionlabel">Barter indices</div>',
  `<div class="stats">${indices.map(([label,v])=>`<div class="stat"><strong>${v.toFixed(2)}</strong><span>${label}</span></div>`).join('')}</div>`,
  '<p class="small">Higher values mean greater local scarcity or urgency, not coin prices.</p>',
  '<div class="sectionlabel" style="margin-top:12px">Food</div>',
  `<div class="stats"><div class="stat"><strong>${Math.round(grainCover(s,alive.length))}</strong><span>Days of grain in store</span></div><div class="stat"><strong>${Math.floor(s.granaryCapacity||0)}</strong><span>Granary capacity · ${granaries} granar${granaries===1?'y':'ies'}</span></div><div class="stat"><strong>${Math.round((s.produce||0)/Math.max(1,alive.length*2))}</strong><span>Days of roots, meat and fish</span></div></div>`,
  `<p class="small">Gardens this year: ${garden} · Grain year: ${grainYear}</p>`,
  shortfall,
  '<div class="sectionlabel" style="margin-top:12px">People and goods moved</div>',
  `<div class="stats"><div class="stat"><strong>${s.immigrants||0}</strong><span>Arrivals</span></div><div class="stat"><strong>${s.emigrants||0}</strong><span>Departures</span></div><div class="stat"><strong>${s.netMigration||0}</strong><span>Net migration</span></div><div class="stat"><strong>${Math.floor(s.tradeIn)}</strong><span>Trade received</span></div><div class="stat"><strong>${Math.floor(s.tradeOut)}</strong><span>Trade sent</span></div><div class="stat"><strong>${s.relocations}</strong><span>Relocations</span></div></div>`,
  '<p class="small">Migration counters reset at each year boundary.</p>',
  '<div class="sectionlabel" style="margin-top:12px">Race life stages</div>',
  `<p class="small">${s.dominantRace} — maturation ${raceProfile(s.dominantRace).mature} · typical working ages ${raceProfile(s.dominantRace).workStart}–${raceProfile(s.dominantRace).workEnd} · lifespan ${raceProfile(s.dominantRace).lifeMin}–${raceProfile(s.dominantRace).lifeMax} years</p>`,
  '<h3 style="margin-top:12px">Recent price movements</h3>',
  // Shown as rows rather than a four-column table: in the narrow column the table wrapped the
  // date and split the index from its arrow, so each movement reads as one line with its numbers.
  prices.length?prices.map(p=>`<div class="logitem"><strong>${fmtDay(p.day)}</strong> · ${p.resource}<div class="small">Index <span style="white-space:nowrap">${p.old.toFixed(2)} → ${p.new.toFixed(2)}</span> · Stock ${p.stock}</div></div>`).join(''):'<p class="small">No significant price movements recorded yet.</p>'
 ].join(''));
 // The Land tab was two dot-separated paragraphs, and a town that has stood for centuries lists a
 // dozen businesses in one of them: the middle of the list could not be found twice. The ground is
 // now cards like the Economy indices, and the businesses are one row each, split by what the old
 // wording already said — the ones founded with the town, which carry no build date, and the ones
 // raised since, which do. Nothing is added to or derived from the data.
 const landCards=resources.map(x=>`<div class="stat"><strong>${x.count}</strong><span>${x.name}</span></div>`).join('');
 const businesses=s.businesses||[],founded=businesses.filter(b=>!b.constructedDay),raised=businesses.filter(b=>b.constructedDay);
 const bizRow=b=>`<div class="logitem">${b.name}${b.constructedDay?`<div class="small">Built ${fmtDay(b.constructedDay)}</div>`:''}</div>`;
 const bizGroup=(label,list)=>list.length?`<div class="sectionlabel">${label}</div>${list.map(bizRow).join('')}`:'';
 set('inspect-land',[
  '<h3>Land around the walls</h3>',
  resources.length?`<div class="sectionlabel">Tiles within five of the walls</div><div class="stats">${landCards}</div>`:'<p class="small">No notable resources identified nearby.</p>',
  '<h3 style="margin-top:12px">Local businesses</h3>',
  businesses.length?bizGroup('Stood at founding',founded)+bizGroup('Raised since',raised):'<p class="small">No businesses recorded here yet.</p>'
 ].join(''));
 // The Residents tab was the page's only table: five columns cannot fit a 250 px column, so the
 // last one sat behind a horizontal scrollbar and a two-line name stretched its row out of line
 // with the rest. A resident is one row now, with the facts that had columns on a line beneath.
 const residentRow=p=>`<div class="logitem"><strong>${p.name}</strong><div class="small">${p.race} · ${p.occupation} · age ${p.age} · health ${Math.round(p.health)}</div></div>`;
 set('inspect-residents',`<h3>Residents</h3>${sample.map(residentRow).join('')}<p class="small">Showing the first ${sample.length} living residents. The generated population and its state persist during this session.</p>`);
 set('inspect-register',renderRegister(s));
 set('inspect-chronicle',`<h3>Chronicle of ${s.name}</h3>${renderChronicle(s)}`);
 showInspectTab(inspectTab);
 renderSettlements();
}
function render(){draw();stats();renderFollowBar();renderRealms();renderSettlements();renderLog();renderTradeLedger();renderSettlementLog();renderMigration();renderRecordSummary();showRecordView(recordView);if(world.selectedId)selectSettlement(world.selectedId)}
function run(){resetClock();neighbourhoodCache.clear();const seed=$('seed').value.trim()||'ETERNAL-001';world=generate(seed,Number($('size').value));world.followCaravan=null;world.initial=JSON.parse(JSON.stringify(world.settlements.map(s=>({id:s.id,population:s.population,food:s.food,wood:s.wood,coin:s.coin}))));world.events=[];world.settlementEvents=[];world.tradeEvents=[];world.migrationEvents=[];log('all',`The region is generated from seed ${seed}. ${world.W} × ${world.H} map, ${world.settlements.length} communities and ${world.settlements.reduce((a,s)=>a+s.population,0)} people are present.`);log('trade','Barter market begins: settlements negotiate resource-for-resource deals in food, timber, stone and ore. Both sides must have a surplus to offer and a reason to want what they receive. No coins are exchanged.');render()}
$('generate').addEventListener('click',run);
$('random').addEventListener('click',()=>{$('seed').value='WORLD-'+Math.random().toString(36).slice(2,9).toUpperCase()+'-'+Date.now().toString(36).toUpperCase();run()});
$('day').addEventListener('click',()=>advance(1));$('week').addEventListener('click',()=>advance(7));$('month').addEventListener('click',()=>advance(30));$('year').addEventListener('click',()=>advance(365));
$('century').addEventListener('click',()=>runLongHistory(100));
$('fiveCentury').addEventListener('click',()=>runLongHistory(500));
function runLongHistory(years){
 const button=years===500?$('fiveCentury'):$('century'),old=button.textContent,days=years*365,start=world.day;
 if(!world||historyRunning)return;
 resetClock();historyRunning=true;
 button.disabled=true;button.textContent=`Simulating ${years} years…`;$('dayStatus').textContent=`Running ${years}-year history simulation. Please keep this page open.`;
 // Chunk the work so mobile browsers can repaint and remain responsive. The simulation state remains continuous.
 let done=0;const chunk=365;
 function batch(){try{const stop=Math.min(days,done+chunk);for(;done<stop;done++)simulateDay(); button.textContent=`${years} years… ${Math.floor(done/days*100)}%`;$('dayStatus').textContent=`History simulation: year ${Math.floor(done/365)} of ${years}.`;
  if(done<days){setTimeout(batch,0)}else{render();$('dayStatus').textContent=`Completed ${years}-year history run: ${fmtDay(start)} to ${fmtDay(world.day)}.`;button.disabled=false;button.textContent=old;historyRunning=false}
 }catch(err){button.disabled=false;button.textContent=old;historyRunning=false;$('dayStatus').textContent=`History run stopped at ${fmtDay(world.day)}: ${err.message}`;console.error(err)}}
 batch();
}
$('reset').addEventListener('click',run);
// Menu buttons. Each shows one record view or one settlement view; neither touches the world.
for(const view of RECORD_VIEWS){const b=$('menu-'+view);if(b)b.addEventListener('click',()=>showRecordView(view))}
for(const view of INSPECT_VIEWS){const b=$('tab-'+view);if(b)b.addEventListener('click',()=>showInspectTab(view))}
// Pressing Enter in the seed box reloads the world under that seed, so a name can be tried without
// hunting for the generate button.
$('seed').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run();$('seed').blur()}});
// Transport. Real seconds map to simulated days: at 1× one second is two days, and watching a
// region live is the point of the control, so the clock repaints the map and the counters every
// tick while the heavier settlement panels refresh less often.
const DAYS_PER_SECOND=2,CLOCK_STEP=120;
let running=false,speed=1,clockTimer=null,clockCarry=0,ticksSinceRender=0;
function clockLabel(){const l=$('clockLabel');if(l)l.textContent=running?`Running at ${speed}× — about ${DAYS_PER_SECOND*speed} simulated days per real second.`:`Paused at ${speed}× speed.`}
function stopClock(){if(clockTimer){clearInterval(clockTimer);clockTimer=null}}
function resetClock(){stopClock();running=false;clockCarry=0;ticksSinceRender=0;const b=$('pause');if(b)b.textContent='Play';clockLabel()}
// The year-by-year runner and the clock both advance days, so only one of them may drive at a
// time; otherwise a long run and a live tick interleave and the day counter jumps.
let historyRunning=false;
function setRunning(next){
 if(!world||historyRunning)return;
 running=!!next;clockLabel();$('pause').textContent=running?'Pause':'Play';
 if(running){if(!clockTimer)clockTimer=setInterval(clockTick,CLOCK_STEP)}else{stopClock();render()}
}
function clockTick(){
 if(!running||!world)return;
 clockCarry+=(CLOCK_STEP/1000)*DAYS_PER_SECOND*speed;
 let days=Math.floor(clockCarry);
 if(days<1)return;
 clockCarry-=days;
 // A backgrounded tab must not try to catch up on thousands of days at once.
 days=Math.min(days,60);
 try{for(let i=0;i<days;i++)simulateDay()}
 catch(err){resetClock();$('dayStatus').textContent=`Clock stopped at ${fmtDay(world.day)}: ${err.message}`;console.error(err);return}
 draw();stats();clockLabel();
 if(++ticksSinceRender>=12){ticksSinceRender=0;renderSettlements();renderTradeLedger()}
}
$('pause').addEventListener('click',()=>setRunning(!running));
document.querySelectorAll('[data-speed]').forEach(b=>b.addEventListener('click',()=>{
 speed=Number(b.dataset.speed)||1;
 document.querySelectorAll('[data-speed]').forEach(o=>{o.classList.toggle('active',o===b);o.classList.toggle('secondary',o!==b);o.setAttribute('aria-pressed',String(o===b))});
 clockLabel();
}));
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.filter;renderLog()}));
// Map layers and zoom. These are view state only: nothing here touches the world.
document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>setMapLayer(b.dataset.layer)));
$('zoomIn').addEventListener('click',()=>zoomMap(mapView.zoom+1));
$('zoomOut').addEventListener('click',()=>zoomMap(mapView.zoom-1));
$('zoomReset').addEventListener('click',resetMapView);
$('tradeFilter').addEventListener('change',renderTradeLedger);$('tradeSettlementFilter').addEventListener('change',renderTradeLedger);
// A settlement marker is a handful of pixels, so the click is matched to the nearest site rather
// than the exact tile under the pointer. Caravans are hit by their mid-route marker.
// Screen pixels to map tiles: the canvas is stretched by CSS, magnified by the zoom and shifted by
// the pan, so a click has to be unwound through all three or it lands on the wrong tile.
function mapPoint(e){
 const r=canvas.getBoundingClientRect();
 const px=(e.clientX-r.left)/Math.max(1,r.width)*canvas.width,py=(e.clientY-r.top)/Math.max(1,r.height)*canvas.height;
 return {x:(px/mapView.zoom+mapView.panX)/MAP_SCALE,y:(py/mapView.zoom+mapView.panY)/MAP_SCALE};
}
let mapDrag=null,mapDragged=false;
canvas.addEventListener('pointerdown',e=>{
 if(mapView.zoom<=1)return;
 mapDrag={x:e.clientX,y:e.clientY,panX:mapView.panX,panY:mapView.panY,moved:0};
});
canvas.addEventListener('pointermove',e=>{
 if(!mapDrag)return;
 const r=canvas.getBoundingClientRect(),scaleX=canvas.width/Math.max(1,r.width),scaleY=canvas.height/Math.max(1,r.height);
 const dx=(e.clientX-mapDrag.x)*scaleX,dy=(e.clientY-mapDrag.y)*scaleY;
 mapDrag.moved=Math.max(mapDrag.moved,Math.hypot(dx,dy));
 mapView.panX=mapDrag.panX-dx/mapView.zoom;mapView.panY=mapDrag.panY-dy/mapView.zoom;
 clampMapView();draw();
});
canvas.addEventListener('pointerup',()=>{if(mapDrag&&mapDrag.moved>4)mapDragged=true;mapDrag=null});
canvas.addEventListener('pointercancel',()=>{mapDrag=null});
canvas.addEventListener('click',e=>{
 // Dragging moves the map; it must not also select whatever the finger happened to be over.
 if(mapDragged){mapDragged=false;return}
 const {x,y}=mapPoint(e);
 const near=world.settlements.map(s=>({s,d:Math.hypot(s.x+.5-x,s.y+.5-y)})).filter(v=>v.d<=2.2).sort((a,b)=>a.d-b.d)[0];
 if(near){followCaravan(null);selectSettlement(near.s.id);return}
 const car=caravanRoutes(24).map(c=>{const m=world.tiles[c.path[Math.floor(c.path.length/2)]];return {c,d:Math.hypot(m.x+.5-x,m.y+.5-y)}}).filter(v=>v.d<=1.6).sort((a,b)=>a.d-b.d)[0];
 if(car)followCaravan(car.c.key);
});
$('importBtn').addEventListener('click',()=>$('importFile').click());
$('importFile').addEventListener('change',async e=>{
 const file=e.target.files&&e.target.files[0];if(!file)return;
 try{
  const data=JSON.parse(await file.text());
  if(data){data.W=data.W||data.width;data.H=data.H||data.height;}
  if(!data||!Array.isArray(data.settlements)||!Array.isArray(data.tiles)||!Number.isFinite(Number(data.day)))throw new Error('This file does not look like an Ashes world save.');
  if(!data.W||!data.H||data.tiles.length!==data.W*data.H)throw new Error('The map data is incomplete.');
  for(const st of data.settlements){
   if(!Array.isArray(st.people)||!st.id||!Number.isFinite(Number(st.x))||!Number.isFinite(Number(st.y)))throw new Error('A settlement record is incomplete.');
   st.market=st.market||{food:1,wood:1,stone:1,ore:1,planks:1,charcoal:1,cutStone:1,metalBars:1,tools:1,furniture:1};st.businesses=st.businesses||[];
   st.priceHistory=st.priceHistory||[];st.migrationEvents=st.migrationEvents||[];st.migrationHistory=st.migrationHistory||[];
   st.annualMigration=st.annualMigration||{year:Math.floor(data.day/365)+1,in:0,out:0};
   st.netMigration=st.netMigration??((st.immigrants||0)-(st.emigrants||0));
   st.migrationEvents=st.migrationEvents||[];
   for(const key of ['food','wood','stone','ore','planks','charcoal','cutStone','metalBars','tools','furniture','coin','tradeIn','tradeOut','immigrants','emigrants','netMigration'])if(!Number.isFinite(Number(st[key]||0)))throw new Error('Invalid numeric resource or settlement counter.');
  }
  neighbourhoodCache.clear();world={...data,seedText:String(data.seedText||data.seed||'IMPORTED'),events:data.events||[],settlementEvents:data.settlementEvents||[],tradeEvents:data.tradeEvents||[],migrationEvents:data.migrationEvents||[],selectedId:data.selectedId||data.settlements[0]?.id||null};
  $('seed').value=world.seedText;$('size').value=String(world.W);render();$('dayStatus').textContent=`Imported ${world.seedText} at day ${world.day}.`;
  log('all',`Imported saved world ${world.seedText} at day ${world.day}.`);
 }catch(err){alert('Could not import world: '+err.message)}
 e.target.value='';
});
$('export').addEventListener('click',()=>{const data={seed:world.seedText,seedText:world.seedText,seedHash:world.seed,width:world.W,height:world.H,W:world.W,H:world.H,day:world.day,tiles:world.tiles,settlements:world.settlements.map(s=>({...s})),checks:world.checks,events:world.events,settlementEvents:world.settlementEvents,tradeEvents:world.tradeEvents,migrationEvents:world.migrationEvents,initial:world.initial,nextPersonId:world.nextPersonId,selectedId:world.selectedId};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`ashes-living-region-${world.seedText.replace(/[^a-z0-9_-]/gi,'_')}.json`;a.click();URL.revokeObjectURL(url)});
