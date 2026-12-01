const L=window.LOJA;const H={apikey:L.supabaseKey,Authorization:'Bearer '+L.supabaseKey};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const get=(t,q)=>fetch(`${L.supabaseUrl}/rest/v1/${t}?${q}`,{headers:H}).then(r=>r.json());
const money=v=>'R$ '+Number(v).toFixed(2).replace('.',',');
let C={};
const zap=t=>`https://wa.me/${L.whatsapp}?text=${encodeURIComponent(t)}`;
const $=i=>document.getElementById(i);
function aplicaConfig(){
 const set=(id,k)=>{if(C[k]!=null&&C[k]!==''&&$(id))$(id).textContent=C[k]};
 set('heroT','hero_titulo');set('heroP','hero_texto');set('pecasT','pecas_titulo');set('sobreT','sobre_titulo');set('sobreP','sobre_texto');
 set('encT','enc_titulo');set('payT','pay_titulo');set('payP','pay_texto');set('encP','enc_texto');set('zapEnc','enc_botao');set('rodape','rodape');
 if(C.sobre_mostrar==='0')$('sobre').hidden=true;
 if(C.enc_mostrar==='0')$('encomenda').hidden=true;
 if(C.frete_mostrar==='0'){$('frete').hidden=true}
 if(C.pay_mostrar==='0')$('pagamento').hidden=true;
 if(C.pix_chave){$('pixKey').textContent=C.pix_chave;$('pixFav').textContent=C.pix_favorecido?('Favorecida: '+C.pix_favorecido):'';$('pixBox').hidden=false;$('pixCopy').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(C.pix_chave).then(()=>{$('pixCopy').textContent='Copiado!'})}}
 if(C.instagram){const u=C.instagram.startsWith('http')?C.instagram:'https://instagram.com/'+C.instagram.replace('@','');$('insta').innerHTML=` · <a href="${esc(u)}" target="_blank" rel="noopener" style="color:inherit">Instagram</a>`}
 $('zapEnc').href=zap('Oi! Quero fazer uma encomenda personalizada na Magical Mystery Beads.');}
$('zapEnc').href=zap('Oi! Quero fazer uma encomenda personalizada.');
function msgPeca(p){const l=[(C.mensagem_pedido||'Oi! Quero a peça:').trim(),'','*'+p.nome+'*'];
 if(p.desc)l.push(p.desc);l.push('Tema: '+p.tema);
 if(p.preco!=null)l.push('Preço: '+money(p.preco)+(p.promo&&p.orig?' (promoção, de '+money(p.orig)+')':''));
 if(p.foto)l.push('','Foto: '+p.foto);
 l.push('','Pode confirmar se está disponível?');return l.join('\n')}
