function hashSeed(s){let h=2162>>>0;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;}return h>>>0}
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
const RACE_PROFILES={
 Human:{mature:16,workStart:16,workEnd:62,lifeMin:60,lifeMax:85,fertilityStart:18,fertilityEnd:40,annualRisk:.010},
 Orc:{mature:12,workStart:12,workEnd:48,lifeMin:40,lifeMax:65,fertilityStart:15,fertilityEnd:34,annualRisk:.016},
 Halfling:{mature:20,workStart:20,workEnd:72,lifeMin:75,lifeMax:110,fertilityStart:22,fertilityEnd:48,annualRisk:.006},
 Dwarf:{mature:25,workStart:25,workEnd:125,lifeMin:180,lifeMax:280,fertilityStart:28,fertilityEnd:70,annualRisk:.003},
 Elf:{mature:35,workStart:35,workEnd:180,lifeMin:300,lifeMax:700,fertilityStart:40,fertilityEnd:100,annualRisk:.0015}
};
function raceProfile(race){return RACE_PROFILES[race]||RACE_PROFILES.Human}
function isWorkingAge(p){const r=raceProfile(p.race);return p.age>=r.workStart&&p.age<=r.workEnd}
function ageOccupation(p,s,near){
 if(!p.alive)return p.occupation;
 const r=raceProfile(p.race);
 if(p.age<r.workStart){p.occupation='child';return p.occupation}
 if(p.age>r.workEnd){p.occupation='elder';return p.occupation}
 if(['child','elder'].includes(p.occupation)||!p.occupation){
  const hasForest=near.some(t=>t.forest),hasOre=near.some(t=>t.resources.some(x=>x.includes('ore'))),hasStone=near.some(t=>t.resources.includes('stone')),hasFish=near.some(t=>t.terrain==='shallow');
  const n=Number(String(p.id).replace('person-',''))||1,roll=(n*37)%100;
  if(roll<48)p.occupation='farmer';
  else if(hasForest&&roll<60)p.occupation='logger';
  else if((hasOre||hasStone)&&roll<70)p.occupation='miner';
  else if(roll<84)p.occupation='craftsperson';
  else if(hasFish&&roll<89)p.occupation='fisher';
  else if(roll<93)p.occupation='trader';
  else p.occupation='labourer';
 }
 return p.occupation;
}
function smooth(t){return t*t*(3-2*t)}
function noise(x,y,r,scale){const ix=Math.floor(x/scale),iy=Math.floor(y/scale),fx=smooth(x/scale-ix),fy=smooth(y/scale-iy);const n=(a,b)=>r((a*374761393+b*668265263)>>>0);const a=n(ix,iy),b=n(ix+1,iy),c=n(ix,iy+1),d=n(ix+1,iy+1);return (a+(b-a)*fx)*(1-fy)+(c+(d-c)*fx)*fy}
function randAt(seed,x,y,k=0){return rng((seed^Math.imul(x+7919,374761393)^Math.imul(y+104729,668265263)^Math.imul(k+1,2246822519))>>>0)()}
const RACE_KEYS={Human:'human',Elf:'elf',Dwarf:'dwarf',Orc:'orc',Halfling:'halfling'};
function raceNameKey(race){return RACE_KEYS[race]||'human'}
const PERSON_NAMES={
 human:{given:['Alric','Beren','Corin','Dunstan','Edric','Gerold','Harlan','Ivar','Joram','Keld','Maren','Nesta','Oswin','Perrin','Rowena','Sela','Tamsin','Ulric','Wynn','Ysolde'],
  givenM:['Alric','Beren','Corin','Dunstan','Edric','Gerold','Harlan','Ivar','Joram','Keld','Oswin','Perrin','Tamsin','Ulric'],
  givenF:['Aveline','Brienne','Celia','Damaris','Elowen','Isolde','Maren','Nesta','Rowena','Sela','Wynn','Ysolde'],
  family:['Ashdown','Barrowman','Carter','Fenwick','Fletcher','Frost','Harrow','Hollis','Lamb','Mercer','Millward','Orchard','Shepherd','Sutton','Thatcher','Weaver','Weller','Wickham']},
 elf:{given:['Aelrith','Eriwen','Faeniel','Iriel','Lorael','Mirael','Nimael','Saelith','Thaliel','Vaelin','Ysilith','Aerith'],
  givenM:['Aelrith','Eriandor','Faenion','Iriel','Lorael','Mirael','Saelith','Thaliel','Vaelin'],
  givenF:['Aerith','Eriwen','Faeniel','Loraeth','Nimiel','Saelwen','Thaliel','Ysilith'],
  family:['Aeliriel','Faenoril','Iriethwen','Loraeth','Nimloth','Saelanor','Thaladriel','Vaelithas']},
 dwarf:{given:['Balin','Bromdur','Drakki','Durin','Grimnar','Hargrim','Korgan','Morgrim','Orin','Thrain','Ulfgar','Varn'],
  givenM:['Balin','Bromdur','Drakki','Durin','Grimnar','Hargrim','Korgan','Morgrim','Thrain','Ulfgar','Varn'],
  givenF:['Brynja','Dagna','Frida','Grima','Helga','Kori','Thora','Vigdis'],
  family:['Stonebeard','Ironforge','Deepdelve','Grimbar','Coalhammer','Anvilmar','Goldvein','Rockfall','Barrowson']},
 orc:{given:['Brakka','Drogoth','Gorruk','Kragmash','Mogthar','Rukfang','Thok','Uruk','Vargash','Zagrom'],
  family:['Skullsplitter','Tuskfang','Ragash','Bloodmaw','Grimtusk','Ashfang','Kragmarr','Ironjaw']},
 halfling:{given:['Bilbin','Bramble','Clemmie','Daisy','Fennel','Hobson','Merribold','Pippin','Rosie','Tansy','Willow','Perrin'],
  givenM:['Bilbin','Bramble','Fennel','Hobson','Merribold','Pippin','Perrin'],
  givenF:['Clemmie','Daisy','Marigold','Rosie','Tansy','Willow'],
  family:['Underhill','Goodbarrow','Applebrook','Thistledown','Meadowfoot','Brownlock','Burrows','Fairbairn']}
};
// Fragment tables let a race's names extend past the fixed pools: four in ten given names and
// three in ten family names are composed, which turns a village of forty into forty distinct
// people instead of the same dozen recycled.
const PERSON_FRAGMENTS={
 human:{pre:['Ald','Bran','Cor','Ed','Gar','Hal','Jor','Kel','Mar','Os','Row','Sar','Tor','Wil','Wyn'],post:['ric','win','mund','ard','eth','an','en','ith','red','ley','is','ra'],famPre:['Ash','Bar','Fen','Har','Hol','Mer','Mill','Sut','Thatch','Weav'],famPost:['down','man','wick','field','ward','well','ford','wright','smith','by']},
 elf:{pre:['Ael','Eri','Fae','Iri','Lora','Mira','Nim','Sael','Thal','Vael','Ysil'],post:['rith','niel','loth','wen','dor','iel','wyn','anor','ith','eth'],famPre:['Ael','Fae','Iri','Lor','Nim','Sael','Thal','Vael'],famPost:['iel','wen','loth','anor','ithas','riel','oril']},
 dwarf:{pre:['Bal','Brom','Drak','Dur','Grim','Har','Kor','Mor','Thra','Ulf','Varn'],post:['in','dur','nar','grim','rik','gar','lin','mir','dis','rak'],famPre:['Stone','Iron','Deep','Grim','Coal','Anvil','Gold','Rock'],famPost:['beard','forge','delve','bar','hammer','mar','vein','fall']},
 orc:{pre:['Brak','Drog','Gor','Krag','Mog','Ruk','Thok','Uruk','Varg','Zag'],post:['ruk','mash','thar','fang','gash','gor','nak','rom','tusk','marr'],famPre:['Skull','Tusk','Blood','Grim','Ash','Iron','Bone','Rag'],famPost:['fang','maw','tusk','jaw','splitter','gash','mar','crusher']},
 halfling:{pre:['Bil','Bram','Clem','Dai','Fen','Hob','Merri','Pip','Ros','Tan','Wil','Per'],post:['bin','ble','mie','sy','nel','son','bold','pin','low','rin'],famPre:['Under','Good','Apple','Thistle','Meadow','Brown','Fair','Bramble'],famPost:['hill','barrow','brook','foot','burrow','meadow','lock','bairn']}
};
function surnameFor(r,race){
 const key=raceNameKey(race),set=PERSON_NAMES[key],frag=PERSON_FRAGMENTS[key];
 if(!set||!set.family)return '';
 if(frag&&r()<.3)return frag.famPre[Math.floor(Math.min(.999999,r())*frag.famPre.length)]+frag.famPost[Math.floor(Math.min(.999999,r())*frag.famPost.length)];
 return set.family[Math.floor(Math.min(.999999,r())*set.family.length)];
}
const SETTLEMENT_ROOTS=['Ash','Barrow','Briar','Crow','Dun','Elder','Fallow','Grey','Hollow','Iron','Kings','Moss','Raven','Stone','Thorn','West','Willow','Wyrm','Amber','Bitter','Black','Bramble','Bright','Cold','Copper','Cress','Dark','Deer','Elm','Ember','Fen','Flint','Fox','Gold','Granite','Hart','Haw','Heath','High','Holly','Honey','Kestrel','Lark','Lime','Long','Maple','Marsh','Mill','Mist','Moon','Nettle','North','Oak','Old','Otter','Pike','Pine','Reed','Rook','Rush','Salt','Shade','Silver','Sparrow','Spring','Stag','Star','Stony','Summer','Thistle','Vale','Water','Wheat','White','Wild','Wind','Wolf','Yew'];
const SETTLEMENT_END=['ford','holm','wick','stead','field','haven','watch','hollow','bridge','marsh','dale','vale','reach','gate','well','combe','hurst','thorpe','bury','cross','fell','gill','worth','wold','shaw','strand','cliff','moor','burn','side','bank'];
const SETTLEMENT_QUAL=['Grey','Thorn','Ash','Wild','Old','High','Low','Red','Black','White','Cold','Moss','Reed','Stone','Iron','Summer','Winter','Golden','Silver','Bitter','Green','Dun','Fen','Marsh','Long','Little','Great','Nether','Over','Upper'];
const SETTLEMENT_NOUN=['Market','Hold','Rest','Watch','Gate','Hollow','Reach','Cross','Ford','Mill','Yard','Hearth','Barrow','Tower','Haven','Field','Bastion','Anchor','Lantern','Cairn'];
function cultureStyle(culture){
 const c=String(culture||'').toLowerCase();
 if(c.includes('stone'))return 'dwarf';
 if(c.includes('green')||c.includes('veil'))return 'elf';
 if(c.includes('fen'))return 'orc';
 if(c.includes('hearth'))return 'halfling';
 return 'human';
}
// Names come in four grammatical shapes (qualifier+ending, root+ending, qualifier+noun,
// root's noun) and four culture flavourings, so a world of eight settlements does not read as
// eight variations of the same three syllables.
function makeName(r,kind,opts={}){
 const pick=arr=>arr[Math.floor(Math.min(.999999,r())*arr.length)];
 const person=PERSON_NAMES[kind];
 if(person){
  const pool=opts.gender==='woman'&&person.givenF?person.givenF:opts.gender==='man'&&person.givenM?person.givenM:person.given;
  const frag=PERSON_FRAGMENTS[kind];
  if(frag&&r()<.4)return pick(frag.pre)+pick(frag.post);
  return pick(pool);
 }
 if(opts.used&&!opts.used.has)opts.used=new Set(opts.used);
 let style=cultureStyle(opts.culture);
 if(opts.race&&r()<.3)style=raceNameKey(opts.race);
 const shape=()=>{
  if(style==='dwarf')return pick(SETTLEMENT_ROOTS)+pick(['delve','forge','hall','barrow','deep','grim','stone']);
  if(style==='elf')return pick(['Ael','Eri','Leth','Mira','Nim','Sael','Thal','Vael','Ysil','Lora','Faen','Iri','Elen','Aer'])+pick(['thas','lond','dor','wen','mar','vale','glen','dell','bryn','lor','sael','rion']);
  if(style==='orc')return pick(['Gor','Krag','Mog','Ruk','Thok','Urg','Varg','Zag','Brak','Drog'])+pick(['fang','mash','gash','tusk','grom','ruk','nak','thar','marr']);
  if(style==='halfling')return pick(['Bun','Clem','Daisy','Hob','Merry','Pip','Rose','Tansy','Willow','Perrin','Bramble','Fennel'])+pick(['foot','burrow','bottom','brook','barrow','hill','meadow','hole','well']);
  const roll=r();
  if(roll<.28)return pick(SETTLEMENT_QUAL)+pick(SETTLEMENT_END);
  if(roll<.54)return pick(SETTLEMENT_ROOTS)+pick(SETTLEMENT_END);
  if(roll<.78)return pick(SETTLEMENT_QUAL)+' '+pick(SETTLEMENT_NOUN);
  return pick(SETTLEMENT_ROOTS)+"'s "+pick(SETTLEMENT_NOUN);
 };
 for(let attempt=0;attempt<40;attempt++){
  const name=shape();
  if(!opts.used)return name;
  const key=name.toLowerCase();
  if(opts.used.has(key))continue;
  const root=key.split(/[\s']/)[0].slice(0,5);
  if([...opts.used].some(u=>u.startsWith(root)))continue;
  opts.used.add(key);
  return name;
 }
 const fallback=shape()+' '+Math.floor(r()*900+100);
 if(opts.used)opts.used.add(fallback.toLowerCase());
 return fallback;
}
function generate(seedText,W){
 const seed=hashSeed(seedText),r=rng(seed),H=Math.round(W*.65625),tiles=[];
 // Fractal terrain: a broad continental shape, ridged mountain belts, moisture that falls inland
 // from the sea and behind the ranges, and temperature falling with latitude and altitude.
 const fbm=(x,y,oct,base,field)=>{let amp=.5,freq=1,sum=0,norm=0;for(let o=0;o<oct;o++){sum+=amp*noise(x*freq,y*freq,a=>randAt(seed,a,0,field+o),base);norm+=amp;amp*=.55;freq*=2}return sum/norm};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const nx=x/(W-1)*2-1,ny=y/(H-1)*2-1,edge=Math.sqrt(nx*nx*.58+ny*ny*1.14);
  const ridge=1-Math.abs(fbm(x+57,y+91,3,Math.max(2,W/10),5)*2-1);
  const e=clamp(.56+(fbm(x,y,4,Math.max(3,W/6),1)-.5)*1.02+(ridge-.5)*.26-edge*.42,0,1);
  const latitude=clamp(Math.abs(ny)*.94+Math.max(0,edge-.7)*.4,0,1);
  const temp=clamp(.92-latitude*.7-e*.28+(randAt(seed,x,y,7)-.5)*.12,0,1);
  const seaBreeze=clamp(1-e*2.4,0,1);
  const moist=clamp(.38+(fbm(x+31,y+73,4,Math.max(3,W/6),3)-.5)*1.05+seaBreeze*.3+(.34-e)*.22-Math.max(0,temp-.78)*.35,0,1);
  const soil=clamp(.34+moist*.46+(randAt(seed,x,y,4)-.5)*.34,0,1);
  tiles.push({x,y,e,temp,moist,soil,terrain:'grass',river:false,lake:false,forest:false,resources:[],water:false});
 }
 const sorted=tiles.map(t=>t.e).sort((a,b)=>a-b),sea=sorted[Math.floor(sorted.length*.2)];
 const at=(x,y)=>x<0||y<0||x>=W||y>=H?null:tiles[y*W+x],land=t=>t&&!['deep','shallow'].includes(t.terrain);
 // Height above the shoreline, 0 at the water and 1 at the highest summit.
 for(const t of tiles)if(t.e>=sea)t.h=clamp((t.e-sea)/Math.max(.001,1-sea),0,1);
 for(const t of tiles){
  if(t.e<sea-.015)t.terrain='deep';else if(t.e<sea+.014)t.terrain='shallow';else if(t.e<sea+.036)t.terrain='coast';else t.terrain='grass';
 }
 // Rivers: springs rise in the high ground and each follows the steepest descent until it reaches
 // the sea or pools into a lake where the land around it has no lower ground left.
 const springs=tiles.filter(t=>land(t)&&(t.h||0)>.5).sort((a,b)=>(b.h||0)-(a.h||0));
 const want=Math.max(4,Math.floor(W/11)),chosen=[];
 for(const s of springs){if(chosen.length>=want)break;if(chosen.every(c=>Math.hypot(c.x-s.x,c.y-s.y)>W*.075))chosen.push(s)}
 for(const src of chosen){
  let cur=src,steps=0;const seen=new Set();
  while(cur&&steps++<W*3){
   if(seen.has(cur.y*W+cur.x))break;seen.add(cur.y*W+cur.x);
   if(cur.terrain==='deep'||cur.terrain==='shallow')break;
   cur.river=true;
   const nb=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].map(([dx,dy])=>at(cur.x+dx,cur.y+dy)).filter(n=>n&&n.e<=cur.e+.0005&&!seen.has(n.y*W+n.x));
   const next=nb.sort((a,b)=>a.e-b.e)[0];
   if(!next){
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
     const n=at(cur.x+dx,cur.y+dy);
     if(n&&land(n)&&n.e<=cur.e+.03){n.terrain='shallow';n.lake=true;n.river=false;n.resources.length=0}
    }
    break;
   }
   cur=next;
  }
 }
 // Biomes: height, temperature and moisture together, with floodplain soil along the rivers.
 for(const t of tiles){
  if(!land(t))continue;
  const riverside=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const n=at(t.x+dx,t.y+dy);return n&&n.river});
  if(t.h>.82||(t.h>.64&&t.temp<.24))t.terrain='peak';
  else if(t.h>.58)t.terrain='mountain';
  else if(t.h>.36)t.terrain='hills';
  else if(t.temp<.16)t.terrain='tundra';
  else if(t.moist>.8&&t.h<.14&&!riverside)t.terrain='swamp';
  else if(riverside&&t.soil>.3&&t.h<.38)t.terrain='fertile';
  else if(t.moist>.5&&t.soil>.36)t.terrain='forest';
  else if(t.soil>.6&&t.moist>.36)t.terrain='fertile';
  else if(t.moist<.3)t.terrain='steppe';
  else t.terrain='grass';
 }
 // Resource distributions. Ore runs in veins along the mountain belts rather than speckling the
 // rock at random, stone follows the same high ground, soil collects on the floodplains and
 // grazing on the dry grassland as well as the wet.
 for(const t of tiles){
  if(t.terrain==='forest'&&randAt(seed,t.x,t.y,11)<.9){t.forest=true;t.treeStock=20+t.moist*20;}
  if(land(t)){
   if(['mountain','peak'].includes(t.terrain)){
    const vein=noise(t.x,t.y,a=>randAt(seed,a,1,21),Math.max(3,W/9));
    if(vein>.54&&randAt(seed,t.x,t.y,12)<.6)t.resources.push(noise(t.x+13,t.y+7,a=>randAt(seed,a,1,22),Math.max(2,W/14))>.5?'iron ore':'copper ore');
    if(randAt(seed,t.x,t.y,14)<.28)t.resources.push('stone');
   }
   if(t.terrain==='hills'){
    if(randAt(seed,t.x,t.y,12)<.14)t.resources.push(noise(t.x,t.y,a=>randAt(seed,a,1,23),Math.max(2,W/12))>.55?'iron ore':'copper ore');
    if(randAt(seed,t.x,t.y,15)<.18)t.resources.push('stone');
   }
   if(t.terrain==='fertile')t.resources.push('fertile soil');
   if(['grass','fertile','steppe','swamp'].includes(t.terrain))t.resources.push('grazing');
  }
  // Fish belong to the water, which `land()` deliberately excludes: this rule sat inside the land
  // branch and so never placed a single fishing tile in any world.
  if(t.terrain==='shallow')t.resources.push('fish');
 }
 // Ore seams carry a grade and a finite but generous reserve: the richest rock goes first and
 // yields fall as a seam is worked out. Wildlife and bandit pressure are per tile as well.
 for(const t of tiles){
  t.road=false;t.banditRisk=0;
  if(t.resources.some(r=>r.includes('ore'))){t.oreCap=Math.round(70+randAt(seed,t.x,t.y,24)*130);t.oreGrade=+(.75+randAt(seed,t.x,t.y,25)*.6).toFixed(2);t.oreStock=t.oreCap}
  if(land(t)){
   const wild=t.forest?.3:['hills','mountain','peak','swamp','tundra'].includes(t.terrain)?.22:['steppe','grass'].includes(t.terrain)?.07:0;
   t.wildlife=wild?+(wild*(.6+randAt(seed,t.x,t.y,31))).toFixed(2):0;
  }else t.wildlife=0;
 }
 for(const t of tiles)if(land(t))t.water=!!(t.river||[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>{const n=at(t.x+dx,t.y+dy);return n&&(n.river||n.terrain==='shallow')}));
 // Guarantee minimum resource variety in rocky terrain.
 for(const ore of ['iron ore','copper ore'])if(!tiles.some(t=>t.resources.includes(ore))){const rock=tiles.filter(t=>land(t)&&['mountain','peak','hills'].includes(t.terrain)).sort((a,b)=>b.e-a.e)[0];if(rock)rock.resources.push(ore)}
 const candidate=tiles.filter(t=>land(t)&&!['mountain','peak'].includes(t.terrain)&&t.water);
 for(const t of candidate){let fert=0,food=0,wood=0;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const n=at(t.x+dx,t.y+dy);if(!n)continue;if(n.terrain==='fertile')fert++;if(['fertile','grass','forest','shallow','steppe'].includes(n.terrain))food++;if(n.forest)wood++}t.score=fert*2+food+wood;t.site=fert>=2&&food>=12}
 const targetSettlements=Math.max(6,Math.floor(W/8));
 let options=candidate.filter(t=>t.site).sort((a,b)=>b.score-a.score),sites=[];
 // Spread communities across the map, then relax spacing if suitable land is scarce.
 for(const t of options){if(sites.every(s=>Math.hypot(s.x-t.x,s.y-t.y)>W*.09))sites.push(t);if(sites.length>=targetSettlements)break}
 if(sites.length<targetSettlements)for(const t of candidate.slice().sort((a,b)=>b.score-a.score)){if(!sites.includes(t)&&sites.every(s=>Math.hypot(s.x-t.x,s.y-t.y)>W*.055))sites.push(t);if(sites.length>=targetSettlements)break}
 if(sites.length<targetSettlements)for(const t of candidate.slice().sort((a,b)=>b.score-a.score)){if(!sites.includes(t)&&sites.every(s=>Math.hypot(s.x-t.x,s.y-t.y)>3.5))sites.push(t);if(sites.length>=targetSettlements)break}
 const cultures=['Vale Folk','Greenveil Kin','Stonehall Clans','Redfen Clans','Hearthlings'];
 const races=['Human','Elf','Dwarf','Orc','Halfling'];
 const usedNames=new Set();
 const settlements=sites.map((t,i)=>{
  const sr=rng((seed^Math.imul(t.x+11,73856093)^Math.imul(t.y+19,19349663))>>>0),kind=i===0?'village':(i%4===3?'town':'hamlet');
  const culture=cultures[Math.floor(sr()*cultures.length)],race=races[Math.floor(sr()*races.length)];
  const name=makeName(sr,'settlement',{culture,race,used:usedNames});
  const population=kind==='town'?Math.floor(70+sr()*45):kind==='village'?Math.floor(35+sr()*38):Math.floor(16+sr()*25);
  return {id:'settlement-'+i,name,culture,dominantRace:race,kind,x:t.x,y:t.y,originX:t.x,originY:t.y,relocations:0,stageChanges:0,tradeIn:0,tradeOut:0,tradeValue:0,tradeInBy:{food:0,wood:0,stone:0,ore:0,produce:0},tradeOutBy:{food:0,wood:0,stone:0,ore:0,produce:0},market:{food:1,wood:1,stone:1,ore:1,planks:1,charcoal:1,cutStone:1,metalBars:1,tools:1,furniture:1,produce:1},population,initialPopulation:population,food:Math.round(population*(180+sr()*30)),wood:Math.round(population*.8),stone:Math.max(12,Math.round(population*.25)),ore:Math.round(sr()*8),planks:0,charcoal:0,cutStone:0,metalBars:0,tools:0,furniture:0,produce:0,goodsCapacity:Math.max(20,population*5),coin:Math.round(population*(2+sr()*4)),fields:Math.max(2,Math.round(population/12)),farmers:0,loggers:0,miners:0,craftspeople:0,traders:0,guards:0,dependants:0,people:[],businesses:[],foodShortageDays:0,foodShortageHistory:[],rationDays:0,starvationDeaths:0,immigrants:0,emigrants:0,history:[],siteScore:t.score};
 });
 // Settlement names are made unique inside the world by the generator itself.
 // Generate individuals and households, with essential labour weighted by local geography.
 const occupations=['farmer','farmer','farmer','farmer','farmer','logger','miner','craftsperson','craftsperson','trader','guard','labourer','healer','fisher'];
 let personId=0;
 for(const s of settlements){
  const local=at(s.x,s.y),near=tiles.filter(t=>Math.hypot(t.x-s.x,t.y-s.y)<=5);
  // Stone is quarryable ground, not a rare seam. Site choice scores farmland and woodland only, so
  // a town could be founded where not one stone tile lay inside its whole neighbourhood and never
  // raise masonry at all — and stone is only ever quarried by a mine, which needs a seam to exist.
  // Every site is now guaranteed an outcrop within reach of its own walls.
  if(!near.some(t=>t.resources.includes('stone'))){
   const reachable=near.filter(land);
   const outcrop=reachable.filter(t=>['hills','mountain','peak','steppe'].includes(t.terrain)).sort((a,b)=>b.e-a.e)[0]||reachable.sort((a,b)=>b.e-a.e)[0];
   if(outcrop)outcrop.resources.push('stone');
  }
  const hasForest=near.some(t=>t.forest),hasOre=near.some(t=>t.resources.some(x=>x.includes('ore'))),hasFish=near.some(t=>t.terrain==='shallow');
  s.housing=Math.ceil(s.population/3);
  s.housingCapacity=s.population+Math.max(4,Math.ceil(s.population*.16));
  s.granaryCapacity=granaryCapacityFor(s);s.goodsCapacity=Math.max(20,s.population*5);
  s.woodCapacity=Math.max(25,s.population*8);s.stoneCapacity=Math.max(20,s.population*4);s.oreCapacity=Math.max(10,s.population*2);
  s.births=0;s.naturalDeaths=0;s.foodSpoiled=0;s.foundedDay=1;s.annualFoodLedger={year:1,produced:0,consumed:0,spoiled:0,starvationDeaths:0,births:0};s.abandoned=false;s.foodWasted=0;s.woodUsed=0;s.woodProduced=0;s.birthRegister=[];s.deathRegister=[];s.immigrants=0;s.emigrants=0;s.netMigration=0;s.migrationEvents=[];s.annualMigration={year:1,in:0,out:0};s.migrationHistory=[];
  for(let i=0;i<s.population;i++){
   const pr=rng((seed^Math.imul(s.x+1,1597334677)^Math.imul(s.y+1,3812015801)^Math.imul(i+1,958282003))>>>0);
   const race=pr()<.68?s.dominantRace:races[Math.floor(pr()*races.length)];
   const gender=pr()<.5?'woman':'man';
   const name=makeName(pr,raceNameKey(race),{gender}),surname=surnameFor(pr,race);
   const profile=raceProfile(race);const age=Math.floor(pr()*Math.min(profile.lifeMax*.55,100));
   const dependant=age<profile.workStart||age>profile.workEnd;
   let occupation;
   if(dependant)occupation=age<profile.workStart?'child':'elder';
   else {
    const roll=i%14;
    if(roll<7)occupation='farmer';
    else if(roll===7)occupation=hasForest?'logger':'labourer';
    else if(roll===8)occupation=hasOre?'miner':'labourer';
    else if(roll<11)occupation='craftsperson';
    else if(roll===11)occupation='trader';
    else if(roll===12)occupation='guard';
    else if(roll===13&&hasFish)occupation='fisher';
    else occupation='labourer';
   }
   const p={id:'person-'+(++personId),name:name+' '+surname,race,age,ageDays:age*365+Math.floor(pr()*365),gender,occupation,alive:true,household:Math.floor(i/3),wealth:Math.floor(pr()*18),health:100,needs:{food:1},relationships:[],home:s.id,goal:pr()<.25?'save money':pr()<.5?'support family':pr()<.75?'improve standing':'stay safe'};
   s.people.push(p);
   if(dependant)s.dependants++;
   s[({farmer:'farmers',logger:'loggers',miner:'miners',craftsperson:'craftspeople',trader:'traders',guard:'guards'})[occupation]||'craftspeople']++;
  }
  s.fields=Math.max(2,Math.round(s.farmers*.65));
  // Businesses must match the settlement's local resource base. Missing inputs
  // are obtained through trade; do not invent a timber industry without woodland.
  s.businesses=[{name:'Common Granary',kind:'storage'},{name:'Market Stalls',kind:'market'}];
  if(hasForest)s.businesses.push({name:'Timber Yard',kind:'logging'});
  if(hasOre)s.businesses.push({name:'Local Mine',kind:'mine'});
  const hasStone=near.some(t=>t.resources.includes('stone'));
  if(hasStone)s.businesses.push({name:'Stoneworks',kind:'stonework'});
  if(hasForest||hasOre||hasStone)s.businesses.push({name:'Workshop',kind:'craft'});
  s.history.push(`Founded as a ${s.kind}; local strengths include ${local.terrain==='fertile'?'fertile soil':hasForest?'woodland':hasOre?'mineral prospects':'grazing land'}.`);
  s.specialisation=specialisationOf(s,tiles.filter(t=>Math.hypot(t.x-s.x,t.y-s.y)<=5));
  if(s.specialisation!=='mixed')s.history.push(`The settlement leans on its ${s.specialisation} for its living.`);
 }
 const checks=[
  {name:'Freshwater & viable settlement sites',ok:settlements.length>=3&&settlements.every(s=>at(s.x,s.y).water),detail:`${settlements.length} settlements placed beside freshwater access`},
  {name:'Food-producing land',ok:tiles.some(t=>t.terrain==='fertile')&&tiles.some(t=>t.resources.includes('grazing')),detail:`${tiles.filter(t=>t.terrain==='fertile').length} fertile tiles and grazing terrain`},
  {name:'Forest and timber potential',ok:tiles.some(t=>t.forest),detail:`${tiles.filter(t=>t.forest).length} forest tiles`},
  {name:'Mineral resources',ok:tiles.some(t=>t.resources.includes('iron ore'))&&tiles.some(t=>t.resources.includes('copper ore')),detail:'Iron and copper deposits are present'},
  {name:'Quarryable stone at every site',ok:settlements.every(s=>tiles.some(t=>t.resources.includes('stone')&&Math.hypot(t.x-s.x,t.y-s.y)<=5)),detail:'Every settlement has stone within its own neighbourhood'},
  {name:'Distinct generated names',ok:new Set(settlements.map(s=>s.name.toLowerCase())).size===settlements.length,detail:'Settlement names are unique in this world'},
  {name:'Generated population',ok:settlements.every(s=>s.people.length===s.population),detail:`${settlements.reduce((a,s)=>a+s.population,0)} named individuals generated`},
  {name:'Connected land mass',ok:connectedLand(tiles,W,H),detail:'Flood-fill checks the dominant traversable land region'}
 ];
 const w={seedText,seed,W,H,tiles,settlements,checks,day:1,events:[],settlementEvents:[],tradeEvents:[],migrationEvents:[],initial:null,nextPersonId:personId+1,selectedId:settlements[0]?.id||null,realms:[],wars:[],warEvents:[],warDeaths:0};
 foundRealms(w);
 return w;
}
function connectedLand(tiles,W,H){const land=t=>t&&!['deep','shallow'].includes(t.terrain),start=tiles.find(land);if(!start)return false;const seen=new Set([start.y*W+start.x]),q=[start];for(let i=0;i<q.length;i++){const t=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=t.x+dx,y=t.y+dy,idx=y*W+x,n=x>=0&&y>=0&&x<W&&y<H?tiles[idx]:null;if(land(n)&&!seen.has(idx)){seen.add(idx);q.push(n)}}}return seen.size>=tiles.filter(land).length*.7}
function log(type,text){const event={day:world.day,type,text};world.events.unshift(event);if(world.events.length>250)world.events.length=250;if(type==='settlement'){world.settlementEvents.unshift({...event});if(world.settlementEvents.length>2000)world.settlementEvents.length=2000}}
// A settlement's register is written when the event happens rather than read back from the
// household list, which is the only way a birth stays with the town it happened in after the
// resident moves away, and a death stays with the town the resident died in.
function markDead(s,p){
 p.alive=false;p.deathDay=world.day;
 (s.deathRegister||(s.deathRegister=[])).unshift({day:world.day,name:p.name});
}
function sendSurplusFood(source,amount){
 if(amount<=0||source.abandoned)return 0;
 const candidates=world.settlements.filter(t=>t!==source&&!t.abandoned&&t.people.some(p=>p.alive)&&grainCover(t,t.people.filter(p=>p.alive).length)<GRAIN.hungry&&Math.hypot(t.x-source.x,t.y-source.y)<=40).sort((a,b)=>a.food/Math.max(1,a.people.filter(p=>p.alive).length)-b.food/Math.max(1,b.people.filter(p=>p.alive).length));
 let remaining=amount,moved=0;
 for(const target of candidates){if(remaining<=0)break;const pop=target.people.filter(p=>p.alive).length,need=Math.max(0,grainUnits(target,GRAIN.comfortable,pop)-target.food),cap=Math.max(0,(target.granaryCapacity||pop*30)-target.food),qty=Math.min(remaining,need,cap,Math.max(150,Math.floor(source.traders||0)*75));if(qty<1)continue;source.food-=qty;target.food+=qty;remaining-=qty;moved+=qty;source.tradeOut+=qty;target.tradeIn+=qty;source.tradeOutBy.food=(source.tradeOutBy.food||0)+qty;target.tradeInBy.food=(target.tradeInBy.food||0)+qty;log('trade',`SURPLUS TRANSFER: ${source.name} sends ${Math.floor(qty)} excess food to ${target.name} before storage overflow. No payment or coins exchanged.`)}
 return moved;
}
function requestEmergencyFood(target){
 if(target.abandoned)return 0;
 const targetPop=target.people.filter(p=>p.alive).length;
 if(targetPop<1||grainCover(target,targetPop)>=GRAIN.pressure)return 0;
 const sources=world.settlements.filter(s=>s!==target&&!s.abandoned&&s.people.some(p=>p.alive)&&Math.hypot(s.x-target.x,s.y-target.y)<=40)
  .map(s=>({s,pop:s.people.filter(p=>p.alive).length}))
  .filter(x=>grainCover(x.s,x.pop)>GRAIN.share&&x.s.traders>0)
  .sort((a,b)=>Math.hypot(a.s.x-target.x,a.s.y-target.y)-Math.hypot(b.s.x-target.x,b.s.y-target.y));
 let moved=0;
 for(const {s,pop} of sources){
  if(grainCover(target,targetPop)>=GRAIN.hungry)break;
  const reserve=grainUnits(s,GRAIN.sendReserve,pop),capacity=Math.max(0,(target.granaryCapacity||targetPop*450)-target.food);
  const qty=Math.floor(Math.min(s.food-reserve,grainUnits(target,GRAIN.emergencyShipment,targetPop)-target.food,capacity,Math.max(150,s.traders*75)));
  if(qty<1)continue;
  s.food-=qty;target.food+=qty;moved+=qty;
  s.tradeOut=(s.tradeOut||0)+qty;target.tradeIn=(target.tradeIn||0)+qty;
  s.tradeOutBy=s.tradeOutBy||{};target.tradeInBy=target.tradeInBy||{};
  s.tradeOutBy.food=(s.tradeOutBy.food||0)+qty;target.tradeInBy.food=(target.tradeInBy.food||0)+qty;
  log('trade',`EMERGENCY FOOD SHIPMENT: ${s.name} sends ${qty} food to ${target.name} to reduce a food crisis. The shipment comes from real stores; no food is created.`);
 }
 return moved;
}
const FACILITIES={
 logging:{icon:'🪵',label:'Timber yards',name:'Timber Yard',cost:{wood:100},requires:t=>t.some(x=>x.forest||x.treeStock>3),reason:'nearby woodland'},
   mine:{icon:'⛏️',label:'Mines',name:'Mine',cost:{wood:5,stone:8},requires:t=>t.some(x=>x.resources.includes('stone'))||t.some(x=>x.resources.some(r=>r==='iron ore'||r==='copper ore')&&(x.oreStock===undefined||x.oreStock>0)),reason:'an ore deposit or a stone seam'},
 stonework:{icon:'🪨',label:'Stoneworks',name:'Stoneworks',cost:{wood:5,stone:8},requires:t=>t.some(x=>x.resources.includes('stone')),reason:'nearby stone'},
 craft:{icon:'🔨',label:'Workshops',name:'Workshop',cost:{wood:50},requires:t=>t.some(x=>x.forest||x.resources.includes('stone')||x.resources.some(r=>r.includes('ore'))),reason:'nearby industrial resources'},
 // A smelter can be sited on stockpiled ore as well as on a live deposit: a settlement that
 // has already mined its ore into storage still has something to smelt.
 smelter:{icon:'🔥',label:'Smelters',name:'Smelter',cost:{stone:100},requires:(t,s)=>t.some(x=>x.resources.some(r=>r==='iron ore'||r==='copper ore'))||(!!s&&(Number(s.ore)||0)>=20),reason:'an ore deposit or stockpiled ore'},
 blacksmith:{icon:'⚒️',label:'Smithies',name:'Smithy',cost:{stone:60,metalBars:2},requires:t=>true,reason:'a workshop and metalworking inputs'},
 furniture:{icon:'🪑',label:'Furniture workshops',name:'Furniture Workshop',cost:{wood:50},requires:t=>true,reason:'a workshop and planks'},
 charcoal:{icon:'⚫',label:'Charcoal kilns',name:'Charcoal Kiln',cost:{wood:6,stone:3},requires:t=>t.some(x=>x.forest||x.treeStock>3),reason:'nearby woodland'},
 granary:{icon:'🌾',label:'Granaries',name:'Granary',cost:{wood:50},requires:t=>true,reason:'available building materials'},
 market:{icon:'🏪',label:'Markets',name:'Market',cost:{wood:75},requires:t=>true,reason:'available building materials'},
 housing:{icon:'🏠',label:'Homes',name:'House',cost:{wood:50},requires:t=>true,reason:'available building materials'}
};
function nearbyTiles(s){return world.tiles.filter(t=>Math.hypot(t.x-s.x,t.y-s.y)<=5)}
function facilityCount(s,kind){return (s.businesses||[]).filter(b=>b.kind===kind).length}
function haveFor(s,k){return k==='stone'?(Number(s.stone)||0)+(Number(s.cutStone)||0):k==='metalBars'?(Number(s.metalBars)||0)+(Number(s.ore)||0)/6:(Number(s[k])||0)}
function buildFacility(settlementId,kind,nearArg){
 const s=world.settlements.find(x=>x.id===settlementId),f=FACILITIES[kind];
 if(!s||!f||s.abandoned||!s.people.some(p=>p.alive))return {ok:false,reason:'The settlement is abandoned or unavailable.'};
 const near=nearArg||nearbyTiles(s);if(!f.requires(near,s))return {ok:false,reason:`Cannot build ${f.name}: this site lacks ${f.reason}.`};
 // Granaries are plural by nature: a town that fills its store raises another one.
 if(facilityCount(s,kind)>=1&&kind!=='granary')return {ok:false,reason:`${s.name} already has a ${f.name}.`};
  // Dressed stone is masonry too, and a bloomery can burn six loads of ore into the iron an anvil
 // needs, so a mining town without a smelter can still raise a smithy.
 const missing=Object.entries(f.cost).filter(([k,v])=>haveFor(s,k)<v);
 if(missing.length)return {ok:false,reason:`Cannot build ${f.name}; needs ${missing.map(([k,v])=>`${v} ${k}, has ${Math.floor(haveFor(s,k))}`).join(', ')}.`};
 for(const [k,v] of Object.entries(f.cost)){
  if(k==='stone'){const fromStone=Math.min(Number(s.stone)||0,v);s.stone-=fromStone;s.cutStone=(Number(s.cutStone)||0)-(v-fromStone)}
  else if(k==='metalBars'){const fromBars=Math.min(Number(s.metalBars)||0,v);s.metalBars=Math.max(0,(Number(s.metalBars)||0)-v);s.ore=Math.max(0,(Number(s.ore)||0)-(v-fromBars)*6)}
  else s[k]=haveFor(s,k)-v;
 }
 s.businesses=s.businesses||[];s.businesses.push({id:`building-${s.id}-${kind}-${world.day}`,name:f.name,kind,constructedDay:world.day,constructionCost:{...f.cost},operational:true});
 s.history.push(`Day ${world.day}: constructed ${f.name}; materials consumed: ${Object.entries(f.cost).map(([k,v])=>`${v} ${k}`).join(', ')}.`);
 log('trade',`CONSTRUCTION: ${s.name} built a ${f.name}. Materials consumed: ${Object.entries(f.cost).map(([k,v])=>`${v} ${k}`).join(', ')}.`);
 return {ok:true,reason:`Built ${f.name}. Construction materials were deducted from storage.`};
}
// A granary is the difference between a bad harvest and a famine. Storage used to be a flat four
// hundred and fifty days per resident whatever a settlement had built, so the granary in the
// investment list raised a ceiling nothing ever reached. A town without one can hold a season and
// a little more — much less than that starves between harvests — and each granary adds another
// hundred and twenty-five days per resident, which is what lets it carry a surplus through a bad
// year instead of watching it rot.
// Grain is measured in days of cover, and only here. Shipping it away, buying it, storing it,
// rationing it, pricing it and worrying about it all read their thresholds from this one table, so
// two rules cannot land on the same number by accident. The shipping line is derived from the
// hunger line rather than typed beside it: in 13.20 both were written as pop x 120, so a town with a
// neighbour to feed was shipped onto the farming sweep's own trigger and held there, and two seeds
// lost their forges to a margin that had already been given away.
const GRAIN={
 perHeadPerDay:2,          // a resident eats two units a day
 hungry:60,                // below this many days the farming sweep calls the town hungry
 pressure:45,              // below this the labour rotation pulls a worker back to the fields
 comfortable:90,           // above this, sustained, farmers are released to industry
 working:22.5,             // enough cover to staff the industrial chain from a standing start
 share:3,                  // days a donor must hold to be asked for an emergency shipment
 priceZero:30,             // cover at which grain stops fetching an urgency premium
 emergencyShipment:15,     // the most one emergency shipment is asked to move, in days
 dispersal:3,              // cover a treeless town's people need to find where they resettle
 migrationFloor:3,         // cover a town needs before strangers move to it voluntarily
 scoreWeight:3.7,          // how heavily migration weighs cover against work, in days
 // The second kitchen: gardens and roots, the shore, and the herds on the near grazing. It is a crop
 // now, not a trickle: harvested at the same season as the grain, kept in its own store, spoiled
 // faster than grain, and bought and sold by towns that have too much or too little of it. Its year
 // is drawn separately from the grain harvest, so a poor grain season takes the bread and leaves the
 // rest. The number is the share of a year's need the second kitchen can grow at full ground.
 secondary:.12,
 produceDays:60,   // a town stores at most sixty days of roots, meat and fish
 produceSpoil:.55, // roots, meat and fish keep about half a year, not the year grain keeps
 messengerRange:40,       // how far a hungry town's messenger will ride for grain
 emigrateHealth:55,       // a resident this healthy can leave a famine town; the weaker must stay
};
GRAIN.keep=GRAIN.hungry+10;        // seventy days: a granary ships only what stands above this
GRAIN.sendReserve=GRAIN.hungry-10; // fifty days: the floor a donor keeps when a town is starving
// The margin is structural, not remembered. If anyone ever sets the keep line at or below the hunger
// line, the page fails at load instead of quietly shipping towns onto the trigger again.
if(!(GRAIN.keep>GRAIN.hungry))throw new Error('GRAIN.keep must stand above GRAIN.hungry');
if(!(GRAIN.sendReserve<GRAIN.hungry))throw new Error('GRAIN.sendReserve must stand below GRAIN.hungry');
// The declaration happens at the harvest check and is reported as a harvest shortfall: a town whose
// own store and fields cannot carry its people to the next harvest. It is not a claim that anyone
// is hungry — over two centuries, none of 17,872 declared settlement-days was a day of short
// rations or of an empty bowl — so the identifiers keep the historical word and the interface does
// not use it. These three functions are the whole of what follows a declaration: a messenger, a
// sale, an emigration, and a recovery when the store is whole again.
function declareFamine(s,pop,cover,outlook){
 s.famineDays=1;s.famineDeaths=s.famineDeaths||0;
 s.famineStartedDay=world.day;s.famineCount=(s.famineCount||0)+1;world.famines=(world.famines||0)+1;
 s.history.push(`Day ${world.day}: the harvest is in with ${Math.floor(s.food)} grain and ${Math.floor(s.produce||0)} roots — ${Math.floor(cover)} days of food, and a year that expects ${Math.round((outlook||0)*100)}% of what ${pop} residents eat. Harvest shortfall declared.`);
 log('food',`HARVEST SHORTFALL — ${s.name} brings in its harvest and cannot feed ${pop} residents to the next one (${Math.floor(cover)} days in store). A messenger rides out for grain.`);
 const shipped=messengerRelief(s,pop);
 if(shipped<=0)famineEmigration(s,pop);
 return shipped;
}
function endFamine(s){
 s.history.push(`Day ${world.day}: the harvest shortfall ends after ${s.famineDays} days; ${s.famineDeaths||0} residents were buried.`);
 log('food',`The harvest shortfall in ${s.name} is over after ${s.famineDays} days; ${s.famineDeaths||0} residents died of hunger.`);
 s.famineDays=0;
}
// The messenger goes to the nearest town with grain to spare, and buys what it can carry. The town
// pays in tools and worked timber if it has any; a town with nothing to give is still fed, because a
// neighbour does not watch a village starve over a price.
function messengerRelief(s,pop){
 const wanted=Math.max(1,Math.ceil((1-(s.famineOutlook||0))*pop*GRAIN.perHeadPerDay*365));
 const sources=world.settlements.filter(t=>t!==s&&!t.abandoned&&t.people.some(p=>p.alive)&&(t.traders||0)>0&&Math.hypot(t.x-s.x,t.y-s.y)<=GRAIN.messengerRange)
  .map(t=>({t,tp:t.people.filter(p=>p.alive).length}))
  .filter(x=>grainCover(x.t,x.tp)>GRAIN.comfortable)
  .sort((a,b)=>Math.hypot(a.t.x-s.x,a.t.y-s.y)-Math.hypot(b.t.x-s.x,b.t.y-s.y));
 let shipped=0;
 for(const {t,tp} of sources){
  if(shipped>=wanted)break;
  const reserve=grainUnits(t,GRAIN.sendReserve,tp),capacity=Math.max(0,(s.granaryCapacity||grainUnits(s,225,pop))-s.food);
  const qty=Math.floor(Math.min(t.food-reserve,wanted-shipped,capacity,Math.max(150,(t.traders||0)*75)));
  if(qty<1)continue;
  t.food-=qty;s.food+=qty;shipped+=qty;
  t.tradeOut=(t.tradeOut||0)+qty;s.tradeIn=(s.tradeIn||0)+qty;
  t.tradeOutBy=t.tradeOutBy||{};s.tradeInBy=s.tradeInBy||{};
  t.tradeOutBy.food=(t.tradeOutBy.food||0)+qty;s.tradeInBy.food=(s.tradeInBy.food||0)+qty;
  const payTools=Math.min(Math.floor((s.tools||0)*.5),Math.ceil(qty/40));
  const payPlanks=Math.min(Math.floor((s.planks||0)*.4),Math.ceil(qty/60));
  if(payTools>0){s.tools-=payTools;t.tools=(t.tools||0)+payTools;s.tradeOutBy.tools=(s.tradeOutBy.tools||0)+payTools;t.tradeInBy.tools=(t.tradeInBy.tools||0)+payTools;}
  if(payPlanks>0){s.planks-=payPlanks;t.planks=(t.planks||0)+payPlanks;s.tradeOutBy.planks=(s.tradeOutBy.planks||0)+payPlanks;t.tradeInBy.planks=(t.tradeInBy.planks||0)+payPlanks;}
  const paid=payTools+payPlanks>0?`paid with ${payTools?`${payTools} tools`:''}${payTools&&payPlanks?' and ':''}${payPlanks?`${payPlanks} planks`:''}`:'given in kind, as the town had nothing to trade';
  s.history.push(`Day ${world.day}: a messenger reaches ${t.name}; ${Math.floor(qty)} grain comes back, ${paid}.`);
  log('trade',`MESSENGER: ${t.name} sends ${Math.floor(qty)} grain to ${s.name}, which cannot feed itself, ${paid}.`);
 }
 if(shipped<=0)log('trade',`${s.name} sends messengers for grain and finds none within reach; every neighbour is holding what it has.`);
 return shipped;
}
// When nobody has grain to sell, the strongest leave. The town keeps its children, its elders and its
// sick, and it is those the famine takes.
function famineEmigration(s,pop){
 const healthy=s.people.filter(p=>p.alive&&isWorkingAge(p)&&(p.health||100)>=GRAIN.emigrateHealth).sort((a,b)=>(b.health||100)-(a.health||100));
 if(!healthy.length)return 0;
 const destinations=world.settlements.filter(t=>t!==s&&!t.abandoned&&t.people.some(p=>p.alive)&&t.population<t.housingCapacity&&foodCover(t)>GRAIN.migrationFloor)
  .sort((a,b)=>foodCover(b)-foodCover(a));
 if(!destinations.length){log('people',`${s.name} has no food and no neighbour with room to take its people; the healthiest stay and wait for the next harvest.`);return 0}
 const dest=destinations[0],room=Math.max(0,dest.housingCapacity-dest.population);
 const leaving=healthy.slice(0,Math.min(healthy.length,room,Math.max(1,Math.floor(pop*.3))));
 let moved=0;
 for(const migrant of leaving){
  const idx=s.people.indexOf(migrant);if(idx<0)continue;
  s.people.splice(idx,1);migrant.home=dest.id;migrant.household=Math.floor(dest.people.length/3);
  s.population--;s.emigrants=(s.emigrants||0)+1;s.netMigration=(s.netMigration||0)-1;s.annualMigration=s.annualMigration||{year:Math.ceil(world.day/365),in:0,out:0};s.annualMigration.out++;
  dest.people.push(migrant);dest.population++;dest.immigrants=(dest.immigrants||0)+1;dest.netMigration=(dest.netMigration||0)+1;dest.annualMigration=dest.annualMigration||{year:Math.ceil(world.day/365),in:0,out:0};dest.annualMigration.in++;
  const me={day:world.day,person:migrant.id,name:migrant.name,occupation:migrant.occupation,from:s.id,to:dest.id,reason:'harvest shortfall: the healthiest leave for food'};
  world.migrationEvents=world.migrationEvents||[];world.migrationEvents.unshift(me);s.migrationEvents=s.migrationEvents||[];s.migrationEvents.push(me);dest.migrationEvents=dest.migrationEvents||[];dest.migrationEvents.push(me);
  moved++;
 }
 if(moved)log('people',`MIGRATION: ${moved} of ${s.name}'s healthiest residents leave for ${dest.name}, where there is food and room. Those too weak to travel stay behind to face the year.`);
 return moved;
}
// Days of grain in store at two units a head a day.
function grainCover(s,pop){const head=Math.max(0,pop===undefined?(s.population||0):pop);return Math.max(0,Number(s.food)||0)/Math.max(1,head*GRAIN.perHeadPerDay)}
// Days of food in store, grain plus the second harvest. Grain is what a town ships, sells and saves as
// seed; food is what its people actually eat, and the rules about hunger have to read the second one.
function foodCover(s,pop){const head=Math.max(0,pop===undefined?(s.population||0):pop);return (Math.max(0,Number(s.food)||0)+Math.max(0,Number(s.produce)||0))/Math.max(1,head*GRAIN.perHeadPerDay)}
// The same reserve as a stock: the units a town of this size holds after a given number of days.
function grainUnits(s,days,pop){const head=Math.max(0,pop===undefined?(s.population||0):pop);return head*GRAIN.perHeadPerDay*days}
function granaryCapacityFor(s){
 const pop=Math.max(0,s.population||0);
 return Math.max(180,pop*210)+Math.max(0,facilityCount(s,'granary'))*Math.max(0,pop)*250;
}
// A house holds ten units of furniture and loses a quarter of what it holds a year to wear, so
// replacement is proportional to the stock rather than a flat claim per house. A flat twelve units a
// house a year wrote a full house off every ten months: no town could ever furnish itself, and its
// joiners were being asked for a chair a month per household. A house also buys to fill itself a
// piece at a time, which is how a new house gets furnished at all.
const FURNITURE_WEAR=1-Math.pow(.75,1/365);
function householdFurnitureNeed(s,houseCount){
 const held=Math.max(0,Number(s.houseFurniture)||0),room=Math.max(0,houseCount*10-held);
 return Math.min(room,held*FURNITURE_WEAR+room/365);
}
function autonomousInvestment(s,near){
 if(s.abandoned||s.people.filter(p=>p.alive).length<5||world.day%15!==0)return;
 const pop=s.people.filter(p=>p.alive).length,alive=s.people.filter(p=>p.alive),craft=alive.filter(p=>p.occupation==='craftsperson').length,farmers=alive.filter(p=>p.occupation==='farmer').length,loggers=alive.filter(p=>p.occupation==='logger').length,miners=alive.filter(p=>p.occupation==='miner').length;
 // `deposit` is a mineable seam; `ore` also counts what has already been mined into storage,
 // so a settlement with a stockpile but a worked-out seam can still build a smelter.
 const has=k=>facilityCount(s,k)>0,forest=near.some(t=>t.forest||t.treeStock>3),deposit=near.some(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore')&&(t.oreStock===undefined||t.oreStock>0)),ore=deposit||(Number(s.ore)||0)>=20,stone=near.some(t=>t.resources.includes('stone'));
 // Priority reflects survival and bottlenecks. Resource-rich settlements build an
 // industrial chain in dependency order instead of spending every surplus on markets.
 const choices=[];
 if(forest&&loggers>0&&!has('logging'))choices.push('logging');
 // A viable ore-and-wood site gets first refusal on its industrial prerequisites.
 if(pop>=80&&ore&&forest&&!has('logging')&&s.wood>=100)choices.push('logging');
 if(pop>=80&&(deposit||stone)&&!has('mine')&&s.wood>=5&&s.stone>=8)choices.push('mine');
 if(pop>=12&&!has('charcoal')&&s.wood>=6&&s.stone>=3&&(forest||s.wood>=pop*.08))choices.push('charcoal');
 // Do not let routine civic investment continually outrank the industrial chain.
 if(pop>=8&&!has('market')&&s.wood>=75)choices.push('market');
 // Storage is a building, not a constant: a settlement that is filling its granaries raises
 // another, and one that has just eaten its last sack raises its first. Up to about two years'
 // grain for a town of its size, so a large surplus goes into timber and smithies again.
 const granaryLimit=Math.max(1,Math.ceil(pop/250));
 if(farmers>0&&facilityCount(s,'granary')<granaryLimit&&(s.food>=granaryCapacityFor(s)*.9||s.food<pop*8))choices.push('granary');
 if(forest&&craft>0&&has('logging')&&!has('craft')&&s.wood>=10&&s.stone>=4)choices.push('craft');
 if(!has('charcoal')&&s.wood>=6&&s.stone>=3&&(forest||s.wood>=pop*.08))choices.push('charcoal');
 // Build the mine before requiring miners; workers can only be assigned once it exists.
 // A site with stone and no ore still has a quarry to open: the mine works masonry as well as metal.
 if((deposit||stone)&&pop>=12&&!has('mine')&&s.wood>=5&&s.stone>=8)choices.push('mine');
 if(stone&&has('mine')&&!has('stonework')&&s.wood>=5&&s.stone>=8)choices.push('stonework');
 // Smelter construction costs 100 stone; the old 12-stone gate silently failed at build time.
 if(ore&&has('mine')&&has('charcoal')&&!has('smelter')&&s.stone>=100)choices.push('smelter');
 // A smithy needs masonry and an anvil's worth of iron. A town that buys its iron from a caravan
 // can raise one without smelting on site, so the world is not limited to one smithy per smelter.
 if(pop>=30&&!has('blacksmith'))choices.push('blacksmith');
 if(craft>0&&has('craft')&&!has('furniture')&&s.wood>=50)choices.push('furniture');
 if(craft>0&&has('craft')&&pop>s.housingCapacity-1&&s.wood>=10&&s.planks>=4)choices.push('housing');
 // Keep a small food reserve before non-essential investment.
 const industrial=['mine','charcoal','smelter','blacksmith','stonework','craft'];
 // Walk the priority list rather than committing to the first candidate whose gate
 // passes. The gates are affordability estimates, and the first one is often a project
 // the settlement cannot actually pay for; returning there blocked every later project
 // in the list for the rest of the world's history.
 let chosen=null;
 for(const k of choices){
  if(!(['logging','mine','granary'].includes(k)||(industrial.includes(k)?s.food>=pop*30:s.food>=pop*2)))continue;
  const f=FACILITIES[k];
  // Pre-filter on the real requirement and cost so a long candidate list costs no tile scans.
  if(!f||(has(k)&&k!=='granary')||!f.requires(near,s))continue;
  if(Object.entries(f.cost).some(([key,v])=>haveFor(s,key)<v))continue;
  if(buildFacility(s.id,k,near).ok){chosen=k;break;}
 }
 if(!chosen)return;
 const b=s.businesses[s.businesses.length-1];b.autonomous=true;
 if(chosen==='granary')s.granaryCapacity=granaryCapacityFor(s);
 if(chosen==='housing')s.housingCapacity=(s.housingCapacity||pop)+Math.max(4,Math.ceil(pop*.2));
 log('settlement',`LOCAL INVESTMENT: ${s.name}'s residents chose to build ${FACILITIES[chosen].name} because local conditions and available materials made it a priority.`);
}
function migrationProfessionAssessment(target,person){const alive=target.people.filter(p=>p.alive),job=person.occupation||'resident',same=alive.filter(p=>p.occupation===job).length;let needed=false;if(job==='farmer')needed=same<Math.max(3,alive.length*.24);else if(job==='logger')needed=nearbyTiles(target).some(t=>t.forest)&&same<Math.max(2,alive.length*.10);else if(job==='miner')needed=nearbyTiles(target).some(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore'))&&same<Math.max(2,alive.length*.08);else if(job==='craftsperson')needed=same<Math.max(2,alive.length*.12);else if(job==='trader')needed=same<Math.max(1,alive.length*.06);else needed=same<Math.max(2,alive.length*.08);return {needed,job,same};}
// Cached local neighbourhoods keep long world-history runs from rescanning every tile for every settlement every day.
const neighbourhoodCache=new Map();
function nearbyTilesFor(s,radius=5){
 const key=`${world.W}x${world.H}:${s.x},${s.y}:r${radius}`;
 if(neighbourhoodCache.has(key))return neighbourhoodCache.get(key);
 const out=[];for(let y=Math.max(0,s.y-radius);y<=Math.min(world.H-1,s.y+radius);y++)for(let x=Math.max(0,s.x-radius);x<=Math.min(world.W-1,s.x+radius);x++){
  if(Math.hypot(x-s.x,y-s.y)<=radius)out.push(world.tiles[y*world.W+x]);
 }
 neighbourhoodCache.set(key,out);return out;
}
// ---- Travel, roads, danger, disease and regional character ---------------------
// Route cost follows the ground: paved track is quick, ranges are slow, open water needs boats.
function tileTravelCost(t,ignoreRoad){
 if(!t)return 999;
 if(t.road&&!ignoreRoad)return .42;
 if(t.river)return .8;
 if(t.terrain==='deep')return 6;
 if(t.terrain==='shallow')return 4;
 if(t.terrain==='grass'||t.terrain==='fertile')return 1;
 if(t.terrain==='steppe')return 1.1;
 if(t.terrain==='coast')return 1.15;
 if(t.terrain==='forest')return 1.45;
 if(t.terrain==='tundra')return 1.6;
 if(t.terrain==='hills')return 1.9;
 if(t.terrain==='swamp')return 2.1;
 if(t.terrain==='mountain')return 3.2;
 if(t.terrain==='peak')return 5;
 return 1;
}
const isLandTile=t=>!!t&&t.terrain!=='deep'&&t.terrain!=='shallow';
function specialisationOf(s,nearArg){
 const near=nearArg||nearbyTilesFor(s,5);
 const count=f=>near.filter(f).length;
   const scores={farming:count(t=>t.terrain==='fertile')*2,pastoral:count(t=>t.terrain==='steppe'||(t.terrain==='grass'&&t.resources.includes('grazing'))),
   fishing:count(t=>t.terrain==='shallow')*1.7,forestry:count(t=>t.forest),
   mining:count(t=>t.resources.some(r=>r.includes('ore')))*2};
  const ranked=Object.entries(scores).sort((a,b)=>b[1]-a[1]);
  const best=ranked[0],second=ranked[1];
  return best&&best[1]>=3&&best[1]>=second[1]*1.15?best[0]:'mixed';
}
// Shortest safe-ish path between every pair of settlements, recomputed when the road network or
// the settlements change. Costs include terrain, roads, rivers and water crossings.
// One full-map Dijkstra. `ignoreRoad` plans the corridor over the bare ground: a planned line that
// wanders onto other people's roads is not a road this pair has built.
function dijkstraFrom(w,start,ignoreRoad){
 const W=w.W,H=w.H;
 const dist=new Float64Array(W*H).fill(Infinity),prev=new Int32Array(W*H).fill(-1),done=new Uint8Array(W*H),heap=[];
 const push=(d,i)=>{heap.push([d,i]);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(heap[p][0]<=heap[c][0])break;const tmp=heap[p];heap[p]=heap[c];heap[c]=tmp;c=p}};
 const popHeap=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){const l=2*c+1,r=l+1;let m=c;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===c)break;const tmp=heap[m];heap[m]=heap[c];heap[c]=tmp;c=m}}return top};
 dist[start]=0;push(0,start);
 while(heap.length){
  const item=popHeap(),d=item[0],i=item[1];
  if(done[i])continue;done[i]=1;
  const x=i%W,y=(i-x)/W;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy;
   if(nx<0||ny<0||nx>=W||ny>=H)continue;
   const j=ny*W+nx,t=w.tiles[j];
   if(!t)continue;
   // Safest and shortest: travellers pay a premium for bandit country and dangerous wilds.
   const nd=d+tileTravelCost(t,ignoreRoad)+(t.banditRisk||0)*1.5+(t.wildlife||0)*.4;
   if(nd<dist[j]-1e-9){dist[j]=nd;prev[j]=i;push(nd,j)}
  }
 }
 return {dist,prev};
}
function pathBefore(prev,start,target){
 const path=[];let cur=target;
 while(cur!==-1&&cur!==start){path.push(cur);cur=prev[cur]}
 if(cur!==start)return null;
 path.push(start);path.reverse();return path;
}
function ensureRoutes(force){
 const w=world;
 if(!force&&w.routes&&w.routesDay&&w.day-w.routesDay<180)return;
 const alive=w.settlements.filter(s=>s.people.some(p=>p.alive));
 const routes=[];
 for(const src of alive){
  const start=src.y*w.W+src.x;
  // `travel` is the road-aware journey used for trade; `plan` is the corridor the pair would pave.
  const travel=dijkstraFrom(w,start,false),plan=dijkstraFrom(w,start,true);
  for(const dst of alive){
   if(dst.id<=src.id)continue;
   const target=dst.y*w.W+dst.x;
   if(!isFinite(travel.dist[target]))continue;
   const path=pathBefore(travel.prev,start,target);
   if(!path)continue;
   const corridor=(isFinite(plan.dist[target])&&pathBefore(plan.prev,start,target))||path;
   const danger=path.reduce((a,i)=>a+(w.tiles[i].wildlife||0)*(w.tiles[i].road?.4:1)+(w.tiles[i].banditRisk||0),0)/Math.max(1,path.length);
   const landPath=corridor.filter(i=>isLandTile(w.tiles[i]));
   routes.push({key:src.id+'|'+dst.id,a:src.id,b:dst.id,cost:travel.dist[target],danger,path,corridor,landCount:landPath.length,
    paved:landPath.every(i=>w.tiles[i].road)});
  }
 }
 w.routes=routes;w.routesDay=w.day;
 if(!w.roadProjects)w.roadProjects={};
}
function routeFor(a,b){
 ensureRoutes(false);
 const key=a.id<b.id?a.id+'|'+b.id:b.id+'|'+a.id;
 return (world.routes||[]).find(r=>r.key===key);
}
// Towns pool masonry to pave the tracks they use most. Stone above the local building reserve is
// contributed by both ends until the whole path is laid.
function buildRoads(){
 const w=world;
 if(w.day%30!==0)return;
 ensureRoutes(false);
 if(!w.roadProjects)w.roadProjects={};
 for(const s of w.settlements){
  if(s.abandoned||!s.people.some(p=>p.alive))continue;
  // Every corridor this town is an end of, with its remaining bare-ground tiles ordered from the
  // town outwards.
  const work=(w.routes||[]).filter(r=>(r.a===s.id||r.b===s.id)&&!r.paved)
   .map(r=>({r,gaps:(r.corridor||r.path).filter(i=>isLandTile(w.tiles[i])&&!w.tiles[i].road)
     .sort((i,j)=>Math.hypot(w.tiles[i].x-s.x,w.tiles[i].y-s.y)-Math.hypot(w.tiles[j].x-s.x,w.tiles[j].y-s.y))}))
   .filter(x=>x.gaps.length);
  if(!work.length)continue;
  // One project at a time, so the stone finishes a stretch instead of an eighth of eight of them.
  work.sort((a,b)=>a.gaps.length-b.gaps.length);
  const {r,gaps}=work[0];
  const proj=w.roadProjects[r.key]||(w.roadProjects[r.key]={stone:0});
  const reserve=Math.max(15,s.population*.2);
  const give=Math.min(Math.max(0,s.stone-reserve)*.45,10);
  if(give<2.2)continue;
  const laid=Math.min(gaps.length,Math.floor(give/2.2));
  for(let k=0;k<laid;k++)w.tiles[gaps[k]].road=true;
  s.stone-=laid*2.2;proj.stone+=laid*2.2;
  if(laid>=gaps.length){
   const a=w.settlements.find(x=>x.id===r.a),b=w.settlements.find(x=>x.id===r.b);
   r.paved=true;
   w.roadsBuilt=(w.roadsBuilt||0)+1;
   log('settlement',`ROAD COMPLETED: ${a?a.name:'a town'} and ${b?b.name:'a town'} finish paving their track; the journey between them is quicker and safer.`);
   w.routesDay=0;
  }
 }
}
function worldUpkeep(w){
 // Banditry fades where guards patrol and lingers in the wilds.
 if(w.day%30===0){
  for(const t of w.tiles)if(t.banditRisk)t.banditRisk=Math.max(0,+(t.banditRisk*.9).toFixed(3));
  for(const s of w.settlements){
   if(s.abandoned||!(s.guards>0))continue;
   for(const t of nearbyTilesFor(s,5))if(t.banditRisk)t.banditRisk=+(t.banditRisk*.55).toFixed(3);
  }
  buildRoads();
 }
 if(w.day%15!==0)return;
 for(const s of w.settlements){
  if(s.abandoned||!s.people.some(p=>p.alive))continue;
  const alive=s.people.filter(p=>p.alive);
  // Dangerous wildlife in the surrounding wilds takes a resident now and then.
  const wild=nearbyTilesFor(s,5).reduce((a,t)=>a+(t.wildlife||0),0);
  if(wild>0&&randAt(w.seed,s.x,s.y,w.day+3)<wild*.0002){
   const victim=alive[Math.floor(Math.min(.999999,randAt(w.seed,s.x+11,s.y,w.day,44))*alive.length)];
   if(victim){markDead(s,victim);s.population--;s.wildlifeDeaths=(s.wildlifeDeaths||0)+1;w.wildlifeDeaths=(w.wildlifeDeaths||0)+1;
    log('people',`${victim.name} of ${s.name} has been killed by dangerous wildlife while working the land outside the settlement.`);
    s.history.push(`Day ${w.day}: ${victim.name} killed by wild animals outside the walls.`)}
  }
  // Sickness: crowding, cold and hunger weaken a settlement, and trade routes carry fevers.
  const pop=alive.length;
  if(s.epidemicDays>0){
   s.epidemicDays--;
   if(w.day%3===0){
    let deaths=0;
    for(const p of alive){if(p.alive&&randAt(w.seed,Number(String(p.id).replace('person-',''))||1,s.age,w.day+5)<.0007){markDead(s,p);s.population--;deaths++}}
    if(deaths){s.plagueDeaths=(s.plagueDeaths||0)+deaths;w.plagueDeaths=(w.plagueDeaths||0)+deaths;log('people',`SICKNESS: ${deaths} residents of ${s.name} die of fever.`)}
   }
   if(s.epidemicDays<=0){s.history.push(`Day ${w.day}: the fever in ${s.name} burns out.`);log('settlement',`The fever in ${s.name} has burned out; ${s.plagueDeaths||0} residents were lost in total.`)}
  }else{
   const crowd=Math.max(0,pop/Math.max(1,Math.ceil(pop/3)*3));
   // Fevers travel with the caravans: a sick neighbour on an open route raises the odds here.
   const sickNeighbour=(w.routes||[]).some(r=>(r.a===s.id||r.b===s.id)&&(()=>{const o=w.settlements.find(x=>x.id===(r.a===s.id?r.b:r.a));return o&&o.epidemicDays>0})());
   const risk=.000005*pop*(1+crowd*2)+(sickNeighbour?.0006:0)+((s.timberCrisisDays||0)>90?.0001:0)+(s.foodShortageDays>20?.00015:0);
   if(pop>=40&&randAt(w.seed,s.x+3,s.y+7,w.day+13)<risk){
    s.epidemicDays=45+Math.floor(randAt(w.seed,s.x,s.y,w.day+29)*45);
    s.plagueCount=(s.plagueCount||0)+1;w.plagues=(w.plagues||0)+1;
    log('settlement',`SICKNESS — a fever breaks out in ${s.name}. ${pop} residents are exposed; crowding and food stores will decide how far it spreads.`);
    s.history.push(`Day ${w.day}: a fever breaks out; crowding and cold weather make it worse.`);
   }
  }
 }
}
// ── Realms, claims and war ───────────────────────────────────────────────────────────────────
// Settlements are not independent. Each answers to the crown whose seat it can reach soonest, a
// crown claims the country within a day's ride of that seat, and crowns quarrel over the ground
// between them. War is fought once a year by the men a realm can spare, armed with the tools it
// has made, and it kills named residents rather than subtracting from a counter.
const REALM_STYLES=['Crown','Reach','March','Dominion','Compact','League'];
const REALM_COLOURS=['#6fa6c2','#d88773','#81956b','#d9b86c'];
function realmById(w,id){return (w.realms||[]).find(r=>r.id===id)}
function realmCapital(w,r){return w.settlements.find(s=>s.id===r.capitalId)}
// Seats are the largest towns, spaced so the crowns do not stack on one another.
function foundRealms(w){
 w.realms=[];w.wars=w.wars||[];w.warEvents=w.warEvents||[];w.warsDeclared=w.warsDeclared||0;
 const alive=w.settlements.filter(s=>s.people.some(p=>p.alive));
 if(alive.length<2)return;
 // Fewer, larger crowns make war possible: two or three realms can each field a levy.
 const wanted=alive.length>=16?4:alive.length>=10?3:2,gap=Math.min(w.W,w.H)*.24,seats=[];
 for(const s of alive.slice().sort((a,b)=>b.population-a.population)){
  if(seats.length>=wanted)break;
  if(seats.some(c=>Math.hypot(c.x-s.x,c.y-s.y)<gap))continue;
  seats.push(s);
 }
 // A world that could only seat one crown has no politics in it at all, so a second seat is
 // taken from the next largest town even where it breaks the spacing rule.
 if(seats.length<2&&alive.length>=2){
  const extra=alive.slice().sort((a,b)=>b.population-a.population).find(s=>!seats.includes(s));
  if(extra)seats.push(extra);
 }
 for(let i=0;i<seats.length;i++){
  const seat=seats[i],style=REALM_STYLES[(i+seat.x+seat.y)%REALM_STYLES.length];
  w.realms.push({id:'realm-'+(i+1),name:`The ${style} of ${seat.name}`,culture:seat.culture,capitalId:seat.id,
   colour:REALM_COLOURS[i%REALM_COLOURS.length],members:[],muster:0,levy:0,warWeariness:0,warsWon:0,warsLost:0,townsTaken:0,
   battles:0,tributeIn:0,tributeOut:0,lastWarEnd:{},history:[]});
 }
 // Allegiance follows the ground: a town looks to the seat it could walk to soonest.
 for(const s of alive){
  let best=null;
  for(const r of w.realms){
   const c=realmCapital(w,r),d=Math.hypot(c.x-s.x,c.y-s.y);
   if(!best||d<best.d)best={r,d};
  }
  best.r.members.push(s.id);s.realmId=best.r.id;
 }
 markContested(w);
}
// A site is contested when a rival seat is nearly as close as its own: that is the ground two
// crowns both believe they hold.
function markContested(w){
 for(const s of w.settlements){
  const own=w.realms.find(r=>r.id===s.realmId);
  if(!own){s.contestedBy=[];continue}
  const seat=realmCapital(w,own),mine=seat?Math.hypot(seat.x-s.x,seat.y-s.y):0;
  s.contestedBy=w.realms.filter(r=>r!==own).filter(r=>{
   const c=realmCapital(w,r);return !!c&&Math.hypot(c.x-s.x,c.y-s.y)<mine*1.35+3;
  }).map(r=>r.id);
 }
}
function armyStrength(w,r){
 let pop=0,tools=0;
 for(const id of r.members){
  const s=w.settlements.find(x=>x.id===id);if(!s)continue;
  pop+=s.people.filter(p=>p.alive).length;tools+=s.tools||0;
 }
 const equipment=1+Math.min(.5,tools/Math.max(1,pop)*1.5);
 return Math.max(0,(r.muster||0))*equipment*(1+(r.warsWon||0)*.03)*(1-(r.warWeariness||0)*.004);
}
function killFighters(w,r,n){
 let killed=0;
 for(const id of r.members){
  if(killed>=n)break;
  const s=w.settlements.find(x=>x.id===id);if(!s)continue;
  const pool=s.people.filter(p=>p.alive&&p.gender==='man'&&isWorkingAge(p));
  for(const p of pool){if(killed>=n)break;markDead(s,p);p.deathCause='war';s.warDeaths=(s.warDeaths||0)+1;killed++}
 }
 w.warDeaths=(w.warDeaths||0)+killed;
 return killed;
}
function seizeSettlement(w,winner,loser){
 const seat=realmCapital(w,winner);if(!seat)return null;
 const reach=Math.min(w.W,w.H)*.45;
 const taken=loser.members.map(id=>w.settlements.find(s=>s.id===id))
  .filter(s=>s&&!s.abandoned&&s.id!==loser.capitalId&&Math.hypot(s.x-seat.x,s.y-seat.y)<=reach)
  .sort((a,b)=>Math.hypot(a.x-seat.x,a.y-seat.y)-Math.hypot(b.x-seat.x,b.y-seat.y))[0];
 if(!taken)return null;
 loser.members=loser.members.filter(id=>id!==taken.id);
 winner.members.push(taken.id);taken.realmId=winner.id;
 taken.history.push(`Day ${w.day}: taken by the ${winner.name} from the ${loser.name}.`);
 // A crown that has just lost its last town is gone now, not at the next muster. Left until
 // then it held no settlements while still owning a war, and could even be recorded as the
 // victor of one.
 if(!loser.members.length){
  for(const war of w.wars.filter(x=>x.a===loser.id||x.b===loser.id))endWar(w,war,`the ${loser.name} has no towns left to hold`);
  w.realms=w.realms.filter(r=>r.id!==loser.id);
 }
 markContested(w);
 return taken;
}
function declareWar(w,a,b){
 const war={id:'war-'+w.wars.length+'-'+w.day,a:a.id,b:b.id,startDay:w.day,campaigns:0,winsA:0,winsB:0,casualtiesA:0,casualtiesB:0};
 w.wars.push(war);w.warsDeclared=(w.warsDeclared||0)+1;
 a.history.push(`Day ${w.day}: war declared on ${b.name}.`);b.history.push(`Day ${w.day}: ${a.name} declares war.`);
 log('realm',`WAR: ${a.name} marches on ${b.name}. Both crowns call their levies, and the roads between them grow dangerous.`);
}
function endWar(w,war,reason){
 w.wars=w.wars.filter(x=>x!==war);
 const a=realmById(w,war.a),b=realmById(w,war.b);
 if(a&&b){
  a.lastWarEnd[b.id]=w.day;b.lastWarEnd[a.id]=w.day;
  a.warWeariness=Math.max(0,(a.warWeariness||0)-25);b.warWeariness=Math.max(0,(b.warWeariness||0)-25);
  // Terms go to the crown that won the fighting. Which army is larger today decides nothing a
  // war already settled: a crown that lost every campaign was still being recorded as the
  // victor, and collected tribute for it, whenever it kept the bigger muster.
  const wa=war.winsA||0,wb=war.winsB||0;
  const winner=!a.members.length?b:!b.members.length?a:(wa!==wb?(wa>wb?a:b):(armyStrength(w,a)>=armyStrength(w,b)?a:b)),loser=winner===a?b:a;
  // The beaten crown pays in grain, taken out of its own granaries rather than invented.
  const towns=loser.members.map(id=>w.settlements.find(s=>s.id===id)).filter(Boolean);
  const food=towns.reduce((x,s)=>x+s.food,0);
  const wm=winner.members.map(id=>w.settlements.find(s=>s.id===id)).filter(Boolean);
  if(towns.length&&wm.length&&food>0){
   const tribute=food*.08;
   // Taken from each granary in proportion to what it holds. An even split asked a town with a
   // week of grain for the same share as one with a year, and drove the small store below zero.
   for(const s of towns)s.food=Math.max(0,s.food*(1-.08));
   for(const s of wm)s.food+=tribute/wm.length;
   winner.tributeIn=(winner.tributeIn||0)+tribute;loser.tributeOut=(loser.tributeOut||0)+tribute;
  }
  winner.warsWon=(winner.warsWon||0)+1;loser.warsLost=(loser.warsLost||0)+1;
 }
 const text=`PEACE: ${a?a.name:'a crown'} and ${b?b.name:'a crown'} make terms after ${war.campaigns} campaign${war.campaigns===1?'':'s'}; ${reason}.`;
 log('realm',text);
 w.warEvents.unshift({day:w.day,text,a:war.a,b:war.b});
 if(w.warEvents.length>200)w.warEvents.length=200;
}
function battle(w,war,a,b){
 const sa=armyStrength(w,a),sb=armyStrength(w,b);
 // Numbers and equipment decide most of it; the rest is the day itself, fixed by the seed.
 const luck=randAt(w.seed,war.startDay,war.campaigns+1,w.day);
 const edge=(sa-sb)/Math.max(1,sa+sb)+(luck-.5)*.34;
 const winner=edge>=0?a:b,loser=edge>=0?b:a;
 const ratio=Math.max(sa,sb)/Math.max(1,Math.min(sa,sb));
 const winnerLosses=Math.floor(winner.muster*.05);
 const loserLosses=Math.floor(loser.muster*clamp(.12+.10*(ratio-1),.10,.30));
 const kw=killFighters(w,winner,winnerLosses),kl=killFighters(w,loser,loserLosses);
 war.campaigns++;
 winner.battles=(winner.battles||0)+1;loser.battles=(loser.battles||0)+1;
 if(winner===a){war.casualtiesA+=kw;war.casualtiesB+=kl}else{war.casualtiesB+=kw;war.casualtiesA+=kl}
 winner.warWeariness=(winner.warWeariness||0)+10;loser.warWeariness=(loser.warWeariness||0)+16;
 // War makes the road between the two seats unsafe for everyone, including caravans.
 const seatW=realmCapital(w,winner),seatL=realmCapital(w,loser);
 const route=seatW&&seatL?routeFor(seatW,seatL):null;
 if(route)for(const i of route.path){const t=w.tiles[i];t.banditRisk=Math.min(.8,+(t.banditRisk||0)+.02)}
 if(winner===a)war.winsA=(war.winsA||0)+1;else war.winsB=(war.winsB||0)+1;
 const taken=edge>.18?seizeSettlement(w,winner,loser):null;
 // Taking a town is not winning a war: counted together, every seizure read as a whole war and
 // the world's war tally bore no relation to how many wars had been declared.
 if(taken)winner.townsTaken=(winner.townsTaken||0)+1;
 winner.history.push(`Day ${w.day}: held the field against ${loser.name}.`);
 loser.history.push(`Day ${w.day}: lost the field to ${winner.name}.`);
 const text=`BATTLE: ${winner.name} holds the field against ${loser.name} in campaign ${war.campaigns}; ${kl} of the beaten levy are dead and ${kw} of the victors.${taken?` ${taken.name} passes to the ${winner.name}.`:''}`;
 log('realm',text);
 w.warEvents.unshift({day:w.day,text,a:war.a,b:war.b});
 if(w.warEvents.length>200)w.warEvents.length=200;
}
function warTick(w){
 if(w.day%365!==182||!w.wars.length)return;
 for(const war of w.wars.slice()){
  const a=realmById(w,war.a),b=realmById(w,war.b);
  if(!a||!b||!a.members.length||!b.members.length){endWar(w,war,'one crown has no towns left to field');continue}
  if(war.campaigns>=8||a.warWeariness>=70||b.warWeariness>=70){endWar(w,war,'both crowns are too weary to continue');continue}
  battle(w,war,a,b);
 }
}
// Levies are raised monthly. A levied man must be fed away from the fields, so war costs grain.
function musterRealms(w){
 for(const r of w.realms){
  const members=r.members.map(id=>w.settlements.find(s=>s.id===id)).filter(s=>s&&!s.abandoned&&s.people.some(p=>p.alive));
  r.members=members.map(s=>s.id);
  const atWar=w.wars.some(x=>x.a===r.id||x.b===r.id);
  let fighting=0;
  for(const s of members)fighting+=s.people.filter(p=>p.alive&&p.gender==='man'&&isWorkingAge(p)).length;
  r.levy=atWar?.28:.10;
  let muster=Math.floor(fighting*r.levy);
  if(atWar&&members.length){
   const food=members.reduce((a,s)=>a+s.food,0),need=muster*.4;
   if(need>0&&food<need)muster=Math.floor(muster*Math.max(0,food/need));
   const cost=(muster*.4)/members.length;
   for(const s of members)s.food=Math.max(0,s.food-cost);
  }
  r.muster=muster;
 }
 // A crown whose last town has emptied no longer exists.
 if(w.realms.some(r=>!r.members.length)){
  w.realms=w.realms.filter(r=>r.members.length);
  w.wars=w.wars.filter(x=>w.realms.some(r=>r.id===x.a)&&w.realms.some(r=>r.id===x.b));
 }
 // If a seat is lost the crown moves to its largest remaining town.
 for(const r of w.realms){
  const seat=realmCapital(w,r);
  if(seat&&r.members.includes(seat.id)&&!seat.abandoned)continue;
  const next=r.members.map(id=>w.settlements.find(s=>s.id===id)).filter(Boolean).sort((a,b)=>b.population-a.population)[0];
  if(next){r.capitalId=next.id;r.history.push(`Day ${w.day}: the seat of the crown moves to ${next.name}.`)}
 }
}
// Kings look at their neighbours once a year. Close borders, standing levies and no recent war in
// living memory are what a quarrel is made of; a hopeless mismatch is not worth declaring.
function realmDiplomacy(w){
 if(w.day<730||w.day%365!==0)return;
 const free=w.realms.filter(r=>w.wars.every(x=>x.a!==r.id&&x.b!==r.id));
 for(let i=0;i<free.length;i++)for(let j=i+1;j<free.length;j++){
  const a=free[i],b=free[j];
  if(w.wars.some(x=>(x.a===a.id&&x.b===b.id)||(x.a===b.id&&x.b===a.id)))continue;
  const ca=realmCapital(w,a),cb=realmCapital(w,b);
  if(!ca||!cb)continue;
  const dist=Math.hypot(ca.x-cb.x,ca.y-cb.y);
  if(dist>Math.min(w.W,w.H)*.9)continue;
  if(a.lastWarEnd[b.id]&&w.day-a.lastWarEnd[b.id]<365*20)continue;
  const sa=armyStrength(w,a),sb=armyStrength(w,b);
  if(sa<4||sb<4)continue;
  // A crown does not march on a neighbour it could not out-fight in a generation; it will still
  // attack one several times weaker, which is how a small realm loses ground rather than a battle.
  if(Math.max(sa,sb)/Math.max(1,Math.min(sa,sb))>6)continue;
  const chance=clamp((dist<22?.10:.04)+(sa+sb>120?.02:0),.03,.14);
  if(randAt(w.seed,ca.x*13+ca.y,cb.x*7+cb.y,w.day)<chance)declareWar(w,a,b);
 }
}
function realmTick(w){
 if(!w.realms||!w.realms.length)foundRealms(w);
 if(!w.wars)w.wars=[];
 if(w.day%30===0)musterRealms(w);
 if(w.day%365===0){markContested(w);realmDiplomacy(w)}
 warTick(w);
}
function simulateDay(){
 const w=world;w.day++;
 worldUpkeep(w);
 realmTick(w);
 const seasonDay=w.day%90,harvestWindow=seasonDay>=60&&seasonDay<80;
 for(const s of w.settlements){
  if(s.abandoned){s.lastProduction={food:0,timber:0,stone:0,ore:0,planks:0,charcoal:0,cutStone:0,metalBars:0,tools:0,furniture:0};s.farmers=s.loggers=s.miners=s.craftspeople=s.traders=s.guards=0;continue;}
  let alive=s.people.filter(p=>p.alive),pop=alive.length;
  s.foodWastedToday=0;
  s.population=pop;
  const local=w.tiles[s.y*w.W+s.x],fertility=local.soil;
  const nearby=nearbyTilesFor(s,5);
  autonomousInvestment(s,nearby);
  // Age transitions are race-specific. Children enter work when they reach their culture's working age.
  for(const p of alive)ageOccupation(p,s,nearby);
  alive=s.people.filter(p=>p.alive);pop=alive.length;s.population=pop;
  requestEmergencyFood(s);
  s.farmers=alive.filter(p=>p.occupation==='farmer').length;
  s.loggers=alive.filter(p=>p.occupation==='logger').length;
  s.miners=alive.filter(p=>p.occupation==='miner').length;
  s.craftspeople=alive.filter(p=>p.occupation==='craftsperson').length;
  s.traders=alive.filter(p=>p.occupation==='trader').length;
  s.guards=alive.filter(p=>p.occupation==='guard').length;
  const expectedAnnualPerField=34*20*(365/90)*(.72+fertility*.5);
  const foodTargetFields=Math.ceil(pop*1150/Math.max(1,expectedAnnualPerField));
  // Food security comes before non-essential production: use a larger harvest buffer and
  // allow food pressure to pull more working-age residents into farming over time.
  const minimumFoodFarmers=pop>0?Math.min(alive.filter(p=>isWorkingAge(p)).length,Math.max(1,Math.ceil(pop*.30))):0;
  // A woodcutter is never the spare while the settlement is short of timber, and never the last
  // one at all. This rule runs every day, so without the guard it walks a settlement's cutters
  // into the fields one at a time whenever reserves dip under the 120-day line — and because a
  // granary ships its surplus away it sits just under that line permanently. Willowwickford lost
  // both of its loggers this way on days 8963-8964 with a full stand beside it.
  const keepLogger=(s.timberCrisisDays||0)>0||s.loggers<=1;
  // And the workshop's last hand is not sent to the fields either: a hungry year that empties the
  // smithy leaves the town without tools for the next twenty, which is a worse famine than the one
  // it was answering. A settlement keeps one craftsperson while it has a workshop to work in.
  const keepCraft=facilityCount(s,'craft')>0&&(s.craftspeople||0)<=1;
  // The last trader stays too. Barter is gated on a settlement having a trader at all, so a
  // market town that sends its last one to the fields does not just lose a hand: it loses every
  // exchange it could have made, including the grain and tools a hungry year needs.
  const keepTrader=facilityCount(s,'market')>0&&(s.traders||0)<=1;
  if(pop>0&&foodCover(s,pop)<GRAIN.hungry&&s.farmers<minimumFoodFarmers){
   const spare=alive.find(p=>isWorkingAge(p)&&!['farmer','child','elder'].includes(p.occupation)&&['labourer','trader','guard','craftsperson','logger','miner'].includes(p.occupation)&&!(keepLogger&&p.occupation==='logger')&&!(keepCraft&&p.occupation==='craftsperson')&&!(keepTrader&&p.occupation==='trader'));
   if(spare)spare.occupation='farmer';
  }
  s.farmers=alive.filter(p=>p.alive&&p.occupation==='farmer').length;
  s.fields=Math.min(Math.max(0,Math.round(s.farmers*1.0)),Math.max(0,foodTargetFields));
  const foodCap=Math.max(180,pop*450),woodCap=Math.max(20,pop*8);
  if(seasonDay===60){
   // Weather is regional. A poor season is poor across the map, so a neighbour's surplus cannot
   // cover it and a granary is the only insurance; each settlement still varies a little within
   // the season, which is why one town can starve while the next scrapes through.
   const season=Math.floor(w.day/90);
   // Weather stays regional but is no longer one number for the whole map: the region sets the tone
   // and the ground sets the rest. A poor year can fall on two towns and leave the next one standing,
   // which is what makes a neighbour's surplus, a caravan and a migration worth anything.
   w.seasonQuality=.60+randAt(w.seed,season,17,23)*.72;
   const localWeather=.60+randAt(w.seed,s.x,s.y,season+37)*.72;
   // A town's own harvest can fail while its neighbours bring one in: rust in the wheat, hail at the
   // wrong week, cattle in the standing corn, a levy taken in kind. The region sets the odds and the
   // town takes the loss, which is what keeps a bad year local instead of emptying a whole realm.
   s.harvestRust=randAt(w.seed,s.x,s.y,season+251)<.10;
   s.currentHarvestQuality=clamp((s.harvestRust?.30:1)*(w.seasonQuality*.65+localWeather*.35)*(.90+randAt(w.seed,s.x,s.y,season+80)*.20),.15,1.45);
   // The second kitchen has its own year, drawn from different coordinates of the same seed on
   // purpose: a poor grain season must not take the gardens, the shore and the herds with it, or the
   // second source is only a second name for the first.
   w.secondaryQuality=.60+randAt(w.seed,season,71,97)*.72;
   // A second harvest lowers the odds of a famine; it does not abolish one. One garden year in seven
   // the roots blight, the shoal does not come or the herd is lost to murrain, and that town's second
   // kitchen is as empty as its field. With the grain year drawn separately, a famine now needs both
   // to fail — or one to fail badly enough on its own.
   s.secondaryBlight=randAt(w.seed,s.x,s.y,season+211)<.14;
   s.currentSecondaryQuality=clamp((s.secondaryBlight?.30:1)*w.secondaryQuality*(.88+randAt(w.seed,s.x,s.y,season+140)*.24),.15,1.35);
   if(s.farmers>0)log('food',`${s.name} begins its harvest; expected crop conditions are ${s.currentHarvestQuality>1.30?'bumper':s.currentHarvestQuality<.60?'poor':'average'}.`)
  }
  const harvestQuality=s.currentHarvestQuality||1;
  const farmOutput=harvestWindow?s.fields*34*(.72+fertility*.5)*harvestQuality:0;
  const dailyProduction={food:farmOutput,timber:0,stone:0,ore:0,planks:0,charcoal:0,cutStone:0,metalBars:0,tools:0,furniture:0};
  s.industrialDays=s.industrialDays||{mine:0,charcoal:0,smelter:0,metalBars:0,smithy:0};
  if(facilityCount(s,'mine')>0)s.industrialDays.mine++;if(facilityCount(s,'charcoal')>0)s.industrialDays.charcoal++;if(facilityCount(s,'smelter')>0)s.industrialDays.smelter++;if((s.metalBars||0)>0||dailyProduction.metalBars>0)s.industrialDays.metalBars++;if(facilityCount(s,'blacksmith')>0)s.industrialDays.smithy++;
  s.food+=farmOutput;s.foodProducedTotal=(s.foodProducedTotal||0)+farmOutput;s.annualFoodLedger=s.annualFoodLedger||{year:Math.ceil(w.day/365),produced:0,consumed:0,spoiled:0,starvationDeaths:0,births:0};s.annualFoodLedger.produced+=farmOutput;
  // The second kitchen is a crop now, not a trickle. It is harvested with the grain, goes into its
  // own store, spoils faster than grain, and can be bought and sold: a town with more roots than it
  // eats sells them to a town whose grain failed, and a town whose grain failed buys them. That is
  // the difference between a buffer every town must grow alone and one a region can move between its
  // towns. Fishing hands and pastoral herds are part of this crop rather than separate terms, so
  // there is one second-harvest number with one year.
  const gardenTiles=nearby.filter(t=>['forest','grass','fertile'].includes(t.terrain)).length;
  const shoreTiles=nearby.filter(t=>t.terrain==='shallow').length;
  const fisherHands=alive.filter(p=>p.occupation==='fisher').length;
  const grazingTiles=nearbyTilesFor(s,5).filter(t=>t.resources.includes('grazing')).length;
  const secondaryShare=Math.min(1,((gardenTiles+shoreTiles*2+grazingTiles)*.06+fisherHands*.04)*(s.specialisation==='pastoral'?1.4:1));
  // Once a year, not once a season: seasonDay is the day inside a ninety-day season, so testing it
  // alone paid the town four second harvests a year and four times the food it had grown. The grain
  // draw is seasonal; this crop is annual, and the day-of-year test says so.
  const produceHarvest=w.day%365===60?pop*GRAIN.perHeadPerDay*365*GRAIN.secondary*secondaryShare*(s.currentSecondaryQuality||1):0;
  s.produce=(s.produce||0)+produceHarvest;
  if(produceHarvest>0){s.foodProducedTotal=(s.foodProducedTotal||0)+produceHarvest;s.annualFoodLedger.produced+=produceHarvest;}
  const produceCap=grainUnits(s,GRAIN.produceDays,pop);
  if(s.produce>produceCap){s.foodWasted+=s.produce-produceCap;s.produce=produceCap}
  // What the year looks like: what the town holds, plus what the ground it works can still grow,
  // measured against what its people must eat before the next harvest. This is the only number
  // that declares a famine — not a hungry week, not a granary that dipped.
  const expectedYear=s.fields*34*(.72+fertility*.5)*80+pop*GRAIN.perHeadPerDay*365*GRAIN.secondary*secondaryShare;
  s.famineOutlook=(s.food+(s.produce||0)+expectedYear)/Math.max(1,pop*GRAIN.perHeadPerDay*365);
  // Ship only the grain above a hundred and forty units a head, not a hundred and twenty. The
  // hundred-and-twenty line is the same number the daily farming sweep tests for hunger, so a town
  // that supplied its neighbours was shipped down onto the sweep's own trigger and held there: in
  // the 13.20 build seven of GREENVALE-3's eight towns ended the century at 117-120 units of
  // grain a head, standing on the line.
  // With the retune's leaner harvest that margin was all the iron towns had, and their kilns,
  // hafts and anvils went unfunded. GRAIN.keep, seventy days of cover, leaves the margin at home while still
  // moving the surplus to hungrier towns.
  const keepAtHome=grainUnits(s,GRAIN.keep,pop);
  if(s.food>keepAtHome)sendSurplusFood(s,s.food-keepAtHome);
  if(s.food>foodCap){const excess=s.food-foodCap;const moved=sendSurplusFood(s,excess);s.foodWastedToday+=Math.max(0,excess-moved);s.foodWasted+=Math.max(0,excess-moved);s.food=Math.min(s.food,foodCap)}
  const spoiled=s.food*(1-Math.pow(.90,1/365));s.food-=spoiled;s.annualFoodLedger.spoiled+=spoiled;s.foodSpoiled+=spoiled;s.foodSpoiledTotal=(s.foodSpoiledTotal||0)+spoiled;
  // The second store spoils faster and is eaten first: roots, meat and fish are what a household
  // finishes before the grain, which is also why a town cannot live off a single good garden year.
  const produceSpoiled=(s.produce||0)*(1-Math.pow(GRAIN.produceSpoil,1/365));s.produce=(s.produce||0)-produceSpoiled;s.annualFoodLedger.spoiled+=produceSpoiled;s.foodSpoiled+=produceSpoiled;s.foodSpoiledTotal=(s.foodSpoiledTotal||0)+produceSpoiled;
  const foodNeed=pop*2;
  const produceUsed=Math.min(s.produce||0,foodNeed);s.produce=(s.produce||0)-produceUsed;
  const foodUsed=Math.min(s.food,foodNeed-produceUsed);s.food-=foodUsed;
  s.annualFoodLedger.consumed+=produceUsed+foodUsed;s.foodConsumedTotal=(s.foodConsumedTotal||0)+produceUsed+foodUsed;
  const isFoodShort=(produceUsed+foodUsed+0.001<foodNeed);s.foodShortageHistory=s.foodShortageHistory||[];s.foodShortageHistory.push(isFoodShort);if(s.foodShortageHistory.length>90)s.foodShortageHistory.shift();
  // Short rations is what the map draws in amber: the days a town's store cannot carry its people
  // half a season. The line is GRAIN.pressure, the same one at which the town already asks its
  // neighbours for grain, so the ring says nobody answered. The empty-bowl test below is hunger.
  const rationCover=foodCover(s,pop);
  s.rationDays=pop>0&&rationCover<GRAIN.pressure?(s.rationDays||0)+1:0;
  if(s.rationDays===1)log('food',`${s.name} is on short rations on day ${w.day}; ${Math.floor(rationCover)} days of food in store.`);
  // The declaration is a judgement about the year, not about today. After the grain is in, a town
  // counts what it holds plus what its fields will grow against what it must eat before the next
  // harvest; a year that cannot carry its people is declared there and then, whatever today's bowl
  // looks like. That is why a declared town can hold months of grain and still be short of a year:
  // it is short of a harvest, not of a meal. Short rations is the store running down; hunger is the
  // empty bowl below. The declaration sends a messenger for grain; if no neighbour has any to sell,
  // the healthiest leave for somewhere that can take them, and the rest wait out the year.
  if(pop>0&&(s.famineDays||0)>0){
   s.famineDays++;
   if(s.famineOutlook>=1)endFamine(s);
  }else if(pop>0&&w.day%365===60&&s.famineOutlook<1){
   declareFamine(s,pop,foodCover(s,pop),s.famineOutlook);
  }
  if(isFoodShort){
   s.foodShortageDays++;const deficit=foodNeed-produceUsed-foodUsed;
   // Hunger weakens rather than executes: at this rate a resident with nothing at all lasts some
   // six weeks, which gives the famine its own mortality instead of burying the whole town before
   // the famine is even declared.
   for(const p of alive)p.health=Math.max(0,p.health-(deficit/Math.max(1,pop))*1.2);
   if(s.foodShortageDays===1||s.foodShortageDays%7===0)log('food',`${s.name} has nothing left to eat on day ${w.day}.`);
   // Hunger only kills inside a famine the harvest has already declared: there is no ten-day
   // promotion from shortage to famine any more, so this block pays the toll of a declaration made
   // at the harvest check. A hungry town that is not in famine loses health instead, and only a
   // resident drained to nothing dies outright. One famine a year at most: a town that has just
   // buried its dead in a hungry season does not declare a second famine six weeks later, and
   // without this a town in chronic hunger reported twenty-five separate famines for what was one
   // long crisis.
   if((s.famineDays||0)>0){
    if(w.day%7===0){
     // Children and those past working age die at a rate set by how far short the day's grain fell.
     const weak=alive.filter(p=>p.alive);
     // At most a tenth of the weakest a week: a famine that took most of them at once would be
     // an execution rather than a hard year.
     const severity=clamp(deficit/Math.max(1,foodNeed),.01,.10);
     const toll=Math.min(weak.length,Math.max(1,Math.floor(weak.length*severity)));
     // The sickest go first, whatever their age. These are the residents too weak to travel when the
     // healthiest left for a town that could feed them, and a famine is what finds the ones who stayed.
     const order=weak.slice().sort((a,b)=>(a.health||100)-(b.health||100));
     for(const p of order.slice(0,toll)){
      markDead(s,p);p.deathCause='famine';s.famineDeaths=(s.famineDeaths||0)+1;s.starvationDeaths++;s.annualFoodLedger.starvationDeaths++;w.famineDeaths=(w.famineDeaths||0)+1;
      log('people',`${p.name} (${p.race}, age ${p.age}) of ${s.name} dies of hunger — cause: starvation.`);
     }
    }
   }
      for(const p of alive){if(p.health<=0&&p.alive){markDead(s,p);s.starvationDeaths++;s.annualFoodLedger.starvationDeaths++;s.population--;
    // A death by hunger inside a declared famine is a famine death: the town's record has to add up.
    if((s.famineDays||0)>0){p.deathCause='famine';s.famineDeaths=(s.famineDeaths||0)+1;w.famineDeaths=(w.famineDeaths||0)+1;}
    log('people',`${p.name} of ${s.name} has died after prolonged food deprivation — cause: starvation.`)}}
  }else{s.foodShortageDays=Math.max(0,s.foodShortageDays-1);for(const p of alive)p.health=Math.min(100,p.health+.12)}
  // Adaptive labour: persistent food surplus releases farmers to viable local work;
  // food pressure brings workers back. The 90-day reserve prevents reacting to a single bumper harvest.
  s.foodSurplusDays=foodCover(s,pop)>GRAIN.comfortable&&!isFoodShort?(s.foodSurplusDays||0)+1:Math.max(0,(s.foodSurplusDays||0)-2);
  s.foodPressureDays=foodCover(s,pop)<GRAIN.pressure||isFoodShort?(s.foodPressureDays||0)+1:Math.max(0,(s.foodPressureDays||0)-1);
  if(w.day%30===0&&pop>=8){
   const workers=alive.filter(p=>isWorkingAge(p));
   // Woodcutting is limited by what the stand can regrow, not by how many hands are free.
   // When the nearby woodland can no longer carry this many loggers, the surplus is put back
   // to farming, mining or workshop work: the forest recovers, and the settlement settles at
   // the level its woodland sustains instead of cutting itself bare.
   const woodlandTiles=nearby.filter(t=>t.terrain==='forest');
   // Judged on what the stand can yield indefinitely, which is its regrowth at half its
   // carrying capacity, not on the regrowth of a stand currently thinned or overgrown.
   const peakRegrowth=woodlandTiles.reduce((a,t)=>{const cap=20+t.moist*20;return a+.018*((cap/2)+2)*.5},0);
   const sustainableLoggers=Math.max(1,Math.floor(peakRegrowth/.28));
   if(s.loggers>sustainableLoggers){
    const spare=alive.filter(p=>p.occupation==='logger').slice(0,s.loggers-sustainableLoggers);
    const alt=facilityCount(s,'mine')>0&&nearby.some(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore')||t.resources.includes('stone'))&&s.miners<Math.max(2,Math.floor(pop*.06))?'miner':facilityCount(s,'craft')>0&&s.craftspeople<Math.max(2,Math.floor(pop*.12))?'craftsperson':'farmer';
    for(const l of spare)l.occupation=alt;
    s.loggers=alive.filter(p=>p.occupation==='logger').length;s.miners=alive.filter(p=>p.occupation==='miner').length;s.craftspeople=alive.filter(p=>p.occupation==='craftsperson').length;s.farmers=alive.filter(p=>p.occupation==='farmer').length;
    if(spare.length&&w.day%180===0)log('settlement',`LABOUR SHIFT: ${s.name} moves ${spare.length} woodcutter${spare.length===1?'':'s'} to ${alt==='miner'?'mining':alt==='craftsperson'?'workshop work':'farming'}; the nearby woodland sustains ${sustainableLoggers} cutter${sustainableLoggers===1?'':'s'} indefinitely.`);
   }
   // The workshop order book is a hiring signal: a settlement with posts it cannot fill puts a
   // spare hand at a bench instead of inventing work elsewhere. The ceiling is higher than the old
   // twelve per cent because each bench now needs its own hand rather than sharing one headcount.
   const craftPosts=!!(s.workshopOrders&&s.workshopOrders.vacancies>=1)&&facilityCount(s,'craft')>0&&s.craftspeople<Math.max(2,Math.floor(pop*.16));
   // Industry cannot bootstrap if every worker is waiting for the food-surplus timer.
   // Resource-rich settlements may staff the first missing production role while reserves are safe.
   if(foodCover(s,pop)>=GRAIN.working){
    const oreSite=nearby.some(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore'));
    // A quarry is a mine without the vein: stone is workable ground whether or not there is ore.
    const quarrySite=nearby.some(t=>t.resources.includes('stone'));
    const forestSite=nearby.some(t=>t.forest||(t.treeStock||0)>3);
    // A settlement short of timber answers that problem first: a woodcutter is worth more
    // than another miner while the hearths are cold.
    const roleNeeded=(s.timberCrisisDays||0)>0&&forestSite&&facilityCount(s,'logging')>0&&s.loggers<Math.max(1,Math.floor(pop*.06))?'logger':
      // A market without a trader is a warehouse. This floor is checked before the bench and the
      // axe because every other trade in the world depends on somebody carrying it.
      facilityCount(s,'market')>0&&s.traders<Math.max(1,Math.floor(pop*.03))?'trader':
      (oreSite||quarrySite)&&facilityCount(s,'mine')>0&&s.miners<Math.max(2,Math.floor(pop*.04))?'miner':
      forestSite&&facilityCount(s,'logging')>0&&s.loggers<Math.max(2,Math.floor(pop*.04))?'logger':
      facilityCount(s,'charcoal')>0&&forestSite&&facilityCount(s,'logging')===0&&s.loggers<Math.max(2,Math.floor(pop*.05))?'logger':
      craftPosts?'craftsperson':null;
    if(roleNeeded){const candidate=workers.find(p=>['labourer','trader','guard'].includes(p.occupation))||workers.find(p=>p.occupation==='farmer'&&workers.filter(q=>q.occupation==='farmer').length>Math.max(1,Math.ceil(pop*.30)));if(candidate)candidate.occupation=roleNeeded;}
    // A kiln must not sit idle awaiting the generic surplus-reallocation timer.
    if(facilityCount(s,'charcoal')>0&&s.craftspeople<1&&s.loggers<1){const worker=workers.find(p=>['labourer','trader','guard'].includes(p.occupation));if(worker)worker.occupation=forestSite?'logger':'craftsperson';}
   }
   if(s.foodPressureDays>=10){
    const candidate=workers.find(p=>p.occupation==='labourer')||workers.find(p=>['trader','guard','craftsperson','logger','miner'].includes(p.occupation)&&p.occupation!=='farmer'&&!(keepCraft&&p.occupation==='craftsperson'));
    if(candidate){candidate.occupation='farmer';s.farmers++;s.farmersReassigned=(s.farmersReassigned||0)+1;s.foodPressureDays=0;log('settlement',`LABOUR SHIFT: ${s.name} assigns ${candidate.name} to farming because food reserves are under pressure.`)}
   }else if(s.foodSurplusDays>=45){
    const hasForest=nearby.some(t=>t.forest||(t.treeStock||0)>3);
    const hasOre=nearby.some(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore')&&(t.oreStock===undefined||t.oreStock>0));
    const hasStone=nearby.some(t=>t.resources.includes('stone'));
    const active=kind=>facilityCount(s,kind)>0;
    let target=null;
    // Staff the industrial chain once it exists and the settlement has sustained food reserves.
    if((hasOre||hasStone)&&active('mine')&&s.miners<Math.max(2,Math.floor(pop*.06)))target='miner';
    else if(active('craft')&&craftPosts)target='craftsperson';
    else if(hasForest&&active('logging')&&s.loggers<Math.max(2,Math.floor(pop*.12)))target='logger';
    else if(active('market')&&s.traders<Math.max(1,Math.floor(pop*.06)))target='trader';
    else if(hasStone&&active('stonework'))target='craftsperson';
    else target='labourer';
    const currentFarmers=workers.filter(p=>p.occupation==='farmer').length;
    const minFarmers=Math.max(1,Math.ceil(pop*.12));
    const candidate=workers.find(p=>p.occupation==='farmer');
    if(candidate&&currentFarmers>minFarmers){candidate.occupation=target;s.farmers=Math.max(0,s.farmers-1);s.farmersReassigned=(s.farmersReassigned||0)+1;if(target==='logger')s.loggers++;else if(target==='craftsperson')s.craftspeople++;else if(target==='miner')s.miners++;else if(target==='trader')s.traders++;s.foodSurplusDays=0;log('settlement',`LABOUR SHIFT: ${s.name} reassigns ${candidate.name} from farming to ${target} after sustained food surplus; reserves are ${Math.floor(s.food)} for ${pop} residents.`)}
   }
  }
  // Timber is the one shortage a settlement must answer with labour at any size. The general
  // rotation above needs eight residents and a genuinely spare hand, so a camp that lost its
  // last woodcutter sat cold in the middle of standing woodland until it emptied. While a
  // settlement is short of timber, has a logging camp and has trees within reach, it keeps
  // cutters on the axe: spare hands first, then a surplus farmer, and the workshops last.
  if(pop>0&&w.day%30===0&&(s.timberCrisisDays||0)>=30&&facilityCount(s,'logging')>0&&nearby.some(t=>t.forest||(t.treeStock||0)>3)&&s.loggers<Math.max(1,Math.floor(pop*.06))){
   const hands=alive.filter(p=>isWorkingAge(p)),farmerHands=hands.filter(p=>p.occupation==='farmer').length;
   // Only spare hands are taken while the granary is under the same hunger line the farming
   // sweep works to: otherwise the two rules trade the same person back and forth every month,
   // one to the axe and one to the fields, and the workshops bleed away doing it.
   const storeSecure=grainCover(s,pop)>=GRAIN.hungry;
   const picked=hands.find(p=>['labourer','trader','guard','fisher'].includes(p.occupation))||
    (storeSecure&&farmerHands>1?hands.find(p=>p.occupation==='farmer'):null)||
    (storeSecure?hands.find(p=>['miner','craftsperson'].includes(p.occupation)):null);
   if(picked){const hadNone=s.loggers===0;picked.occupation='logger';s.loggers=alive.filter(p=>p.occupation==='logger').length;
    if(hadNone)log('settlement',`LABOUR SHIFT: ${s.name} puts ${picked.name} back on the axe; the settlement has gone ${s.timberCrisisDays} days short of timber with ${Math.floor(nearby.reduce((a,t)=>a+(t.terrain==='forest'?(t.treeStock||0):0),0))} timber standing nearby.`)}
  }
  // Logging draws down finite local forest stocks; trees regrow slowly.
  const forest=nearby.filter(t=>t.forest);let forestStock=forest.reduce((a,t)=>a+(t.treeStock||0),0);
  const loggingActive=facilityCount(s,'logging')>0;const desiredTimber=loggingActive?s.loggers*.28:0,woodProduced=Math.min(desiredTimber,forestStock);let left=woodProduced;
  for(const t of forest){const take=Math.min(t.treeStock||0,left*(forestStock>0?(t.treeStock||0)/forestStock:0));t.treeStock=Math.max(0,(t.treeStock||0)-take);left-=take}
  s.wood+=woodProduced;s.woodProduced+=woodProduced;dailyProduction.timber=woodProduced;
  // Regrowth covers cleared woodland, not only the stands still standing. A cut tile keeps
  // its soil and seed bank, so it recovers toward its own carrying capacity; without this a
  // settlement could strip its forest to nothing and never see it return. Growth is logistic,
  // so bare ground recovers fastest and a near-mature stand adds almost nothing. Each tile is
  // advanced once per day even where two settlements share the same woodland.
  for(const t of nearby){
   if(t.terrain!=='forest'||(!t.forest&&t.treeStock===undefined))continue;
   if(t.regrewDay===w.day)continue;t.regrewDay=w.day;
   const cap=20+t.moist*20,stock=Math.min(t.treeStock||0,cap);
   t.treeStock=Math.min(cap,stock+.018*(stock+2)*(1-stock/cap));
   if(t.treeStock<1)t.forest=false;else if(t.treeStock>8)t.forest=true;
  }
  const oreTiles=nearby.filter(t=>t.resources.some(r=>r==='iron ore'||r==='copper ore'));let oreProduced=0;
  // Tools are shared kit, not one per person: a working pool of one per ten residents keeps the
  // settlement properly equipped, and anything less wastes a little effort.
  const toolFactor=.85+.15*Math.min(1,(s.tools||0)/Math.max(1,pop*.1));
  for(const t of oreTiles){
   if(t.oreStock===undefined){t.oreCap=t.oreCap||100;t.oreStock=t.oreCap}
   if(facilityCount(s,'mine')>0&&s.miners>0&&t.oreStock>0){
    // Rich rock first: yield per miner falls with the seam, and blunt tools waste effort.
    const richness=t.oreCap?clamp(t.oreStock/t.oreCap,.05,1):1;
    const take=Math.min(t.oreStock,s.miners*.012*(.35+.65*richness)*(t.oreGrade||1)*toolFactor);
    t.oreStock-=take;oreProduced+=take;
   }
  }
  if(oreTiles.length&&!s.seamWarning&&oreTiles.every(t=>!t.oreCap||t.oreStock/t.oreCap<.2)){
   s.seamWarning=true;s.history.push(`Day ${w.day}: the local seams are nearly worked out; ore must be brought in.`);
   log('settlement',`The seams around ${s.name} are thinning. Extraction slows each year and the settlement will have to import ore from now on.`);
  }
  const stoneProduced=facilityCount(s,'mine')>0&&s.miners>0?Math.min(s.miners*.025,nearby.filter(t=>t.resources.includes('stone')).length*.1):0;
  s.ore+=oreProduced;s.stone+=stoneProduced;dailyProduction.ore=oreProduced;dailyProduction.stone=stoneProduced;
  // Prototype 10: workshops work to order. Every line below is sized from what its own customers
  // will actually use in a day — households replacing broken furniture, the smith replacing worn
  // tools, the smelter feeding the smith, the joiner feeding the household — and staffed with the
  // hands that order needs. Demand decides what is made; the crew decides how much of it can be.
  // What a line asks for and cannot get is kept as a vacancy, and a vacancy is a job.
  const craft=Math.max(0,s.craftspeople),workshopActive=facilityCount(s,'craft')>0;
  // Workshops and kilns must leave a construction reserve untouched. Without one every day's
  // timber was consumed on the day it was cut and no settlement could ever bank the 100 wood a
  // timber yard or market costs, so the industrial economy never assembled itself.
  const timberReserve=Math.max(25,pop*.5);
  // Final demand first. A house's furniture turns over at twelve units a year; a smith's order book
  // is the wear of every tool in use plus a working pool of one tool per ten residents, rebuilt over
  // a season rather than conjured. These two are the only things anyone ultimately wants.
  const houseCount0=Math.max(1,Math.ceil(pop/3));
  const furnitureTarget=facilityCount(s,'furniture')>0?householdFurnitureNeed(s,houseCount0):0;
  const toolWearRate=((s.miners||0)+craft)*.0004+(s.loggers||0)*.00015;
  // How many tools a town wants is already written in the barter table: it buys until it holds a
  // quarter of a tool per resident and keeps three fifths of that before it will sell. Production
  // aims at the same line rather than inventing a second number, so a town with a forge supplies
  // itself and one without can buy — which is what put GREENVALE-3 down to five tools for a whole
  // seed, since a town that never holds a surplus never has one to sell.
  const toolNeed=pop*.25;
  const toolPoolGap=Math.max(0,Math.min(toolNeed-(s.tools||0),Math.max(6,pop*.6)-(s.tools||0)));
  // A forge builds a tool pool up; a workshop with no forge still beats iron at its own hearth, at
  // about the rate its own hands wear tools out, so the rack holds instead of running down to
  // nothing. Whether a town ever raised a smithy came down to whether it banked sixty loads of
  // stone, which only a town with a stone seam nearby could do, so a stone-poor town could own no
  // tools for a whole century while a forge two valleys away sat on a full rack.
  const smithy=facilityCount(s,'blacksmith')>0;
  const toolsTarget=smithy?toolWearRate+toolPoolGap/120:(workshopActive?toolWearRate:0);
  // Boards and dressed stone are also building material, so a town keeps a small standing order for
  // the next house or market even when no joiner is waiting on them.
  const buildPlanks=workshopActive?Math.max(0,pop*.05-(s.planks||0))/90:0;
  const buildStone=facilityCount(s,'stonework')>0?Math.max(0,pop*.08-(s.cutStone||0))/90:0;
  // A neighbour's unmet need is real demand too, but only what this town's traders can actually haul
  // between fortnightly reviews, and only with the hands left over after the local orders are served.
  const partners=w.settlements.filter(o=>o!==s&&!o.abandoned&&o.people.some(p=>p.alive)&&Math.hypot(o.x-s.x,o.y-s.y)<=34);
  const haulage=Math.max(0,s.traders)*10*partners.length;
  const exportDemand=(key,needPerHead)=>haulage>0?Math.min(partners.reduce((a,o)=>a+Math.max(0,o.population*needPerHead-(Number(o[key])||0)),0),haulage)/30:0;
  // The chain is walked backwards from final demand, so the smelter is sized by the forge and the
  // kiln by the smelter, instead of every line reading a flat rate per craftsperson.
  const barsTarget=facilityCount(s,'blacksmith')>0?toolsTarget/3:0;
  const orderLines=[
   {key:'planks',rate:.050,active:workshopActive,need:furnitureTarget/.8+buildPlanks,ship:exportDemand('planks',.35)},
   {key:'furniture',rate:.040,active:facilityCount(s,'furniture')>0,need:furnitureTarget,ship:0},
   // A collier's rate is set so one hand at the kiln feeds exactly one hand at the smelter.
   {key:'charcoal',rate:.0445,active:facilityCount(s,'charcoal')>0,need:facilityCount(s,'smelter')>0?barsTarget/.72*.8:0,ship:exportDemand('charcoal',.4)},
   {key:'metalBars',rate:.040,active:facilityCount(s,'smelter')>0,need:barsTarget,ship:exportDemand('metalBars',.1)},
   {key:'cutStone',rate:.045,active:facilityCount(s,'stonework')>0,need:buildStone,ship:exportDemand('cutStone',.18)},
   {key:'tools',rate:.030,active:smithy||workshopActive,need:toolsTarget,ship:0}
  ];
  // The crew is shared by water-filling: a line that asks for less than an even share gets all it
  // asked for, and the rest divide what is left. Proportional sharing instead shrank the forge behind
  // the joiner — a town with a large furniture order handed the smith a fraction of a hand and ran
  // its tools down, while furniture got its own proportion of a want ten times larger. The saw and
  // the joiner ask for the same hands by construction, so they still shrink together.
  const wants=orderLines.map(l=>l.active?Math.max(0,l.need/l.rate):0);
  const ascending=wants.slice().sort((a,b)=>a-b);
  let spareCrew=craft,level=Infinity;
  for(let i=0;i<ascending.length;i++){
   const share=spareCrew/(ascending.length-i);
   if(ascending[i]<=share)spareCrew-=ascending[i];
   else{level=share;break}
  }
  for(const l of orderLines)l.hands=Math.min(l.active?Math.max(0,l.need/l.rate):0,level);
  const localBench=orderLines.reduce((a,l)=>a+l.hands,0);
  let leftoverHands=Math.max(0,craft-orderLines.reduce((a,l)=>a+l.hands,0));
  for(const l of orderLines){
   if(!l.active||!(l.ship>0))continue;
   const shipHands=Math.min(leftoverHands,l.ship/l.rate);
   l.hands+=shipHands;leftoverHands-=shipHands;
  }
  for(const l of orderLines)l.target=l.active?l.need+l.ship:0;
  // The order book the labour rotation reads: the posts this settlement would fill if it had the
  // people. An unfilled post is a job, which is what turns demand into employment rather than into
  // a fixed output dial.
  const benchHands=orderLines.reduce((a,l)=>a+l.hands,0);
  // Export orders are not counted in the book the rotation hires from: a caravan's reach should not
  // advertise posts a town would only fill by taking hands from its own customers.
  const wantedHands=orderLines.reduce((a,l)=>a+(l.active?l.need/l.rate:0),0);
  s.workshopOrders={wanted:+wantedHands.toFixed(2),hands:+benchHands.toFixed(2),vacancies:+Math.max(0,wantedHands-localBench).toFixed(2),
   planks:+orderLines[0].target.toFixed(2),furniture:+orderLines[1].target.toFixed(2),charcoal:+orderLines[2].target.toFixed(2),
   metalBars:+orderLines[3].target.toFixed(2),cutStone:+orderLines[4].target.toFixed(2),tools:+orderLines[5].target.toFixed(2)};
  // Sawing comes before joinery and fuel before smelting: each line can only use what the earlier one
  // has already put on the shelf today.
  const planksMade=Math.min(orderLines[0].hands*.050,Math.max(0,s.wood-timberReserve)*.8,orderLines[0].target);
  s.wood-=planksMade/.8;dailyProduction.planks=planksMade;s.planks=(s.planks||0)+planksMade;
  const charcoalMade=Math.min(orderLines[2].hands*.0445,Math.max(0,s.wood-timberReserve)*.8,orderLines[2].target);
  s.wood-=charcoalMade/.8;dailyProduction.charcoal=charcoalMade;s.charcoal=(s.charcoal||0)+charcoalMade;
  const cutStoneMade=Math.min(orderLines[4].hands*.045,Math.max(0,s.stone-Math.max(15,pop*.4))*.78,orderLines[4].target);
  s.stone-=cutStoneMade/.78;dailyProduction.cutStone=cutStoneMade;s.cutStone=(s.cutStone||0)+cutStoneMade;
  const smeltOre=Math.min(orderLines[3].hands*.056,s.ore,orderLines[3].target/.72),smelt=Math.min(smeltOre,s.charcoal/.8);
  s.ore-=smelt;s.charcoal-=smelt*.8;dailyProduction.metalBars=smelt*.72;s.metalBars=(s.metalBars||0)+smelt*.72;
  const toolUsers=(s.miners||0)+(s.craftspeople||0);
  // A blacksmith needs iron and a haft for each tool; a town with no smith can only wear out what it
  // already has. A bar of iron is enough for three tool heads; without bars a smithy falls back on a
  // bloomery: raw ore at half the yield, burning charcoal.
  const barHeads=(Number(s.metalBars)||0)*3,oreHeads=(Number(s.ore)||0)*1.5,fuelHeads=(Number(s.charcoal)||0)*2.5;
  const toolMetal=Math.min(barHeads+Math.min(oreHeads,fuelHeads),orderLines[5].hands*.030,orderLines[5].target);
  const toolMade=Math.min(toolMetal,s.wood);
  const fromBars=Math.min(Number(s.metalBars)||0,toolMade/3),oreHeadsLeft=Math.max(0,toolMade-fromBars*3);
  s.metalBars=(Number(s.metalBars)||0)-fromBars;
  s.ore=(Number(s.ore)||0)-oreHeadsLeft/1.5;
  s.charcoal=(Number(s.charcoal)||0)-Math.min(Number(s.charcoal)||0,oreHeadsLeft*.5);
  s.wood-=toolMade;dailyProduction.tools=toolMade;
  s.toolsMadeTotal=(s.toolsMadeTotal||0)+toolMade;
  // Tools wear out in daily use by the people who handle them; without a blacksmith a settlement
  // slowly runs blunt.
  const toolWear=toolUsers*.0004+(s.loggers||0)*.00015, worn=Math.min(s.tools||0,toolWear);
  s.tools=Math.max(0,(s.tools||0)+toolMade-worn);
  s.toolsWornTotal=(s.toolsWornTotal||0)+worn;
  // A worn head is not rubbish: the smith reforges it. Three heads come from a bar, so a third of a
  // bar per worn tool is a closed loop: once the seams are worked out the trade survives on scrap
  // alone, held back only by the timber for new hafts.
  s.metalBars=(Number(s.metalBars)||0)+worn/3;
  s.tools=Math.min(s.tools,Math.max(6,pop*.6));
  const furnitureMade=Math.min(orderLines[1].hands*.040,Math.max(0,s.planks)*.8,orderLines[1].target);
  s.planks=Math.max(0,s.planks-furnitureMade/.8);dailyProduction.furniture=furnitureMade;s.furniture=(s.furniture||0)+furnitureMade;
  s.lastProduction=dailyProduction;
  // Household heat is a firewood demand, not a charcoal one: charcoal here is the forge fuel the
  // kiln, smelter and bloomery share, while homes burn split lengths. Charging both fuels for the
  // same warm room was the largest single draw on timber in the world.
  const coldSeason=seasonDay<22,householdWoodNeed=pop*(coldSeason?.012:.0075),woodNeed=householdWoodNeed+s.craftspeople*.012;
  const woodUsed=Math.min(s.wood,woodNeed);s.wood-=woodUsed;s.woodUsed+=woodUsed;if(s.wood>woodCap)s.wood=woodCap;
  // Household furniture: each house holds at most 10 units. Up to 12 units per house break each year.
  const houseCount=Math.max(1,Math.ceil(pop/3));s.houseFurniture=Math.min(houseCount*10,Math.max(0,s.houseFurniture||0));
  const marketActive=facilityCount(s,'market')>0;const furnitureNeed=householdFurnitureNeed(s,houseCount);
  const furnitureBroken=s.houseFurniture*FURNITURE_WEAR;s.houseFurniture-=furnitureBroken;s.furnitureBrokenTotal=(s.furnitureBrokenTotal||0)+furnitureBroken;
  // Replacements are bought from local finished-goods stock only when a market exists. No free furniture is created.
  const furnitureBought=marketActive?Math.min(Math.max(0,s.furniture||0),furnitureNeed):0;s.furniture=Math.max(0,(s.furniture||0)-furnitureBought);s.houseFurniture+=furnitureBought;s.furnitureBoughtTotal=(s.furnitureBoughtTotal||0)+furnitureBought;
  if(woodUsed+0.001<woodNeed&&pop>0&&w.day%7===0)log('trade',`${s.name} lacks enough timber for household fuel and workshop demand.`);
  // Timber is renewable but finite locally. When homes and workshops cannot get enough, the
  // settlement first bids harder for it through the barter market (scarcity prices rise from
  // the empty store), then regresses: cold households lose health, and unhealthy households
  // stop having children. The nearby woodland recovers meanwhile, and once supply is secure
  // again the settlement settles onto whatever its forest can sustainably yield.
  const timberShortfall=woodNeed>0?Math.max(0,1-woodUsed/woodNeed):0;
  if(pop>0&&timberShortfall>.1){
   // A settlement short of timber is not settled into its woodland, however brief the shortage.
   s.settledIntoStagnation=false;
   // Capped so the counter measures a lasting crisis rather than accumulating without limit;
   // a settlement that recovers clears its decline within a couple of years.
   s.timberCrisisDays=Math.min(400,(s.timberCrisisDays||0)+1);
   if(timberShortfall>.2)for(const person of alive)person.health=Math.max(0,person.health-.45*timberShortfall);
   if(s.timberCrisisDays===45)log('trade',`TIMBER CRISIS: ${s.name} can no longer heat its homes or supply its workshops from local woodland. ${pop} residents; ${Math.floor(s.wood)} timber in store, ${Math.floor(nearby.reduce((a,t)=>a+(t.terrain==='forest'?(t.treeStock||0):0),0))} standing nearby.`);
   if(s.timberCrisisDays>=120&&!s.timberRegressing){s.timberRegressing=true;s.regressionDay=w.day;s.history.push(`Day ${w.day}: entered a timber-led decline after ${s.timberCrisisDays} days without enough fuel and building wood.`);log('settlement',`DECLINE — ${s.name} has gone ${s.timberCrisisDays} days without adequate timber. Households are cold, births have stopped, and residents are looking to better-supplied communities. Population: ${pop}.`)}
  }else{
   s.timberCrisisDays=Math.max(0,(s.timberCrisisDays||0)-2);
   if(s.timberCrisisDays===0){
    if(s.timberRegressing){s.timberRegressing=false;if(s.stagnationDay===undefined){s.stagnationDay=w.day;s.history.push(`Day ${w.day}: fuel and building wood are secure again; the settlement settles at the level its woodland can sustain.`);log('settlement',`SUSTAINED — ${s.name} has come through its timber decline and settled at ${pop} residents, living within what the woodland nearby can regrow.`)}else{s.history.push(`Day ${w.day}: timber supply recovered again; the settlement holds at ${pop} residents.`)}}
    // Settled describes the settlement now: a secure supply, in a place it has lived through a decline.
    if(s.stagnationDay!==undefined)s.settledIntoStagnation=true;
   }
  }
  // Standing timber nearby, for the settlement panel.
  s.woodlandStock=nearby.reduce((a,t)=>a+(t.terrain==='forest'?(t.treeStock||0):0),0);
  if(pop>0){const heatComfort=Math.min(1,woodUsed/Math.max(.001,householdWoodNeed)),comfort=heatComfort*.035+(s.houseFurniture/Math.max(1,houseCount*10))*.025;for(const person of alive)person.health=Math.min(100,person.health+comfort);if(furnitureBought>0&&w.day%30===0)log('settlement',`${s.name}'s market sells ${furnitureBought.toFixed(2)} furniture units to households; household stock is ${s.houseFurniture.toFixed(1)}/${houseCount*10}.`)}
  const workers=alive.filter(p=>isWorkingAge(p)),wages=Math.min(s.coin,workers.length*.035);s.coin-=wages;
  for(const p of workers)p.wealth+=wages/Math.max(1,workers.length);
  s.coin+=Math.min(.25,pop*.002);
  // Births need household partners, healthy adults, food security and spare housing.
  if(w.day%30===0&&(s.food+(s.produce||0))>=pop*20&&pop<s.housingCapacity){
   const households=new Map();for(const p of alive){if(!households.has(p.household))households.set(p.household,[]);households.get(p.household).push(p)}
   for(const members of households.values()){
    if(s.population>=s.housingCapacity)break;
    const mother=members.find(p=>{const rp=raceProfile(p.race);return p.alive&&p.gender==='woman'&&p.age>=rp.fertilityStart&&p.age<=rp.fertilityEnd&&p.health>=65});
    const partner=members.find(p=>p.alive&&p!==mother&&mother&&p.gender!==mother.gender&&p.age>=raceProfile(p.race).fertilityStart&&p.age<=raceProfile(p.race).fertilityEnd+15&&p.health>=55);
    if(mother&&partner&&randAt(w.seed,s.x,s.y,w.day+mother.ageDays)<.025){
     const race=randAt(w.seed,s.x,s.y,w.day+mother.ageDays+17)<.82?mother.race:['Human','Elf','Dwarf','Orc','Halfling'][Math.floor(randAt(w.seed,s.x,s.y,w.day+mother.ageDays+18)*5)];
     const first=makeName(rng((w.seed^Math.imul(w.day+1,2654435761)^Math.imul(s.x+3,2246822519))>>>0),raceNameKey(race),{gender:randAt(w.seed,s.x,s.y,w.day+mother.ageDays+19)<.5?'woman':'man'});
     const surname=mother.name.split(' ').slice(-1)[0];
     const baby={id:'person-'+(w.nextPersonId++),name:first+' '+surname,race,age:0,ageDays:0,gender:randAt(w.seed,s.x,s.y,w.day+mother.ageDays+19)<.5?'woman':'man',occupation:'child',alive:true,household:mother.household,wealth:0,health:100,needs:{food:1},relationships:[mother.id,partner.id],home:s.id,goal:'grow up safely'};
     s.people.push(baby);s.population++;s.births++;(s.birthRegister||(s.birthRegister=[])).unshift({day:w.day,name:baby.name});s.annualFoodLedger.births++;mother.relationships.push(baby.id);partner.relationships.push(baby.id);log('people',`${baby.name} is born in ${s.name}, during a period of relative security.`);
    }
   }
  }
  for(const p of s.people){if(!p.alive)continue;p.ageDays=(p.ageDays||p.age*365)+1;p.age=Math.floor(p.ageDays/365)}
  if(w.day%365===0){const year=Math.ceil(w.day/365);s.foodLedgerHistory=s.foodLedgerHistory||[];s.foodLedgerHistory.unshift({...s.annualFoodLedger,year});if(s.foodLedgerHistory.length>500)s.foodLedgerHistory.length=500;s.annualFoodLedger={year:year+1,produced:0,consumed:0,spoiled:0,starvationDeaths:0,births:0};s.annualMigration={year,in:0,out:0};for(const p of s.people){if(!p.alive)continue;const rp=raceProfile(p.race);if(p.age<rp.lifeMin-12)continue;const excess=Math.max(0,p.age-rp.lifeMin+12);const risk=clamp(rp.annualRisk+excess*excess/(Math.max(1,rp.lifeMax-rp.lifeMin)*Math.max(1,rp.lifeMax-rp.lifeMin))*.24,0,.85);if(p.age>=rp.lifeMax) {markDead(s,p);s.naturalDeaths++;s.population--;log('people',`${p.name} (${p.race}) dies at age ${p.age} in ${s.name} — cause: old age.`)}else if(randAt(w.seed,Number(p.id.replace('person-',''))||0,p.age,w.day)<risk){markDead(s,p);s.naturalDeaths++;s.population--;log('people',`${p.name} (${p.race}) dies at age ${p.age} in ${s.name} — cause: natural causes.`)}}}
  if(w.day%15===0&&s.food<Math.max(4,s.population*4)&&s.foodShortageDays>=3){
   const targets=w.settlements.filter(t=>t!==s&&!t.abandoned&&t.people.some(p=>p.alive)&&t.population<t.housingCapacity&&t.food>t.population*5).sort((a,b)=>(b.food/Math.max(1,b.population))-(a.food/Math.max(1,a.population)));
   const target=targets[0];
   if(target&&s.population<=8&&s.foodShortageDays>=6){
    // Severe crisis: spread evacuation across every viable receiving community with spare housing.
    let moved=0;const destinations=[];
    for(const destination of targets){
     while(s.people.some(p=>p.alive)&&destination.population<destination.housingCapacity){
      const idx=s.people.findIndex(p=>p.alive);if(idx<0)break;
      const migrant=s.people.splice(idx,1)[0];migrant.home=destination.id;migrant.household=Math.floor(destination.people.length/3);
      s.population--;s.emigrants++;s.netMigration--;s.annualMigration.out++;destination.people.push(migrant);destination.population++;destination.immigrants++;destination.netMigration++;destination.annualMigration.in++;const assessment=migrationProfessionAssessment(destination,migrant);const me={day:w.day,person:migrant.id,name:migrant.name,occupation:migrant.occupation,professionNeeded:assessment.needed,from:s.id,to:destination.id,reason:'emergency evacuation'};w.migrationEvents=w.migrationEvents||[];w.migrationEvents.unshift(me);s.migrationEvents.push(me);destination.migrationEvents.push(me);moved++;
      if(!destinations.includes(destination.name))destinations.push(destination.name);
     }
     if(!s.people.some(p=>p.alive))break;
    }
    if(moved)log('people',`EMERGENCY EVACUATION: ${moved} residents leave ${s.name} for ${destinations.join(', ')} after a prolonged food crisis. Each arrival is an existing resident; receiving communities are checked for food and housing capacity.`);
   }else if(target){
    const migrantIndex=s.people.findIndex(p=>p.alive&&!['child','elder'].includes(p.occupation));
    if(migrantIndex>=0){const migrant=s.people.splice(migrantIndex,1)[0];const assessment=migrationProfessionAssessment(target,migrant);migrant.home=target.id;migrant.household=Math.floor(target.people.length/3);s.population--;s.emigrants++;s.netMigration--;s.annualMigration.out++;target.people.push(migrant);target.population++;target.immigrants++;target.netMigration++;target.annualMigration.in++;const me={day:w.day,person:migrant.id,name:migrant.name,occupation:migrant.occupation,professionNeeded:assessment.needed,from:s.id,to:target.id,reason:'food shortage and better prospects'};w.migrationEvents=w.migrationEvents||[];w.migrationEvents.unshift(me);s.migrationEvents.push(me);target.migrationEvents.push(me);log('people',`MIGRATION: ${migrant.name}, a ${migrant.occupation||'resident'}, leaves ${s.name} for ${target.name}. The profession is ${assessment.needed?'needed and welcomed':'not currently in demand and may strain local resources'}.`)}
   }
  }
  // Timber-led emigration: a settlement that cannot supply fuel or building wood, and has not
  // been able to buy its way out through the barter market, loses working-age residents to
  // communities that still have wood to spare. This is what turns over-chopping into a real
  // decline instead of an unlimited lumberyard.
  // A settlement with no woodland at all can never produce timber, whatever its labour: it is a
  // place to leave rather than a place to defend. It may empty itself completely, and it is
  // judged against anywhere it could live rather than against the timber rankings that decide
  // ordinary timber-led emigration.
  const noWoodland=!nearby.some(t=>t.terrain==='forest');
  if(w.day%15===0&&(s.timberCrisisDays||0)>=90&&(noWoodland||s.population>4)){
   const hasWood=t=>nearbyTilesFor(t).some(x=>x.terrain==='forest');
   const destinations=w.settlements.filter(t=>t!==s&&!t.abandoned&&t.people.some(p=>p.alive)&&t.population<t.housingCapacity&&(noWoodland?hasWood(t)&&foodCover(t)>GRAIN.dispersal:t.wood>t.population*.6&&(t.timberCrisisDays||0)===0)).sort((a,b)=>(b.wood/Math.max(1,b.population))-(a.wood/Math.max(1,a.population)));
   const target=destinations[0];
   // A settlement short of timber does not send its woodcutters away first: they are the only
   // residents who can end the shortage. Spare trades and farmers go before the axe. Where there
   // is no woodland, nobody can stay useful, so anyone living can go, elders included.
   const idxOther=s.people.findIndex(p=>p.alive&&isWorkingAge(p)&&!['farmer','logger'].includes(p.occupation));
   const idxFarmer=s.people.findIndex(p=>p.alive&&isWorkingAge(p)&&p.occupation==='farmer');
   const pick=idxOther>=0?idxOther:idxFarmer>=0?idxFarmer:s.people.findIndex(p=>p.alive&&(noWoodland||isWorkingAge(p)));
   if(target&&pick>=0){
    // Households leave together. Sending one resident every fifteen days walked a treeless site's
    // adults out first and left a handful of unaccompanied children to follow them; a family
    // moves as a family, and the site clears in a third of the time.
    const home=s.people[pick].household;
    const kin=noWoodland&&home!==undefined?s.people.filter(p=>p.alive&&p.household===home):[s.people[pick]];
    const leaving=kin.slice(0,6);
    // Prefer a receiver with room for the whole household rather than overflowing its housing.
    const dest=destinations.find(t=>t.housingCapacity-t.population>=leaving.length)||target;
    s.people=s.people.filter(p=>!leaving.includes(p));
    for(const migrant of leaving){
     const assessment=migrationProfessionAssessment(dest,migrant);
     migrant.home=dest.id;migrant.household=Math.floor(dest.people.length/3);
     s.population--;s.emigrants=(s.emigrants||0)+1;s.netMigration=(s.netMigration||0)-1;s.annualMigration=s.annualMigration||{year:Math.ceil(w.day/365),in:0,out:0};s.annualMigration.out++;
     dest.people.push(migrant);dest.population++;dest.immigrants=(dest.immigrants||0)+1;dest.netMigration=(dest.netMigration||0)+1;dest.annualMigration=dest.annualMigration||{year:Math.ceil(w.day/365),in:0,out:0};dest.annualMigration.in++;
     s.migrationEvents=s.migrationEvents||[];dest.migrationEvents=dest.migrationEvents||[];
     const event={day:w.day,person:migrant.id,name:migrant.name,occupation:migrant.occupation,professionNeeded:assessment.needed,from:s.id,to:dest.id,reason:'timber shortage and better prospects'};
     w.migrationEvents=w.migrationEvents||[];w.migrationEvents.unshift(event);s.migrationEvents.push(event);dest.migrationEvents.push(event);
    }
    const head=leaving[0],surname=String(head.name||'').split(' ').slice(-1)[0];
    const who=leaving.length>1?`${leaving.length} members of one household (${surname})`:`${head.name}, a ${head.occupation||'resident'}`;
    log('people',`MIGRATION: ${who} ${leaving.length>1?'leave':'leaves'} ${s.name} for ${dest.name}${noWoodland?'; there is no woodland at this site to live from':', where timber is more plentiful'}.`);
   }else if(!target&&s.timberCrisisDays===90){
    log('trade',`${s.name} needs timber it cannot buy; no neighbouring community has surplus wood to spare, and residents have nowhere better to go.`);
   }
  }
  s.population=s.people.filter(p=>p.alive).length;
  if(s.population===0&&!s.abandoned){s.abandoned=true;s.abandonedDay=w.day;
   // An emptied site closes its famine here: the abandoned branch skips the recovery path, so a
   // town that starved out would otherwise still be reported as in famine forever.
   if((s.famineDays||0)>0){s.famineDays=0;s.history.push(`Day ${w.day}: the harvest shortfall ends with the site; no residents remain.`)}s.history.push(`Abandoned on day ${w.day}; no living residents remain at the site.`);log('settlement',`ABANDONED — ${s.name} has no living residents on day ${w.day}. Its buildings and claim to the land remain in the historical record.`);log('people',`${s.name} has become abandoned; its fields and buildings remain on the map.`);}
  s.housing=Math.ceil(s.population/3);
  s.housingCapacity=Math.max(s.housingCapacity,s.population+Math.max(0,Math.ceil(s.initialPopulation*.16)));
  // Capacity scales with actual population, and any surplus beyond safe storage is lost rather than compounding forever.
  s.granaryCapacity=granaryCapacityFor(s);s.woodCapacity=Math.max(20,s.population*8);s.stoneCapacity=Math.max(20,s.population*4);s.oreCapacity=Math.max(10,s.population*2);s.goodsCapacity=Math.max(20,s.population*5);
  if(s.food>s.granaryCapacity){s.foodWasted+=s.food-s.granaryCapacity;s.food=s.granaryCapacity}
  if(s.wood>s.woodCapacity)s.wood=s.woodCapacity;
  if(s.stone>s.stoneCapacity)s.stone=s.stoneCapacity;
  if(s.ore>s.oreCapacity)s.ore=s.oreCapacity;for(const g of ['planks','charcoal','cutStone','metalBars','tools','furniture'])if(s[g]>s.goodsCapacity)s[g]=s.goodsCapacity;
  if(w.day%30===0){
   const cover=foodCover(s);
   if(cover>20&&s.foodShortageDays===0)log('trade',`${s.name} has comfortable food reserves (${Math.floor(cover)} days at current demand).`);
   if(s.population<s.initialPopulation*.7&&s.population>0)log('people',`${s.name} has declined to ${s.population} residents from ${s.initialPopulation}.`);
  }
 }
 // Prototype 10: proactive bilateral barter. Markets review every 15 days so food crises do not wait a full month.
 if(w.day%15===0){
  const active=w.settlements.filter(s=>s.people.some(p=>p.alive)&&s.traders>0);
  const defs=[
   {key:'food',label:'food',stock:'food',base:1,need:p=>p*8,reserve:p=>p*5.5},
   // Roots, meat and fish are a real good at the table: a town sells above five days' worth and
   // buys while it holds less than fifteen, so a region can move its second harvest to the town whose
   // grain year failed.
   {key:'produce',label:'roots and fish',stock:'produce',base:1.2,need:p=>p*30,reserve:p=>p*10},
   {key:'wood',label:'timber',stock:'wood',base:1.5,need:p=>p*2,reserve:p=>p*.8},
   {key:'stone',label:'stone',stock:'stone',base:2,need:p=>p*.35,reserve:p=>p*.15},
   {key:'ore',label:'ore',stock:'ore',base:3,need:p=>p*.15,reserve:p=>p*.07},
   {key:'planks',label:'planks',stock:'planks',base:2.2,need:p=>p*.35,reserve:p=>p*.1},
   {key:'charcoal',label:'charcoal',stock:'charcoal',base:1.8,need:p=>p*.4,reserve:p=>p*.12},
   {key:'cutStone',label:'cut stone',stock:'cutStone',base:2.5,need:p=>p*.18,reserve:p=>p*.05},
   {key:'metalBars',label:'metal bars',stock:'metalBars',base:4.5,need:p=>p*.1,reserve:p=>p*.03},
   {key:'tools',label:'tools',stock:'tools',base:5,need:p=>p*.25,reserve:p=>p*.15},
   {key:'furniture',label:'furniture',stock:'furniture',base:3.5,need:p=>p*.08,reserve:p=>p*.02}
  ];
  const popOf=s=>s.people.filter(p=>p.alive).length;
  const scarcity=(s,r)=>{
   const pop=popOf(s),stock=Math.max(0,Number(s[r.stock])||0);
   const target=Math.max(1,r.need(pop));
   const stockPressure=1.45-stock/target;
   // Grain is priced by the days it covers, not by an absolute stock. A town whose granary is
   // full is cheap to feed; one drawing down its last weeks climbs steeply, and a town actually
   // in famine bids whatever it has.
   const cover=grainCover(s,pop);
   const foodUrgency=r.key==='food'?clamp((GRAIN.priceZero-cover)/GRAIN.priceZero,0,1)*1.15+((s.famineDays||0)>0?.6:0):0;
   const chainNeed=(r.key==='charcoal'&&s.ore>pop*.08)?.18:(r.key==='tools'&&s.planks>pop*.1)?.12:0;
   return clamp(stockPressure+foodUrgency+chainNeed,.45,4.0);
  };
  // Smooth local reference prices so one daily fluctuation cannot whipsaw a barter deal.
  // Prices are relative barter values, not coins; urgency and production-chain demand matter.
  for(const s of active){
   s.priceHistory=s.priceHistory||[];
   for(const r of defs){
    const raw=scarcity(s,r),previous=Number(s.market[r.key])||raw;
    // Scarcity is noticed at once and forgotten slowly: grain rises on a short week and only
    // eases once the granary has actually refilled.
    const pull=r.key==='food'?(raw>previous?.55:.22):.38;
    s.market[r.key]=clamp(previous*(1-pull)+raw*pull,.45,4.0);
    if(Math.abs(s.market[r.key]-previous)>=.15){
     s.priceHistory.unshift({day:w.day,resource:r.key,old:Math.round(previous*100)/100,new:Math.round(s.market[r.key]*100)/100,stock:Math.round((Number(s[r.stock])||0)*10)/10});
     if(s.priceHistory.length>100)s.priceHistory.length=100;
    }
   }
  }
  let deals=0,unitsMoved=0;const used=new Set();
  // Evaluate pairs and resource pairs; trade only where each side has a surplus of what it gives
  // and a shortage of what it receives. Values must be reasonably balanced for both parties.
  for(let i=0;i<active.length;i++){
   for(let j=i+1;j<active.length;j++){
    const a=active[i],b=active[j];if(used.has(a.id+'|'+b.id))continue;
    const route=routeFor(a,b),dist=route?route.cost:Math.hypot(a.x-b.x,a.y-b.y);if(dist>34)continue;
    const capA=Math.max(2,Math.floor(a.traders*10*clamp(1-dist/42,.3,1)));
    const capB=Math.max(2,Math.floor(b.traders*10*clamp(1-dist/42,.3,1)));
    let best=null;
    for(const giveA of defs){for(const giveB of defs){
     if(giveA.key===giveB.key)continue;
     const pa=popOf(a),pb=popOf(b);
     const surplusA=Math.max(0,a[giveA.stock]-giveA.reserve(pa));
     const surplusB=Math.max(0,b[giveB.stock]-giveB.reserve(pb));
     const deficitA=Math.max(0,giveB.need(pa)-a[giveB.stock]);
     const deficitB=Math.max(0,giveA.need(pb)-b[giveA.stock]);
     if(surplusA<2||surplusB<2||deficitA<1||deficitB<1)continue;
     const valA=giveA.base*(a.market[giveA.key]||scarcity(a,giveA)),valB=giveB.base*(b.market[giveB.key]||scarcity(b,giveB));
     // A shortage is already counted in the units the town needs, so it caps the load directly.
     // Converting it through the reference prices a second time shrank a seven-tool payment to
     // a fraction and floored it to zero, so charcoal could never clear for the tools it lacked.
     // What has to balance is the value the two sides actually exchange, not the unit prices.
     const maxA=Math.min(surplusA,capA,deficitB),maxB=Math.min(surplusB,capB,deficitA);
     if(maxA<1||maxB<1)continue;
     let qtyA=Math.min(maxA,maxB*valB/valA);
     const qtyB=Math.min(maxB,qtyA*valA/valB);
     qtyA=Math.min(qtyA,qtyB*valB/valA);
     if(qtyA<1||qtyB<1)continue;
     const balance=(qtyA*valA)/Math.max(.01,qtyB*valB);
     if(balance<.55||balance>1.82)continue;
     const score=(Math.min(deficitA/Math.max(1,giveB.need(pa)),1)+Math.min(deficitB/Math.max(1,giveA.need(pb)),1)) + Math.min(surplusA/Math.max(1,giveA.need(pa)),2)*.1 + Math.min(surplusB/Math.max(1,giveB.need(pb)),2)*.1 - dist*.006;
     if(!best||score>best.score)best={giveA,giveB,qtyA,qtyB,score,dist};
    }}
    if(!best)continue;
    // Roads and wilds are dangerous: a caravan can be waylaid, and each raid makes the track worse.
    const dealRoute=routeFor(a,b);
    if(dealRoute&&randAt(w.seed,a.x*11+b.y,w.day,43)<dealRoute.danger*.2){
     w.banditRaids=(w.banditRaids||0)+1;
     for(const i of dealRoute.path){const tt=w.tiles[i];tt.banditRisk=Math.min(.8,(tt.banditRisk||0)+.03)}
     log('trade',`BANDITS: the caravan between ${a.name} and ${b.name} is waylaid; ${Math.round(best.qtyA)} ${best.giveA.label} and ${Math.round(best.qtyB)} ${best.giveB.label} are stolen, and the track grows less safe.`);
     a.history.push(`Day ${w.day}: bandits took ${Math.round(best.qtyA)} ${best.giveA.label} bound for ${b.name}.`);
     continue;
    }
    const {giveA,giveB}=best;const qtyA=Math.floor(best.qtyA),qtyB=Math.floor(best.qtyB);if(qtyA<1||qtyB<1)continue;
    // Final guards prevent either side dipping below its reserve or exceeding storage capacity.
    if(a[giveA.stock]-qtyA<giveA.reserve(popOf(a))||b[giveB.stock]-qtyB<giveB.reserve(popOf(b)))continue;
    a[giveA.stock]-=qtyA;b[giveA.stock]+=qtyA;
    b[giveB.stock]-=qtyB;a[giveB.stock]+=qtyB;
    // Traffic breeds banditry: every caravan that gets through makes the track a little richer
    // pickings, until the guards clear it again.
    if(dealRoute)for(const i of dealRoute.path){const tt=w.tiles[i];tt.banditRisk=Math.min(.8,+(tt.banditRisk||0)+.004)}
    a.tradeOut+=qtyA;a.tradeIn+=qtyB;b.tradeOut+=qtyB;b.tradeIn+=qtyA;
    a.tradeOutBy[giveA.key]=(a.tradeOutBy[giveA.key]||0)+qtyA;a.tradeInBy[giveB.key]=(a.tradeInBy[giveB.key]||0)+qtyB;
    b.tradeOutBy[giveB.key]=(b.tradeOutBy[giveB.key]||0)+qtyB;b.tradeInBy[giveA.key]=(b.tradeInBy[giveA.key]||0)+qtyA;
    const valueA=qtyA*giveA.base*(a.market[giveA.key]||scarcity(a,giveA)),valueB=qtyB*giveB.base*(b.market[giveB.key]||scarcity(b,giveB));
    const ev={day:w.day,a:a.id,aName:a.name,b:b.id,bName:b.name,giveA:giveA.key,labelA:giveA.label,qtyA,giveB:giveB.key,labelB:giveB.label,qtyB,valueA:Math.round(valueA*10)/10,valueB:Math.round(valueB*10)/10,distance:Math.round(best.dist)};
    w.tradeEvents.unshift(ev);if(w.tradeEvents.length>1000)w.tradeEvents.length=1000;
    deals++;unitsMoved+=qtyA+qtyB;used.add(a.id+'|'+b.id);
    log('trade',`BARTER: ${a.name} gives ${qtyA} ${giveA.label} to ${b.name}; ${b.name} gives ${qtyB} ${giveB.label} in return (${Math.round(best.dist)} map tiles). No coins exchanged.`);
   }
  }
  w.lastTradeShipments=deals;w.lastTradeUnits=unitsMoved;
  if(deals>0)log('trade',`Barter review: ${deals} two-sided deals exchanged ${Math.floor(unitsMoved)} total resource units. Food security, reserves, distance and reference values constrained offers. No currency used.`);
  else if(w.day%90===0&&active.length>=2)log('trade','Seasonal barter review: no mutually acceptable exchange found. Settlements retain essential reserves; shortages, surplus, trader capacity and route distance constrain deals.');
 }
 // Seasonal voluntary migration: residents may seek safer food reserves or better work.
 // Keep the rate deliberately low; each move transfers one existing person and respects housing.
 if(w.day%90===0){
  const activeForMigration=w.settlements.filter(s=>!s.abandoned&&s.people.some(p=>p.alive));
  for(const source of activeForMigration){
   const sourcePeople=source.people.filter(p=>p.alive),sourcePop=sourcePeople.length;
   if(sourcePop<28||(source.lastVoluntaryMigrationDay&&w.day-source.lastVoluntaryMigrationDay<180))continue;
   const underemployed=sourcePeople.filter(p=>p.occupation==='labourer'&&isWorkingAge(p)).length;
   const sourceFoodDays=foodCover(source,sourcePop);
   const sourceOpportunity=source.businesses.filter(b=>b.kind!=='storage').length;
   const targets=activeForMigration.filter(t=>{
    if(t===source||t.people.filter(p=>p.alive).length>=t.housingCapacity)return false;
    // Nobody moves to a site with no woodland to live from: those places are emptying, not growing.
    if(!nearbyTilesFor(t).some(x=>x.terrain==='forest'))return false;
    const dist=(routeFor(source,t)||{cost:Math.hypot(t.x-source.x,t.y-source.y)}).cost,tp=t.people.filter(p=>p.alive).length;
    if(dist>22||t.food+(t.produce||0)<tp*8)return false;
    const targetFoodDays=foodCover(t,tp),targetOpportunity=t.businesses.filter(b=>b.kind!=='storage').length;
    return targetFoodDays>=Math.max(GRAIN.migrationFloor,sourceFoodDays*1.25)||targetOpportunity>=sourceOpportunity+2;
   }).sort((a,b)=>{
    const score=t=>{const pop=t.people.filter(p=>p.alive).length;return grainCover(t,pop)*GRAIN.scoreWeight+t.businesses.filter(b=>b.kind!=='storage').length*.8-Math.hypot(t.x-source.x,t.y-source.y)*.08};
    return score(b)-score(a);
   });
   const target=targets[0];
   if(!target)continue;
   if(sourceFoodDays>10&&underemployed<Math.max(2,sourcePop*.08)&&target.businesses.filter(b=>b.kind!=='storage').length<sourceOpportunity+2)continue;
   const migrant=sourcePeople.find(p=>isWorkingAge(p)&&p.occupation==='labourer')||sourcePeople.find(p=>isWorkingAge(p)&&!['farmer','logger','miner'].includes(p.occupation));
   if(!migrant)continue;
   const fromPop=sourcePop,toPop=target.people.filter(p=>p.alive).length;
   source.people=source.people.filter(p=>p.id!==migrant.id);
   migrant.home=target.id;migrant.household=Math.floor(target.people.length/3);target.people.push(migrant);
   source.population=fromPop-1;target.population=toPop+1;
   source.emigrants=(source.emigrants||0)+1;source.netMigration=(source.netMigration||0)-1;source.annualMigration=source.annualMigration||{year:Math.ceil(w.day/365),in:0,out:0};source.annualMigration.out++;
   target.immigrants=(target.immigrants||0)+1;target.netMigration=(target.netMigration||0)+1;target.annualMigration=target.annualMigration||{year:Math.ceil(w.day/365),in:0,out:0};target.annualMigration.in++;
   source.migrationEvents=source.migrationEvents||[];target.migrationEvents=target.migrationEvents||[];
   const event={day:w.day,person:migrant.id,name:migrant.name,from:source.id,to:target.id,reason:sourceFoodDays<=10?'seeking more reliable food reserves':'seeking better work and settlement prospects'};
   w.migrationEvents=w.migrationEvents||[];w.migrationEvents.unshift(event);source.migrationEvents.push(event);target.migrationEvents.push(event);
   source.lastVoluntaryMigrationDay=w.day;
   log('people',`MIGRATION: ${migrant.name}, a ${migrant.occupation||'resident'}, leaves ${source.name} for ${target.name}, ${event.reason}.`);
  }
 }
 // Economic specialisation, status evolution and emergency relocation are checked seasonally.
 if(w.day%15===0){
  for(const s of w.settlements){
   const pop=s.people.filter(p=>p.alive).length;
   if(w.day%90===0){
   const activeBusinesses=s.businesses.filter(b=>b.kind!=='storage').length;
   let next=s.kind;
   if(pop>=1200&&s.tradeIn+s.tradeOut>0&&activeBusinesses>=4)next='city';
   else if(pop>=260&&activeBusinesses>=3)next='town';
   else if(pop>=55)next='village';
   else if(pop>=12)next='hamlet';
   else if(pop>0)next='camp';
   if(pop>0&&next!==s.kind){const old=s.kind;s.kind=next;s.stageChanges++;log('people',`${s.name} develops from a ${old} into a ${next}, with ${pop} residents.`)}
   }
   // A community can relocate only after a prolonged crisis and only to a viable, unoccupied site.
   const recentShortages=(s.foodShortageHistory||[]).filter(Boolean).length;
   if(!s.abandoned&&pop>=8&&(s.foodShortageDays>=25||recentShortages>=30)&&s.food<pop*4&&s.relocations<2){
    const candidates=w.tiles.filter(t=>!['deep','shallow','mountain','peak'].includes(t.terrain)&&t.water&&Math.hypot(t.x-s.x,t.y-s.y)>=5&&Math.hypot(t.x-s.x,t.y-s.y)<=14&&!w.settlements.some(o=>o!==s&&Math.hypot(o.x-t.x,o.y-t.y)<4))
      .map(t=>{let fert=0,wood=0,food=0;for(const n of w.tiles){if(Math.abs(n.x-t.x)<=4&&Math.abs(n.y-t.y)<=4){if(n.terrain==='fertile')fert++;if(n.forest)wood++;if(['fertile','grass','forest','shallow'].includes(n.terrain))food++}}return {t,score:fert*3+wood+food}}).sort((a,b)=>b.score-a.score);
    const currentScore=(()=>{let fert=0,wood=0,food=0;for(const n of w.tiles){if(Math.abs(n.x-s.x)<=4&&Math.abs(n.y-s.y)<=4){if(n.terrain==='fertile')fert++;if(n.forest)wood++;if(['fertile','grass','forest','shallow'].includes(n.terrain))food++}}return fert*3+wood+food})();const better=candidates.find(c=>c.score>=currentScore+5);if(better){const ox=s.x,oy=s.y;s.x=better.t.x;s.y=better.t.y;s.relocations++;s.siteScore=better.score;s.foodShortageDays=0;s.foodShortageHistory=[];/* Relocation changes location, not inventory: no free food is granted. */s.history.push(`Relocated on day ${w.day} from tile ${ox},${oy} to ${s.x},${s.y} after a prolonged crisis.`);log('settlement',`RELOCATED — ${s.name} moves from tile ${ox},${oy} to ${s.x},${s.y} on day ${w.day}, seeking better land and freshwater. Population: ${pop}. Relocations used: ${s.relocations}/2.`)}else if(s.lastRelocationFailureDay===undefined||w.day-s.lastRelocationFailureDay>=360){s.lastRelocationFailureDay=w.day;log('settlement',`RELOCATION FAILED — ${s.name} has a shortage-pressure counter of ${s.foodShortageDays} and ${recentShortages} shortage-days in the last 90 days by day ${w.day}, but no qualifying alternative site was found. Population: ${pop}.`)}
   }
  }
 }


}
function advance(n){for(let i=0;i<n;i++)simulateDay();render()}
