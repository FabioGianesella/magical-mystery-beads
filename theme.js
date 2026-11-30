(function(){var K='tema',r=document.documentElement,t=null;
try{t=localStorage.getItem(K)}catch(e){}
if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
r.setAttribute('data-theme',t);
window.addEventListener('DOMContentLoaded',function(){var n=document.querySelector('header nav');if(!n)return;
var b=document.createElement('button');b.id='btnTema';b.type='button';
function ui(){var d=r.getAttribute('data-theme')==='dark';b.textContent=d?'☀️':'🌙';b.title=d?'Tema claro':'Tema escuro';b.setAttribute('aria-label',b.title)}
b.onclick=function(){var d=r.getAttribute('data-theme')==='dark'?'light':'dark';r.setAttribute('data-theme',d);try{localStorage.setItem(K,d)}catch(e){}ui()};
ui();n.appendChild(b)})})();