Promise.all([get('config','select=*').catch(()=>[]),get('pecas','select=*&order=destaque.desc,criado_em.desc')]).then(([cf,js])=>{
 if(Array.isArray(cf))cf.forEach(r=>C[r.chave]=r.valor);aplicaConfig();aplicaDeco();if(C.skin&&!new URLSearchParams(location.search).get('skin'))document.documentElement.setAttribute('data-skin',C.skin);
 const rows=js.map(p=>({nome:p.nome,desc:p.descricao,preco:p.preco,orig:p.preco_original,promo:p.promocao,tema:p.tema||'Outros',foto:p.foto_url||'',
  est:p.estoque,disp:p.disponivel&&(p.estoque==null||p.estoque>0),dest:p.destaque}));
 const temas=['Todos',...new Set(rows.map(p=>p.tema))];let at='Todos';
 const f=$('filtros'),g=$('grade');
 function draw(){f.innerHTML=temas.map(t=>`<button class="${t==at?'on':''}" data-t="${esc(t)}">${esc(t)}</button>`).join('');
  const l=rows.filter(p=>at=='Todos'||p.tema==at);
  window.__l=l;g.innerHTML=l.length?l.map((p,i)=>{
   const pr=p.preco==null?'':(p.promo&&p.orig?`<s class="de">${money(p.orig)}</s> `:'')+money(p.preco);
   const est=p.disp&&p.est!=null&&p.est<=3?`<small class="est">Restam ${p.est}</small>`:'';
   return `<article class="card ${p.disp?'':'esg'}"><div class="ph">${p.foto?`<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy" onerror="this.replaceWith('📿')">`:'<span class="emo-ph" aria-hidden="true">📿</span>'}${p.promo&&p.disp?'<span class="flag">Promoção</span>':''}</div>
   <div class="b"><h3 title="${esc(p.desc)}">${esc(p.nome)}</h3><div class="preco">${pr}</div>${est}
   ${p.disp?`<button type="button" class="btn" data-q="${i}">Quero essa</button>`:'<span class="btn off">Esgotado</span>'}</div></article>`}).join(''):'<p>Nenhuma peça aqui ainda.</p>'}
 f.onclick=e=>{if(e.target.dataset.t){at=e.target.dataset.t;draw()}};g.onclick=e=>{const q=e.target.closest('[data-q]');if(q)abrirPedido(window.__l[+q.dataset.q])};draw()}).catch(()=>{$('grade').innerHTML='<p>Não consegui carregar as peças agora.</p>'});

// ---- Frete por CEP (estimativa por região; valores editáveis no painel)
const FD={frete_mostrar:'1',frete_local:'15',frete_ne:'18',frete_n:'28',frete_co:'26',frete_se:'24',frete_s:'28',frete_aviso:'Valor estimado (PAC). O valor final é confirmado com você no WhatsApp.'};
const REG={N:['AC','AP','AM','PA','RO','RR','TO'],NE:['AL','BA','CE','MA','PB','PE','PI','RN','SE'],CO:['DF','GO','MT','MS'],SE:['ES','MG','RJ','SP'],S:['PR','RS','SC']};
const REGN={N:'Norte',NE:'Nordeste',CO:'Centro-Oeste',SE:'Sudeste',S:'Sul'};
const ORIGEM='SE';
const cfg=k=>(C[k]!=null&&C[k]!==''?C[k]:FD[k]);
$('cep').oninput=e=>{let v=e.target.value.replace(/\D/g,'').slice(0,8);e.target.value=v.length>5?v.slice(0,5)+'-'+v.slice(5):v};
$('fFrete').onsubmit=async e=>{e.preventDefault();const r=$('freteRes');const cep=$('cep').value.replace(/\D/g,'');r.hidden=false;
 if(cep.length!==8){r.innerHTML='Digite um CEP com 8 números.';return}
 r.textContent='Consultando…';
 try{const d=await fetch('https://viacep.com.br/ws/'+cep+'/json/').then(x=>x.json());if(d.erro)throw 0;
  const reg=Object.keys(REG).find(k=>REG[k].includes(d.uf));
  const val=d.uf===ORIGEM?cfg('frete_local'):cfg('frete_'+reg.toLowerCase());
  const v=Number(String(val).replace(',','.'));const local=[d.localidade,d.uf].filter(Boolean).join(' / ');
  const msg=`Oi! Quero calcular o frete para o CEP ${$('cep').value} (${local}).`;
  r.innerHTML=`<b>${esc(local)}</b><br>Frete estimado: <span class="preco">${isNaN(v)?'consulte':money(v)}</span><br><small>${esc(cfg('frete_aviso'))}</small><br>
  <a class="btn" target="_blank" rel="noopener" href="${zap(msg)}">Confirmar no WhatsApp</a>
  <a class="lnk" target="_blank" rel="noopener" href="https://www2.correios.com.br/sistemas/precosprazos/">Ver no site dos Correios ↗</a>`
 }catch(_){r.innerHTML='Não encontrei esse CEP. Confira os números e tente de novo.'}};

// ---- Pedido: janela com opções de entrega
const FD2={frete_aracaju:'10'};const num=v=>{const n=Number(String(v).replace(',','.'));return isNaN(n)?null:n};
let PD=null,ENT='escola',COR=null;
function msgPedido(){const p=PD,L=[(C.mensagem_pedido||'Oi! Quero a peça:').trim(),'','*'+p.nome+'*'];
 if(p.desc)L.push(p.desc);L.push('Tema: '+p.tema);if(p.preco!=null)L.push('Preço: '+money(p.preco)+(p.promo&&p.orig?' (promoção, de '+money(p.orig)+')':''));
 if(p.foto)L.push('','Foto: '+p.foto);
 let fr=0,txt;
 if(ENT==='escola'){txt='Entrega na escola da Lu (grátis)'}
 else if(ENT==='aracaju'){fr=num(cfg2('frete_aracaju'))||0;txt='Entrega na Grande Aracaju ('+money(fr)+')'}
 else{fr=COR?COR.v:0;txt=COR?(COR.serv?'Correios '+COR.serv+' para o CEP '+COR.cep+' ('+COR.local+'), frete '+money(fr)+(COR.prazo?', prazo '+COR.prazo+' dias úteis':''):'Correios para o CEP '+COR.cep+' ('+COR.local+'), frete estimado '+money(fr)):'Correios (CEP a informar)'}
 L.push('','*Entrega:* '+txt);if(p.preco!=null)L.push('*Total estimado:* '+money(Number(p.preco)+fr));
 L.push('','Pode confirmar se está disponível?');return L.join('\n')}
const cfg2=k=>(C[k]!=null&&C[k]!==''?C[k]:FD2[k]);
function pedidoUI(){const ar=num(cfg2('frete_aracaju'))||0;
 $('oAr').textContent=money(ar);
 $('oCorBox').hidden=ENT!=='correios';
 const ok=ENT!=='correios'||COR;$('oSend').classList.toggle('off',!ok);
 $('oSend').href=ok?zap(msgPedido()):'#';
 const p=PD;let fr=ENT==='aracaju'?ar:(ENT==='correios'&&COR?COR.v:0);
 $('oTotal').textContent=p.preco!=null?('Total estimado: '+money(Number(p.preco)+fr)):''}
function abrirPedido(p){$('optAr').hidden=C.entrega_aracaju_mostrar!=='1';PD=p;ENT='escola';COR=null;$('oNome').textContent=p.nome;if($('oDesc'))$('oDesc').textContent=p.desc||'';$('oCep').value='';$('oCorRes').textContent='';
 document.querySelector('input[name=ent][value=escola]').checked=true;pedidoUI();$('pedido').hidden=false;document.body.style.overflow='hidden';$('oSend').focus()}
function fechar(){$('pedido').hidden=true;document.body.style.overflow=''}
$('pedido').onclick=e=>{if(e.target.id==='pedido'||e.target.id==='oFechar')fechar()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pedido').hidden)fechar()});
document.querySelectorAll('input[name=ent]').forEach(r=>r.onchange=()=>{ENT=r.value;pedidoUI()});
$('oSend').onclick=e=>{if($('oSend').classList.contains('off'))e.preventDefault()};
$('oCep').oninput=e=>{let v=e.target.value.replace(/\D/g,'').slice(0,8);e.target.value=v.length>5?v.slice(0,5)+'-'+v.slice(5):v;COR=null;$('oCorRes').textContent='';pedidoUI()};
$('oCalc').onclick=async()=>{const cep=$('oCep').value.replace(/\D/g,'');const r=$('oCorRes');if(cep.length!==8){r.textContent='Digite um CEP com 8 números.';return}
 r.textContent='Consultando…';
 try{const d=await fetch('https://viacep.com.br/ws/'+cep+'/json/').then(x=>x.json());if(d.erro)throw 0;
  const reg=Object.keys(REG).find(k=>REG[k].includes(d.uf));const v=num(d.uf===ORIGEM?cfg('frete_local'):cfg('frete_'+reg.toLowerCase()));
  const local=[d.localidade,d.uf].filter(Boolean).join('/');
  if(v==null){r.textContent='Não consegui estimar. Confirme pelo WhatsApp.';COR={v:0,cep:$('oCep').value,local};}else{COR={v,cep:$('oCep').value,local};
  r.innerHTML=`${esc(local)}: frete estimado <b>${money(v)}</b><br><small>${esc(cfg('frete_aviso'))}</small>`}
  pedidoUI()}catch(_){COR=null;r.textContent='Não encontrei esse CEP. Confira e tente de novo.';pedidoUI()}};

// ---- Cotação real (SuperFrete via função do Supabase); se falhar, usa a estimativa por região
async function cotar(cep){try{const r=await fetch(L.supabaseUrl+'/functions/v1/frete',{method:'POST',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify({cep})});
 if(!r.ok)return null;const d=await r.json();return Array.isArray(d.opcoes)&&d.opcoes.length?d.opcoes:null}catch(_){return null}}
async function cidade(cep){try{const d=await fetch('https://viacep.com.br/ws/'+cep+'/json/').then(x=>x.json());return d.erro?null:d}catch(_){return null}}
const optTxt=o=>`${esc(o.nome)} · <b>${money(o.preco)}</b>${o.prazo?' · '+o.prazo+' dias úteis':''}`;
$('oCalc').onclick=async()=>{const cep=$('oCep').value.replace(/\D/g,'');const r=$('oCorRes');if(cep.length!==8){r.textContent='Digite um CEP com 8 números.';return}
 r.textContent='Consultando…';COR=null;pedidoUI();
 const [d,ops]=await Promise.all([cidade(cep),cotar(cep)]);
 if(!d){r.textContent='Não encontrei esse CEP. Confira e tente de novo.';return}
 const local=[d.localidade,d.uf].filter(Boolean).join('/');
 if(ops){COR={v:ops[0].preco,cep:$('oCep').value,local,serv:ops[0].nome,prazo:ops[0].prazo};
  r.innerHTML=esc(local)+'<br>'+ops.map((o,i)=>`<label class="opt" style="margin:4px 0;padding:8px"><input type="radio" name="svc" value="${i}" ${i?'':'checked'}><span>${optTxt(o)}</span></label>`).join('');
  r.querySelectorAll('input[name=svc]').forEach(x=>x.onchange=()=>{const o=ops[+x.value];COR={v:o.preco,cep:$('oCep').value,local,serv:o.nome,prazo:o.prazo};pedidoUI()});
  pedidoUI();return}
 const reg=Object.keys(REG).find(k=>REG[k].includes(d.uf));const v=num(d.uf===ORIGEM?cfg('frete_local'):cfg('frete_'+reg.toLowerCase()));
 COR={v:v||0,cep:$('oCep').value,local};r.innerHTML=`${esc(local)}: frete estimado <b>${v==null?'a confirmar':money(v)}</b><br><small>${esc(cfg('frete_aviso'))}</small>`;pedidoUI()};
$('fFrete').onsubmit=async e=>{e.preventDefault();const r=$('freteRes');const cep=$('cep').value.replace(/\D/g,'');r.hidden=false;
 if(cep.length!==8){r.innerHTML='Digite um CEP com 8 números.';return}
 r.textContent='Consultando…';const [d,ops]=await Promise.all([cidade(cep),cotar(cep)]);
 if(!d){r.innerHTML='Não encontrei esse CEP. Confira os números e tente de novo.';return}
 const local=[d.localidade,d.uf].filter(Boolean).join(' / ');
 const msg=`Oi! Quero calcular o frete para o CEP ${$('cep').value} (${local}).`;
 let corpo;
 if(ops)corpo=ops.map(o=>`<div>${optTxt(o)}</div>`).join('')+'<small>Prazo e valor dos Correios. Confirmamos no WhatsApp.</small>';
 else{const reg=Object.keys(REG).find(k=>REG[k].includes(d.uf));const v=num(d.uf===ORIGEM?cfg('frete_local'):cfg('frete_'+reg.toLowerCase()));
  corpo=`Frete estimado: <span class="preco">${v==null?'consulte':money(v)}</span><br><small>${esc(cfg('frete_aviso'))}</small>`}
 r.innerHTML=`<b>${esc(local)}</b><br>${corpo}<br><a class="btn" target="_blank" rel="noopener" href="${zap(msg)}">Confirmar no WhatsApp</a> <a class="lnk" target="_blank" rel="noopener" href="https://www2.correios.com.br/sistemas/precosprazos/">Ver no site dos Correios ↗</a>`};

// ---- Decoração temática
const DECO={natal:{f:'🎄 Feliz Natal! Presenteie com peças feitas à mão 🎁',e:['❄️','🎄','⭐','🎁']},
 pascoa:{f:'🐰 Feliz Páscoa! Peças fofas para presentear 🥚',e:['🥚','🐰','🌷','🐣']},
 carnaval:{f:'🎭 É Carnaval! Cores e alegria em cada peça 🎉',e:['🎊','🎉','🎭','⭐']},
 junina:{f:'🌽 Arraiá da Magical! Peças para a festa junina 🔥',e:['🌽','🎈','⭐','🔥']},
 halloween:{f:'🎃 Halloween! Peças assustadoramente fofas 🦇',e:['🎃','🦇','👻','🕸️']},
 namorados:{f:'💖 Dia dos Namorados! Presenteie com carinho 💘',e:['💖','💘','💕','🌹']}};
function aplicaDeco(){const k=C.deco;if(!k||!DECO[k])return;const d=DECO[k];document.documentElement.setAttribute('data-deco',k);
 const bar=document.createElement('div');bar.id='decoBar';bar.textContent=(C.deco_faixa&&C.deco_faixa.trim())||d.f;document.body.insertBefore(bar,document.body.firstChild);
 const fx=document.createElement('div');fx.id='decoFx';fx.setAttribute('aria-hidden','true');
 const N=innerWidth<600?12:20;for(let i=0;i<N;i++){const s=document.createElement('span');s.textContent=d.e[i%d.e.length];if(i%8==3){s.textContent='🌟';s.dataset.r='1';s.style.fontSize='46px'}s.style.left=(i*(95/N)+Math.random()*3)+'%';if(!s.dataset.r)s.style.fontSize=(32+Math.random()*10)+'px';s.style.animationDuration=(11+Math.random()*8)+'s';s.style.animationDelay=(-Math.random()*14)+'s';fx.appendChild(s)}
 document.body.appendChild(fx);
 let pts=0,rec=0;try{rec=+localStorage.getItem('decoRec')||0}catch(e){}
 const pb=document.createElement('div');pb.id='decoPts';pb.setAttribute('aria-live','off');document.body.appendChild(pb);
 const show=()=>{pb.innerHTML='🎯 '+pts+'<small>recorde '+rec+'</small>'};show();
 const hint=document.createElement('div');hint.id='decoHint';hint.textContent='🎮 Toque nos itens que caem e ganhe pontos! 🌟 vale 5';document.body.appendChild(hint);setTimeout(()=>{hint.style.opacity=0;setTimeout(()=>hint.remove(),700)},6000);
 fx.addEventListener('pointerdown',e=>{const s=e.target.closest('span');if(!s||s.classList.contains('pop'))return;
  pts+=s.dataset.r?5:1;if(pts>rec){rec=pts;try{localStorage.setItem('decoRec',rec)}catch(x){}}show();
  s.classList.add('pop');setTimeout(()=>{s.classList.remove('pop');s.style.left=(Math.random()*94)+'%'},1200)})}

// Visual do site (skin): config 'skin' ou ?skin= na URL (modo teste com seletor)
(function(){const N={arcade:'Pixel Arcade',suave:'Pastel Suave',poster:'Pôster Rock',oceano:'Oceano',floresta:'Floresta',mono:'Mono',sunset:'Pôr do Sol',pop:'Pop Colorido',glass:'Vidro',vinil:'Vinil'};
 const q=new URLSearchParams(location.search).get('skin');
 if(q&&N[q]){const b=document.createElement('div');b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:60;background:#fff;color:#111;border:2px solid #111;border-radius:12px;padding:6px 8px;font:600 13px system-ui;box-shadow:0 2px 8px #0005';
  b.innerHTML='🎨 Visual: <select style="font:inherit">'+Object.keys(N).map(k=>`<option value="${k}"${k==q?' selected':''}>${N[k]}</option>`).join('')+'</select>';
  b.querySelector('select').onchange=e=>{document.documentElement.setAttribute('data-skin',e.target.value);history.replaceState(null,'','?skin='+e.target.value)};document.body.appendChild(b)}})();

// ---- Seções dobráveis: abrir ao navegar pelo menu / link com #
(function(){const abre=id=>{const s=id&&document.getElementById(id);const d=s&&s.querySelector(':scope > details.dobra');if(d){d.open=true;setTimeout(()=>s.scrollIntoView({behavior:'smooth',block:'start'}),50)}};
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a)abre(a.getAttribute('href').slice(1))});
 addEventListener('hashchange',()=>abre(location.hash.slice(1)));
 addEventListener('load',()=>{if(location.hash)abre(location.hash.slice(1))})})();
