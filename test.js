const fs=require('fs'),{readMbox,analyze}=require('./src/core.js');
const b=fs.readFileSync(process.argv[2]);
readMbox(new Blob([b])).then(({mails,total})=>{const a=analyze(mails),c={};a.forEach(x=>c[x.status]=(c[x.status]||0)+1);
console.log(total,a.length,c,a.filter(x=>x.interview).length);
if(process.argv[3])a.forEach(x=>console.log(x.status[0]+(x.interview?'i':''),x.company,'|',x.position.slice(0,40)))});
