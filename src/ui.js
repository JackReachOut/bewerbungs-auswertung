const $=id=>document.getElementById(id),KEY='bewerbungen-v1',STAT=['Offen','Gespräch','Angebot','Absage','Ignorieren'];
let data={},year,q='',filter='';
try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch(e){$('msg').textContent='Speichern im Browser nicht möglich. Bitte CSV herunterladen.'}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const isMbox=f=>/\.mbox$|^mbox$/i.test(f.name);
async function walk(e){if(!e)return[];if(e.isFile)return new Promise((ok,no)=>e.file(f=>ok([f]),no));
 const r=e.createReader(),out=[];for(;;){const part=await new Promise((ok,no)=>r.readEntries(ok,no));if(!part.length)return out;for(const x of part)out.push(...await walk(x))}}
async function load(files){try{
 const list=files.filter(isMbox);
 if(!list.length){$('msg').textContent=files.some(f=>/\.(zip|tgz)$/i.test(f.name))?'Bitte zuerst die ZIP-Datei entpacken.':'Keine .mbox-Datei gefunden.';return}
 const all=new Map();let total=0;
 for(const f of list){const r=await readMbox(f,p=>$('msg').textContent='Lese '+f.name+' … '+p+' %');total+=r.total;r.mails.forEach(m=>all.set(+m.date+m.name+m.subject,m))}
 const apps=analyze([...all.values()]);
 if(!apps.length){$('msg').textContent='Keine Bewerbungen gefunden. Ist es eine .mbox-Datei?';return}
 const by={};apps.forEach(a=>(by[a.date.slice(0,4)]??=[]).push(a));
 for(const y in by){const old=Object.fromEntries((data[y]||[]).filter(a=>a.edited).map(a=>[a.id,a]));data[y]=by[y].map(a=>({...a,...old[a.id]}));year=y}
 $('msg').textContent=total+' E-Mails gelesen, '+apps.length+' Bewerbungen erkannt.';save();render()
}catch(e){$('msg').textContent='Fehler beim Lesen: '+e.message}}
const live=y=>data[y].filter(a=>a.status!='Ignorieren');
function stats(y){const a=live(y),n=a.length,c=s=>a.filter(x=>x.status==s).length,d=a.map(x=>x.days).filter(x=>x!=null).sort((p,q)=>p-q);
 return{n,Absagen:c('Absage'),Offen:c('Offen'),talk:a.filter(x=>x.interview||x.status=='Gespräch'||x.status=='Angebot').length,Angebote:c('Angebot'),med:d.length?d[d.length>>1]:'–'}}
const pct=(x,n)=>n?Math.round(x/n*100)+' %':'–';
function render(){const ys=Object.keys(data).sort();if(!ys.length)return;year=data[year]?year:ys.at(-1);
 $('years').innerHTML=ys.map(y=>`<button data-y="${y}" class="${y==year?'on':''}">${y}</button> `).join('')+'<button id="csv">CSV herunterladen</button> <button id="del">Jahr löschen</button>';
 const s=stats(year),card=(v,l)=>`<div class="c"><b>${v}</b>${l}</div>`,m=Array(12).fill(0);live(year).forEach(a=>m[+a.date.slice(5,7)-1]++);const max=Math.max(...m,1);
 $('out').innerHTML=`<h2>Überblick ${year}</h2><div class="k">${card(s.n,'Bewerbungen')}${card(s.Absagen,'Absagen ('+pct(s.Absagen,s.n)+')')}${card(s.talk,'mit Gespräch ('+pct(s.talk,s.n)+')')}${card(s.Offen,'ohne Ergebnis')}${card(s.Angebote,'Angebote')}${card(s.med,'Tage bis zur Absage (Median)')}</div>
 <h2>Neue Bewerbungen je Monat</h2>${m.map((v,i)=>`<div class="bar"><span>${'Jan Feb Mär Apr Mai Jun Jul Aug Sep Okt Nov Dez'.split(' ')[i]}</span><span><i style="width:${v/max*100}%"></i></span><span>${v}</span></div>`).join('')}
 ${ys.length>1?'<h2>Jahresvergleich</h2><div class="t"><table><tr><th>Jahr<th>Bewerbungen<th>Absagequote<th>Gesprächsquote</tr>'+ys.map(y=>{const t=stats(y);return`<tr><td>${y}<td>${t.n}<td>${pct(t.Absagen,t.n)}<td>${pct(t.talk,t.n)}`}).join('')+'</table></div>':''}
 <h2>Alle Bewerbungen</h2><p><input id="q" placeholder="Suchen" value="${esc(q)}"> <select id="f"><option value="">Alle Status</option>${STAT.map(x=>`<option ${x==filter?'selected':''}>${x}</option>`).join('')}</select></p><div class="t"><table><thead><tr><th>Datum<th>Firma<th>Stelle<th>Status</tr></thead><tbody id="rows"></tbody></table></div>`;rows()}
function rows(){$('rows').innerHTML=data[year].map((a,i)=>[a,i]).filter(([a])=>(!filter||a.status==filter)&&(a.company+a.position).toLowerCase().includes(q.toLowerCase())).map(([a,i])=>`<tr><td>${a.date.split('-').reverse().join('.')}<td><input data-i="${i}" data-k="company" value="${esc(a.company)}"><td><input data-i="${i}" data-k="position" value="${esc(a.position)}"><td><select data-i="${i}" data-k="status">${STAT.map(x=>`<option ${x==a.status?'selected':''}>${x}</option>`).join('')}</select>`).join('')}
let armed;
document.addEventListener('click',e=>{const t=e.target;if(t.dataset.y){year=t.dataset.y;render()}
 if(t.id=='del'){if(armed){delete data[year];armed=0;save();$('years').innerHTML=$('out').innerHTML='';render()}else{armed=1;t.textContent='Wirklich löschen?'}}
 if(t.id=='csv'){const c=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"',k=['date','company','position','status','interview','days'];
  const s='\ufeffDatum;Firma;Stelle;Status;Gespräch;Tage bis Absage\n'+data[year].map(a=>k.map(x=>c(a[x])).join(';')).join('\n');
  offer('bewerbungen-'+year+'.csv',s)}});
document.addEventListener('change',e=>{const t=e.target;if((t.id=='file'||t.id=='dir')&&t.files.length){load([...t.files]);t.value=''}if(t.id=='f'){filter=t.value;rows()}
 if(t.dataset.k){const a=data[year][t.dataset.i];a[t.dataset.k]=t.value;a.edited=true;save();if(t.dataset.k=='status')render()}});
document.addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;rows()}});
document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',async e=>{e.preventDefault();const d=e.dataTransfer,plain=[...d.files],entries=[...d.items].map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()).filter(Boolean);
 try{load(entries.length?(await Promise.all(entries.map(walk))).flat():plain)}catch(x){$('msg').textContent='Ordner konnte nicht gelesen werden. Bitte über „Ordner“ auswählen.'}});
render();
async function offer(filename,data){const d=window.claude&&await window.claude.use('downloads');
 if(d){try{await d.save({filename,data})}catch(e){$('msg').textContent='Download abgebrochen.'}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv'}));a.download=filename;a.click()}
