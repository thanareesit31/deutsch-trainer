import {readFileSync, writeFileSync, statSync} from 'node:fs';
const base='docs/lesson-preparation/a14-';
const read=name=>readFileSync(base+name,'utf8');
const audio=new Map(JSON.parse(read('vocabulary-audio.json')).items.map(a=>[a.id,a]));
const lessons=JSON.parse(read('lesson-metadata.json')).lessons;
const names=['Haushalt','Geräte und Bedienung','Reaktionen','Im Team','Aussehen','Charakter','Regeln und Sicherheit','Gemeinsame Bereiche','Im Verkehr','Kleidung','Kleidung im Alltag','Wetter','Wetterverben','Feste und Termine','Glückwünsche','Gemeinsam und allein'];
const groups=new Map();
const words=read('vocabulary-inventory.tsv').trim().split(/\r?\n/).slice(1).map(line=>{
 const [id,thai,kind,title,plural,meaning]=line.split('\t');
 if(!groups.has(thai)) groups.set(thai,names[groups.size]);
 const clip=audio.get(id);
 const image='/images/lektion-'+id.slice(1,3)+'-vocabulary/'+id+'-anime.png';
 if(clip?.text!==title || statSync('public'+clip.path).size!==clip.bytes || !statSync('public'+image).size) throw Error(id);
 return {id,group:groups.get(thai),kind,title,plural,meaning,image,audio:clip.path};
});
if(groups.size!==names.length || new Set(words.map(w=>w.id)).size!==144) throw Error('Check vocabulary groups');
const data=lessons.map(({id,titleGerman,titleThai,vocabularyTargets})=>{
 const targets=words.filter(w=>w.id.startsWith(id+'-'));
 if(targets.length!==vocabularyTargets) throw Error(id);
 return {id,number:Number(id.slice(1)),level:'A1.4',title:titleGerman,thai:titleThai,topics:[...new Set(targets.map(w=>w.group))].join(', '),targets};
});
writeFileSync('src/data/a14.json',JSON.stringify({lessons:data,labels:Object.fromEntries([...groups].map(([th,de])=>[de,th]))},null,2)+'\n');
