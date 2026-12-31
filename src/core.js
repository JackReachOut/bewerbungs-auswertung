const ATS=/myworkday|successfactors|softgarden|greenhouse|ashbyhq|smartrecruiters|personio|lever_co|lever\.co|onlyfy|recruitmail|rippling|hrworks|factorial|beesite|d\.vinci|dvinci|concludis|teamtailor|join\.com|privaterelay|gmail|google/i;
const dec=(b,cs)=>{const u=Uint8Array.from(b,c=>c.charCodeAt(0)&255);try{return new TextDecoder(cs||'utf-8').decode(u)}catch(e){return new TextDecoder().decode(u)}};
const qp=s=>s.replace(/=\r?\n/g,'').replace(/=([0-9A-F]{2})/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));
const words=s=>s.replace(/(\?=)\s+(=\?)/g,'$1$2').replace(/=\?([^?]+)\?([bq])\?(.*?)\?=/gi,(_,cs,e,t)=>dec(e.toLowerCase()=='b'?atob(t):qp(t.replace(/_/g,' ')),cs));
function split(raw){const i=raw.search(/\r?\n\r?\n/),h={};(i<0?raw:raw.slice(0,i)).replace(/\r?\n[ \t]+/g,' ').split(/\r?\n/).forEach(l=>{const m=l.match(/^([\w-]+):\s*(.*)$/);if(m)h[m[1].toLowerCase()]??=m[2]});return[h,i<0?'':raw.slice(i).replace(/^\s+/,'')]}
function text(raw,out){const[h,b]=split(raw),t=h['content-type']||'text/plain';const bd=t.match(/boundary="?([^";]+)/i);
 if(bd){b.split('--'+bd[1]).slice(1).forEach(p=>text(p.replace(/^\r?\n/,''),out));return out}
 if(!/^text\/(plain|html)/i.test(t)||/attachment/i.test(h['content-disposition']||''))return out;
 let s=b.slice(0,200000);const e=(h['content-transfer-encoding']||'').toLowerCase();
 if(e=='base64'){try{s=atob(s.replace(/[^A-Za-z0-9+/]/g,'').replace(/.{0,3}$/,m=>m.length==4?m:''))}catch(x){}}else if(e=='quoted-printable')s=qp(s);
 else s=s;
 out[/html/i.test(t)?'html':'plain']??=dec(s,(t.match(/charset="?([\w-]+)/i)||[])[1]);return out}
const ent={auml:'ä',ouml:'ö',uuml:'ü',Auml:'Ä',Ouml:'Ö',Uuml:'Ü',szlig:'ß',nbsp:' ',amp:'&',quot:'"',rsquo:'’',ndash:'–'};
const clean=s=>s.replace(/<(style|script|head)[\s\S]*?<\/\1>/gi,' ').replace(/<[a-z\/!][^>]*>/gi,' ').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n)).replace(/&(\w+);/g,(m,n)=>ent[n]??' ').replace(/[\u200b\u00ad]/g,'').replace(/\s+/g,' ').trim();
function parseMail(raw){const[h]=split(raw),t=text(raw,{});const from=words(h.from||'');
 let addr=(from.match(/<([^>]+)>/)||[,from])[1].trim();
 const relay=addr.match(/^(.+?)_at_(.+?)_[a-z0-9]{8,}_[a-z0-9]+@/i)||addr.match(/^(.+?)_at_(.+)@/);
 const local=relay?relay[1]:addr.split('@')[0],domain=relay?relay[2].replace(/_/g,'.'):(addr.split('@')[1]||'');
 const plain=clean(t.plain||'');
 const body=(plain.length>80?plain:clean(t.html||'')),subj=words(h.subject||'').replace(/\s+/g,' ');
 const fw=/^(fwd|wg|fw):/i.test(subj)&&(t.plain||clean((t.html||'').replace(/&lt;/g,'\u0001').replace(/&gt;/g,'\u0002'))).replace(/\u0001/g,'<').replace(/\u0002/g,'>').match(/(?:Von|From):\s*\*?"?([^<\n"*]{2,60})"?\*?\s*<(?:mailto:)?([^>\s]+@[^>\s]+)>/);
 const sender=fw?{name:fw[1].trim(),local:fw[2].split('@')[0].split('_at_')[0],domain:(fw[2].includes('_at_')?fw[2].split('_at_')[1].replace(/_[a-z0-9]{8,}.*/i,'').replace(/_/g,'.'):fw[2].split('@')[1])}:{name:from.replace(/<.*/,'').replace(/"/g,'').trim(),local,domain};
 return{date:new Date(h.date),...sender,subject:subj,
  body:body.slice(0,6000),thread:h['x-gm-thrid']||'',sent:/Sent|Gesendet/i.test(words(h['x-gmail-labels']||''))}}
function company(m){const generic=/\b(recruiting|recruitment|karriere|careers?|jobs?|talent|acquisition|hiring|team|human resources|hr|bewerbung|no-?reply|notifications?|system|webmailer|group|gruppe|gmbh|ag|se|co|kg|ohg|e-mail-signatur|ta|p&o)\b|\(via [^)]*\)|via softgarden|[_@|:].*/gi;
 const tidy=s=>s.replace(generic,' ').replace(/[^\p{L}\p{N}&+ .-]/gu,' ').replace(/\s+/g,' ').replace(/^[ .&-]+|[ .&-]+$/g,'');
 const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
 if(!ATS.test(m.domain)){const p=m.domain.split('.');const l=p[p.length-2]||m.name;if(!/^(mail|e-mail)$/.test(l))return cap(l)}
 const sub=(m.subject.match(/(?:bei der|bei|at|to)\s+([A-Z0-9][\w&.-]+(?: [A-Z][\w&.-]+)?)/)||[])[1];
 if(/workday/i.test(m.domain)&&!/no-?reply/i.test(m.local))return cap(m.local.replace(/_?workday|_.*/gi,''));
 const firm=(m.body.match(/([A-ZÄÖÜ][\w&-]+(?: [A-ZÄÖÜ&][\w&-]*){0,3}) (?:GmbH|AG|SE)\b/)||[])[1];
 return cap(tidy(m.name)||tidy(sub||'')||firm||tidy(m.local)||'Unbekannt')}
function position(m){const s=m.subject+' . '+m.body.slice(0,1500);
 const g=s.match(/(?:\bals|Position|Stelle|\bas|application for(?: the)?(?: position| role)?(?: of)?|applying (?:to|for)(?: the)?)\s*[:"„“-]?\s*([A-ZÄÖÜ(][^.!?"“”\n]{3,90}?\((?:[mwfdx]\s?[\/|]\s?){1,3}[mwfdx]\)|[^.!?"“”]{0,3}[A-Z][\w\/&, -]{5,70}?(?= bei | at |["“”!.]))/);
 let p=g?g[1].trim():'';return /^(Ihre|Deine|your|we |wir )/i.test(p)||!/(manag|lead|leit|head|engineer|architect|consult|owner|director|expert|entwickl|develop|partner|analyst|specialist|officer|\(.\W)/i.test(p)?'':p}
