// Generate the data used by the native travel drawer, without packaging an HTML/JS runtime.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import {fileURLToPath} from 'node:url'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
const root=fileURLToPath(new URL('../Content/WalkUI/',import.meta.url))
const out=path.join(root,'NativeAtlas')
fs.mkdirSync(out,{recursive:true})
const js=fs.readFileSync(path.join(root,'campus.js'),'utf8')
const routes=JSON.parse(fs.readFileSync(path.join(root,'routes.json'),'utf8'))
function literal(id){
 const key=' '+id+' = '
 const at=js.indexOf(key)
 if(at<0) throw Error(id)
 const str=js.slice(at+key.length,js.indexOf(';',at))
 return vm.runInNewContext('('+str+')',{}, {timeout:300,codeGeneration:{strings:false,wasm:false}})
}
const names=literal('Wl'), chars=literal('b6'), sites=literal('Dx'), floors=literal('Nx')
const assets=literal('campusAssets'), photos=new Map()
function image(src){
 const name=src.slice('assets/'.length).replaceAll('/','_').split('.')[0]
 if(!name.match(/^[\w-]+$/)||!fs.existsSync(path.join(root,src)))throw Error(src)
 photos.set(name,src)
 return name
}
function route(id){
 if(!routes[id])throw Error('Missing route '+id)
 return id
}
const campus=literal('Ro').map(({id,at,s})=>({
 id,title:sites.zh[id],x:at[0],y:at[1],
 sections:s.map(([floor,list])=>({
   id:floor,title:floors.zh[floor],cards:list.map(key=>{
     const label=key.startsWith('dorm:')?chars[key.slice(5)].ja.full:(names.zh[key]??names.ja[key]??key)
     return {id:route(key),title:label.replace(/^(校舍|部室棟|寮|放送室|音乐堂|第二音乐堂|食堂|体育馆|蓮ノ湖|屋顶|一楼|练习室) · /,''),image:image(assets['ui-t-'+key.replace(':','_')])}
   })
 }))
}))
const chapters=literal('chapters'),featured=literal('featured')
const covers=new Set(['station','kenrokuen','higashi','kazuemachi','omicho','utatsu'])
const city=Object.entries(literal('destinations')).map(([id,site])=>{
 const main=id==='utatsu'?'card':covers.has(id)?id:'album/'+id
 const cover=image('assets/kanazawa/'+main+'.webp')
 const meta=Object.entries(chapters).filter(([k,info])=>info[id]).map(([k,info])=>({id:k,ep:info[id],order:Object.keys(info).indexOf(id)}))
 if(featured.includes(id))meta.push({id:'story',order:featured.indexOf(id),ep:''})
 return {id,title:site.name[0][0],info:site.name[0][1],terms:site.name.flat().join('|'),route:route('@'+id+'/main'),image:cover,meta,
   shots:Object.entries(site.views).map(([view,v])=>({id:route('@'+id+'/'+view),title:v.name[0],terms:v.name.join('|'),
     image:v.cover?cover:image('assets/kanazawa/album/'+id+'-'+view+'.webp')}))}
})
const views=literal('r5').map(id=>({id,title:id==='all'?'全校':names.zh[id]??sites.zh[id]??id,image:image(assets['ui-t-'+id]??assets['ui-f-aerial'])}))
// Compile the original room frames and door positions into metres once. The marker and
// proximity tests still follow the live UE pawn; there is no bitmap of an interior.
const room=JSON.parse(fs.readFileSync(path.join(root,'rooms.js'),'utf8').trim().replace(/^[^=]*=/,'').replace(/;$/,''))
const stopData=literal('stops')
const captions=literal('kx')
const roomNames=literal('Ix')
const langs=['zh','tw','ja','en']
const phrases={}
function phrase(words){
 if(words.every(x=>typeof x==='string')&&words[0]&&!words.every(v=>v===words[0])) phrases[words[0]]=words.slice(1)
}
const phraseKeys='where here outside close views viewAll viewHint shoot lang look lookSpeed eye run advised light indoor festDay plainDay invert input fs fsOff hide keysTitle drag cancel shutDoor'.split(' ')
for(const key of phraseKeys)phrase(langs.map(t=>captions[t][key]))
for(const key of ['tools','eyes','runs','inputs','keys','moods','placeOutdoors']){
 for(const id of Object.keys(captions.zh[key]))phrase(langs.map(t=>captions[t][key]?.[id]))
}
for(const source of [names,roomNames,sites,floors,room.labels])
 for(const id of Object.keys(source.zh))phrase(langs.map(t=>source[t]?.[id]))
