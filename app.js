const L=window.LOJA;const H={apikey:L.supabaseKey,Authorization:'Bearer '+L.supabaseKey};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const get=(t,q)=>fetch(`${L.supabaseUrl}/rest/v1/${t}?${q}`,{headers:H}).then(r=>r.json());
const money=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
let C={};
const zap=t=>`https://wa.me/${C.whatsapp||L.whatsapp}?text=${encodeURIComponent(t)}`;
const $=i=>document.getElementById(i);
function aplicaConfig(){
 const set=(id,k)=>{if(C[k]!=null&&C[k]!==''&&$(id))$(id).textContent=C[k]};
 set('heroT','hero_titulo');set('heroP','hero_texto');set('pecasT','pecas_titulo');set('sobreT','sobre_titulo');set('sobreP','sobre_texto');
 set('encT','enc_titulo');set('encP','enc_texto');set('zapEnc','enc_botao');set('rodape','rodape');
 if(C.sobre_mostrar==='0')$('sobre').hidden=true;
 if(C.enc_mostrar==='0')$('encomenda').hidden=true;
 if(C.instagram){const u=C.instagram.startsWith('http')?C.instagram:'https://instagram.com/'+C.instagram.replace('@','');$('insta').innerHTML=` · <a href="${esc(u)}" target="_blank" rel="noopener" style="color:inherit">Instagram</a>`}
 $('zapEnc').href=zap('Oi! Quero fazer uma encomenda personalizada na Magical Mystery Beads.');}
$('zapEnc').href=zap('Oi! Quero fazer uma encomenda personalizada.');
function msgPeca(p){const l=[(C.mensagem_pedido||'Oi! Quero a peça:').trim(),'','*'+p.nome+'*'];
 if(p.desc)l.push(p.desc);l.push('Tema: '+p.tema);
 if(p.preco!=null)l.push('Preço: '+money(p.preco)+(p.promo&&p.orig?' (promoção, de '+money(p.orig)+')':''));
 if(p.foto)l.push('','Foto: '+p.foto);
 l.push('','Pode confirmar se está disponível?');return l.join('\n')}
Promise.all([get('config','select=*').catch(()=>[]),get('pecas','select=*&order=destaque.desc,criado_em.desc')]).then(([cf,js])=>{
 if(Array.isArray(cf))cf.forEach(r=>C[r.chave]=r.valor);aplicaConfig();
 const rows=js.map(p=>({nome:p.nome,desc:p.descricao,preco:p.preco,orig:p.preco_original,promo:p.promocao,tema:p.tema||'Outros',foto:p.foto_url||'',
  est:p.estoque,disp:p.disponivel&&(p.estoque==null||p.estoque>0),dest:p.destaque}));
 const temas=['Todos',...new Set(rows.map(p=>p.tema))];let at='Todos';
 const f=$('filtros'),g=$('grade');
 function draw(){f.innerHTML=temas.map(t=>`<button class="${t==at?'on':''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const l=rows.filter(p=>at=='Todos'||p.tema==at);
  g.innerHTML=l.length?l.map(p=>{
   const pr=p.preco==null?'':(p.promo&&p.orig?`<s class="de">${money(p.orig)}</s> `:'')+money(p.preco);
   const est=p.disp&&p.est!=null&&p.est<=3?`<small class="est">Restam ${p.est}</small>`:'';
   return `<article class="card ${p.disp?'':'esg'}"><div class="ph">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">`:'📿'}${p.promo&&p.disp?'<span class="flag">PROMOÇÃO</span>':''}</div>
   <div class="b"><span class="tag">${esc(p.tema)}</span><h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p><div class="preco">${pr}</div>${est}
   ${p.disp?`<a class="btn" target="_blank" rel="noopener" href="${zap(msgPeca(p))}">Quero essa!</a>`:'<span class="btn off">Esgotado</span>'}</div></article>`}).join(''):'<p>Nenhuma peça aqui ainda.</p>'}
 f.onclick=e=>{if(e.target.dataset.t){at=e.target.dataset.t;draw()}};draw()}).catch(()=>{$('grade').innerHTML='<p>Não consegui carregar as peças agora.</p>'});
