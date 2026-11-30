if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
let dp=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;const b=document.getElementById('btnInstalar');if(b)b.hidden=false});
document.addEventListener('click',async e=>{if(e.target.id==='btnInstalar'&&dp){dp.prompt();await dp.userChoice;dp=null;e.target.hidden=true}});
addEventListener('appinstalled',()=>{const b=document.getElementById('btnInstalar');if(b)b.hidden=true});