const prefix={
 zh:/^(校舍|部室棟|寮|放送室|音乐堂|第二音乐堂|食堂|体育馆|蓮ノ湖|屋顶|一楼|练习室) · /,
 tw:/^(校舍|部室棟|寮|放送室|音樂堂|第二音樂堂|食堂|體育館|蓮ノ湖|操場|屋頂|一樓|二樓) · /,
 ja:/^(校舎|部室棟|寮|放送室|音楽堂|第二音楽堂|食堂|体育館|蓮ノ湖|グラウンド|屋上|1階|2階)・/,
 en:/^(School|Club Building|Dorm|Broadcast|Music Hall|2nd Music Hall|Cafeteria|Gymnasium|Lake Hasu|Rooftop|1F) · /
}
for(const key of Object.keys(names.zh))phrase(langs.map(t=>names[t][key]?.replace(prefix[t],'')))
for(const site of city){
 const parts=site.terms.split('|')
 phrase(parts.filter((_,i)=>i%2===0));phrase(parts.filter((_,i)=>i%2===1))
 for(const s of site.shots) phrase(s.terms.split('|'))
 site.north=stopData[site.route]?.[5]??242
}
const supplement=JSON.parse(fs.readFileSync(new URL('AtlasLabels.json',import.meta.url),'utf8'))
Object.assign(phrases,supplement)
const rooms={}
const rect=([x,r,y,b])=>[[x,y],[r,y],[r,b],[x,b]]
function triangles(poly){
 const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 const ids=poly.map((p,i)=>i),tris=[]
 if(poly.reduce((s,p,i)=>s+area([0,0],p,poly[(i+1)%poly.length]),0)<0)ids.reverse()
 while(ids.length>=3){
   let done=false
   for(let i=0;i<ids.length;i++){
     const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length]
     if(area(poly[a],poly[b],poly[c])<=1e-7)continue
     if(ids.some(j=>![a,b,c].includes(j)&&[[a,b],[b,c],[c,a]].every(([v,w])=>area(poly[v],poly[w],poly[j])>-1e-7))) continue
     tris.push(a,b,c);ids.splice(i,1);done=true;break
   }
   if(!done)throw new Error('Invalid polygon '+JSON.stringify(poly))
 }
 return tris
}
function zone(key,shape,level=0,title=room.labels.zh[key]||roomNames.zh[key]||names.zh[key]||key){
 const poly=shape.map(pair=>pair.map(x=>Math.round(x*10000)/10000))
 return {key,title,level,poly:poly.flat(),tri:triangles(poly)}
}
for(const [id,set] of Object.entries(room.inside)){
 const zones=set.rooms.map(r=>{
   const {x,y,z,yaw}=r.frame,c=Math.cos(yaw),s=Math.sin(yaw)
   return zone(r.key,(r.poly||rect(r.bounds)).map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]),y)
 })
 const doors=set.doors.filter(d=>!d.passage).map(d=>[d.world.x,d.world.z,d.world.y])
 rooms['L_room_'+id]={zones,doors}
}
{
 const zones=[zone('',rect([-1.2,1.2,-30.5,29]),0,''),zone('',rect([-7.3,7.3,-1.2,1.2]),0,''),
   zone('',[[-1.2,29],[1.2,29],[-1.9,39],[-4.4,38.2]],0,''),zone('dormStair',rect([-7.3,-1.2,24.5,27.5]))]
 const doors=[]
 for(const q of room.dorm){
   const right=q.door>17, x=right?-7.25:1.4, z=q.z+(right?.265:-.265)
   doors.push([right?-1.325:1.325,q.z,0])
   const r=zone('dorm:'+q.id,rect([x,x+5.85,z-1.58,z+1.58]),0,chars[q.id].ja.full)
   r.number=String(q.door).padStart(2,'0');zones.push(r)
 }
 rooms.L_room_dorm2f={zones,doors}
}
const practice=[[-3,3.49,-3,2.69],[3.2,3.7,-2.72,-.98],[3.29,3.67,-.9,-.34],[3.06,3.54,.12,1.58],[1.04,1.82,-1.6,-.95],[1.4,2.1,-1.32,-.72],[1.7,2.46,-1.06,-.44]]
rooms.L_room_practice={zones:practice.map((r,i)=>zone(i?'#':'practice',rect(r),0,'')),doors:[]}
const [w,h,ox,oy,bits]=room.grid.clubroom_early
const bytes=Buffer.from(bits,'base64'),runs=[]
for(let j=0;j<h;j++){
 let start=-1
 for(let i=0;i<=w;i++){
   const k=i+j*w
   if(i<w&&(bytes[k>>3]&(1<<(k&7)))){if(start<0)start=i;continue}
   if(start<0)continue
   const old=runs.find(r=>r[0]===start&&r[1]===i&&r[3]===j)
   if(old)old[3]=j+1;else runs.push([start,i,j,j+1])
   start=-1
 }
}
rooms.L_room_clubearly={zones:runs.map(([a,b,c,d])=>zone('clubEarly',rect([ox+a*.05,ox+b*.05,oy+c*.05,oy+d*.05]),0,'')),doors:[]}
for(const level of new Set(Object.values(routes).map(r=>r.level)))if(level.startsWith('L_room_')&&!rooms[level])throw Error(level)
console.log('floor plans',Object.keys(rooms).length,'translated labels',Object.keys(phrases).length)

