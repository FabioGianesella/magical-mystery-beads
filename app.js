const L=window.LOJA;
const zap=t=>`https://wa.me/${L.whatsapp}?text=${encodeURIComponent(t)}`;
document.getElementById('zapEnc').href=zap('Oi! Quero fazer uma encomenda personalizada na Magical Mystery Beads.');
function csv(t){const r=[];let row=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i];
 if(q){if(ch=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=ch}
 else if(ch=='"')q=true;else if(ch==','){row.push(c);c=''}
 else if(ch=='\n'||ch=='\r'){if(ch=='\r'&&t[i+1]=='\n')i++;row.push(c);r.push(row);row=[];c=''}else c+=ch}
 if(c||row.length){row.push(c);r.push(row)}return r.filter(x=>x.join('').trim())}
function foto(u){u=(u||'').trim();if(!u)return'';const m=u.match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);
 return m?`https://drive.google.com/thumbnail?id=${m[1]||m[2]}&sz=w600`:u}
const sim=v=>/^s/i.test((v||'').trim());
const H={apikey:L.supabaseKey,Authorization:'Bearer '+L.supabaseKey};
fetch(L.supabaseUrl+'/rest/v1/pecas?select=*&order=destaque.desc,criado_em.desc',{headers:H}).then(r=>r.json()).then(js=>{
 const rows=js.map(p=>({nome:p.nome,desc:p.descricao,preco:p.preco==null?'':String(p.preco),tema:p.tema||'Outros',foto:p.foto_url||'',disp:p.disponivel,dest:p.destaque}));
 const temas=['Todos',...new Set(rows.map(p=>p.tema))];let at='Todos';
 const f=document.getElementById('filtros'),g=document.getElementById('grade');
 const esc=s=>String(s||'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
 function draw(){f.innerHTML=temas.map(t=>`<button class="${t==at?'on':''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const l=rows.filter(p=>at=='Todos'||p.tema==at);
  g.innerHTML=l.length?l.map(p=>{const pr=p.preco?('R$ '+Number(p.preco).toFixed(2).replace('.',',')):'';
   return `<article class="card ${p.disp?'':'esg'}"><div class="ph">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">`:'📿'}</div>
   <div class="b"><span class="tag">${esc(p.tema)}</span><h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p><div class="preco">${esc(pr)}</div>
   ${p.disp?`<a class="btn" target="_blank" rel="noopener" href="${zap('Oi! Quero a peça: '+p.nome)}">Quero essa!</a>`:'<span class="btn off">Esgotado</span>'}</div></article>`}).join(''):'<p>Nenhuma peça aqui ainda.</p>'}
 f.onclick=e=>{if(e.target.dataset.t){at=e.target.dataset.t;draw()}};draw()}).catch(()=>{document.getElementById('grade').innerHTML='<p>Não consegui carregar o catálogo agora.</p>'});