const RE={skip:/Seminarbuchung|Akademie.*Buchung|Buchung.*Akademie|Delivery Status Notification/i,
 rel:/bewerb|application|applying|interview|vakanz|recruit|karriere|career|candidate|position|kennenlern/i,
 no:/Absage (?:erteilen|senden|zukommen)|eine Absage (?:nicht|geben)|nicht in die engere|(?:nicht|keine) .{0,50}(?:weiter )?ber(?:ü|ue)cksichtig|leider .{0,60}(?:absagen|keine positive|nicht zu (?:Ihren|deinen) Gunsten|nicht in|nicht weiter)|leider m(?:ü|ue)ssen (?:wir|ich) (?:Ihnen|dir|Sie|dich)|(?:nicht|gegen) .{0,40}(?:deine|Ihre) Bewerbung entschieden|für (?:einen )?andere[nr]? (?:Bewerb|Kandidat|Person)|mit anderen (?:Bewerb|Kandidat)|not (?:to )?(?:move|moving|proceed|progress)|unable to (?:move|offer|proceed)|other (?:candidates|applicants) |not (?:been )?(?:selected|successful)|we regret|unfortunately,? we (?:have|will|are)|position .{0,60}on hold|vacancy on hold|unfortunately.{0,30}(?:decline|won.t)|leider mitteilen|leider muss ich|keine passende Stelle für dich|von dieser Absage/i,
 int:/Einladung.{0,40}(?:Gespräch|Interview|Teams|Konferenz)|Terminbestätigung|Teams-Meeting|Video-?interview|Invitation: Interview|Your interview|Kennenlerngespräch|Termin reserviert|(?:möchten|würden) (?:wir )?(?:Sie|dich) .{0,60}(?:einladen|kennenlernen)|(?:like|love) to invite you|schedule (?:an?|your) (?:interview|call)/i,
 offer:/Vertragsangebot|Arbeitsvertrag (?:im Anhang|zusenden|anbei)|pleased to offer you|offer letter/i};
function analyze(mails){const apps=[],threads={};
 mails.filter(m=>!isNaN(m.date)).sort((a,b)=>a.date-b.date).forEach(m=>{const all=m.subject+' '+m.body;
  if(RE.skip.test(m.subject)||!RE.rel.test(all))return;
  let a=threads[m.thread];
  if(!a){if(m.sent)return;const c=company(m),p=position(m),k=c.toLowerCase().replace(/[^a-z0-9äöü]/g,'').slice(0,8),key=p.toLowerCase().replace(/\W/g,'').slice(0,18);
   const same=apps.filter(x=>x.k==k);a=key?same.find(x=>x.key==key)||same.find(x=>!x.key):same[same.length-1];
   if(!a)apps.push(a={k,key,company:c,position:p,first:m.date,last:m.date,mails:0,interview:false,no:false,offer:false});
   else if(!a.key&&key){a.key=key;a.position=p}}
  threads[m.thread]=a;a.mails++;a.last=m.date;
  if(m.sent)return;
  if(RE.int.test(m.subject+' '+m.body.slice(0,2500)))a.interview=true;
  if(RE.offer.test(all))a.offer=true;
  if(RE.no.test(all)&&!a.no){a.no=true;a.days=Math.round((m.date-a.first)/864e5)}});
 return apps.map(a=>({id:a.k+'|'+a.key,company:a.company,position:a.position,date:a.first.toISOString().slice(0,10),mails:a.mails,interview:a.interview,days:a.no?a.days:null,
  status:a.offer&&!a.no?'Angebot':a.no?'Absage':a.interview?'Gespräch':'Offen'}))}
async function readMbox(file,progress){const mails=[];let cur=[],size=0,rest='',n=0;
 const flush=()=>{if(cur.length){mails.push(parseMail(cur.join('\n')));n++}cur=[];size=0};
 const add=l=>{if(/^From \S+@\S+ /.test(l))flush();else if(size<600000){cur.push(l);size+=l.length}};
 for(let o=0;o<file.size;o+=4e6){const u=new Uint8Array(await file.slice(o,o+4e6).arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
  const L=(rest+s).split(/\r?\n/);rest=L.pop();L.forEach(add);progress&&progress(Math.min(100,Math.round((o+4e6)/file.size*100)))}
 add(rest);flush();return{mails,total:n}}
if(typeof module!='undefined')module.exports={readMbox,analyze};