fs.writeFileSync(path.join(out,'atlas.json'),JSON.stringify({campus,city,views,rooms,phrases},null,1)+'\n')
console.log('atlas',campus.length,city.length,city.reduce((s,item)=>s+item.shots.length,0),photos.size)
if(!process.argv.includes('--data-only')){
 const jobs=Array.from(photos)
 const run=promisify(execFile)
 async function batch(){
   while(jobs.length){
     const [id,src]=jobs.pop()
     const name=path.join(out,id+'.png')
     const input=path.join(root,src)
     if(fs.existsSync(name)&&fs.statSync(name).mtimeMs>fs.statSync(input).mtimeMs)continue
     await run('ffmpeg',['-nostdin','-v','error','-y','-threads','1','-i',input,'-frames:v','1','-compression_level','4','-threads','1',name],{windowsHide:true})
   }
 }
 await Promise.all(Array.from({length:4},batch))
}

// Generate menu labels and filters, not any additional geometry or animation.
const readPeople=name=>fs.readFileSync(path.join(root,'People',name),'utf8')
const source=readPeople('poses.js')
const bank=JSON.parse(source.split('const bank=')[1].split(';')[0])
const top=['03831',...Object.keys(JSON.parse(source.split('const official=')[1].split(';')[0])).sort((a,b)=>Number(a==='40071')-Number(b==='40071'))]
const motion=JSON.parse(readPeople('motion.json'))
const wardrobe=JSON.parse(readPeople('manifest.js').split('window.campusWardrobe=')[1].split(';')[0])
const clothing=literal('wearNames'), mood=literal('emotionNames'), tags=literal('categories')
const favorites=['眼旁比耶 · Wink',...JSON.parse(js.split('function setupMood(p)')[1].split('const titles = ')[1].split(';')[0].replace(/,\s*\]/,']'))]
if(top.length!==favorites.length || top.some(key=>!bank[key])) throw Error('Featured gesture labels')
const attire={}, expressions={}
for(const [id,model] of Object.entries(motion.cast)){
 attire[id]={}
 for(const [key,desc] of wardrobe[id]){
   if(!model.fits[key])continue
   const group=desc.includes('live')?'舞台服':+key>=3000?'练习及其他':+key<2000?'校服与运动服':'日常服装'
   const name=clothing[key]??('LIVE '+(desc.match(/live([0-9]+)/)?.[1]??key)+({3014:' · 外套',3022:' · A',3023:' · B',3024:' · 完整'}[key]??''))
   attire[id][key]={name,group}
 }
 for(const key of [...model.faces.controls,...model.faces.raw,...model.faces.mouths]){
    const code=key.replace(/^[@:]/,''),bits=code.split(/[-_]/),side=bits.at(-1)
    if(side==='l'||side==='r') bits.pop()
    const text=bits.map(x=>x==='blink'?'闭眼':mood[x]??x).join('').replace('眨眼',side==='l'?'左眼眨眼':side==='r'?'右眼眨眼':'眨眼')
    expressions[key]=text+' · '+code
 }
}
const actions=motion.gestures.slice().sort().map(id=>{
 const [category,file]=bank[id],order=top.indexOf(id),label=favorites[order]??tags[category]
 if(!label)throw Error(id)
 return {id,group:tags[category],name:label+' · '+id,term:file,order}
})
const data={attire,expressions,actions,categories:Object.values(tags)}
fs.writeFileSync(path.join(out,'looks.json'),JSON.stringify(data)+'\n')
console.log('closet',Object.keys(attire).length,'gesture filters',Object.values(tags).length,'motions',actions.length)
