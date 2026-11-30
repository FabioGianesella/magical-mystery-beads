const L=window.LOJA,sb=supabase.createClient(L.supabaseUrl,L.supabaseKey);
const $=i=>document.getElementById(i),msg=t=>$('msg').textContent=t||'';
let CFG={};let edit=null,fotoAtual=null,pecas=[];
const esc=s=>String(s||'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
$('fl').onsubmit=async e=>{e.preventDefault();const {error}=await sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value});
 if(error)alert('Não deu certo: '+(/invalid login/i.test(error.message)?'e-mail ou senha incorretos.':error.message));else location.reload()};
$('esqueci').onclick=async e=>{e.preventDefault();const em=$('em').value.trim();if(!em)return alert('Digite o seu e-mail no campo acima primeiro.');
 const {error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.href.split('#')[0]});
 alert(error?'Erro: '+error.message:'Pronto! Se este e-mail tem cadastro, chegará um link para criar a nova senha.')};
async function trocar(inp,out){const {error}=await sb.auth.updateUser({password:$(inp).value});$(out).textContent=error?'Erro: '+error.message:'Senha alterada!';if(!error)$(inp).value=''; return !error}
$('fs').onsubmit=async e=>{e.preventDefault();if(await trocar('ns','msgs'))setTimeout(()=>{history.replaceState(null,'',location.pathname);location.reload()},1200)};
$('fs2').onsubmit=async e=>{e.preventDefault();trocar('ns2','msgs2')};
sb.auth.onAuthStateChange(ev=>{if(ev==='PASSWORD_RECOVERY'){$('login').hidden=true;$('painel').hidden=true;$('novasenha').hidden=false;window.__rec=true}});
$('sair').onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.reload()};
$('foto').onchange=()=>{const f=$('foto').files[0];$('prev').style.display=f?'block':'none';if(f)$('prev').src=URL.createObjectURL(f)};
async function carregar(){const {data}=await sb.from('pecas').select('*').order('criado_em',{ascending:false});pecas=data||[];
 $('temas').innerHTML=[...new Set(pecas.map(p=>p.tema))].map(t=>`<option value="${esc(t)}">`).join('');
 $('lista').innerHTML=pecas.map(p=>`<div class="item">${p.foto_url?`<img src="${esc(p.foto_url)}" alt="">`:'<div class="ph2"></div>'}
 <div class="t"><b>${esc(p.nome)}</b><br>Preço: R$ ${p.preco==null?'—':Number(p.preco).toFixed(2).replace('.',',')} · Tema: ${esc(p.tema)} · Estoque: ${p.estoque}${p.estoque<=0||!p.disponivel?' · ESGOTADA':''}${p.promocao?' · 🏷️ PROMOÇÃO':''}${p.destaque?' · ★ Destaque':''}</div>
 <button data-e="${p.id}">Editar</button><button data-d="${p.id}">Excluir</button></div>`).join('')||'<p>Nenhuma peça ainda.</p>'}
function limpar(){edit=null;fotoAtual=null;$('fp').reset();$('estoque').value='';$('prev').style.display='none';$('tit').textContent='Nova peça';$('cancel').hidden=true}
$('cancel').onclick=limpar;
$('lista').onclick=async e=>{const id=e.target.dataset.e||e.target.dataset.d;if(!id)return;const p=pecas.find(x=>x.id==id);
 if(e.target.dataset.d){if(!confirm('Excluir "'+p.nome+'"? Não dá para desfazer.'))return;
  const {error}=await sb.from('pecas').delete().eq('id',id);msg(error?error.message:'Peça excluída.');return carregar()}
 edit=id;fotoAtual=p.foto_url;$('nome').value=p.nome;$('desc').value=p.descricao||'';$('preco').value=p.preco??'';$('tema').value=p.tema||'';
 $('estoque').value=p.estoque;$('orig').value=p.preco_original??'';$('promo').checked=p.promocao;$('disp').checked=p.disponivel;$('dest').checked=p.destaque;if(p.foto_url){$('prev').src=p.foto_url;$('prev').style.display='block'}
 $('tit').textContent='Editando: '+p.nome;$('cancel').hidden=false;scrollTo(0,0)};
$('fp').onsubmit=async e=>{e.preventDefault();$('salvar').disabled=true;msg('Salvando…');
 try{let url=fotoAtual;const f=$('foto').files[0];
  if(f){msg('Preparando a foto…');const rf=await reduzir(f);const path=Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg';
   const {error}=await sb.storage.from('fotos').upload(path,rf,{contentType:'image/jpeg'});if(error)throw error;
   url=sb.storage.from('fotos').getPublicUrl(path).data.publicUrl}
  const row={nome:$('nome').value.trim(),descricao:$('desc').value.trim(),preco:$('preco').value===''?null:Number($('preco').value),
   tema:$('tema').value.trim()||'Outros',estoque:parseInt($('estoque').value||'0',10),promocao:$('promo').checked,preco_original:$('orig').value===''?null:Number($('orig').value),foto_url:url,disponivel:$('disp').checked,destaque:$('dest').checked};
  const {error}=edit?await sb.from('pecas').update(row).eq('id',edit):await sb.from('pecas').insert(row);if(error)throw error;
  msg('Peça salva!');limpar();await carregar()}catch(err){msg('Erro: '+err.message)}$('salvar').disabled=false};
(async()=>{await new Promise(r=>setTimeout(r,400));if(window.__rec)return;const {data:{session}}=await sb.auth.getSession();if(!session)return;
 $('login').hidden=true;$('painel').hidden=false;$('sair').hidden=false;
 const {data:ok}=await sb.rpc('is_admin');
 if(!ok){$('painel').innerHTML='<p>Este e-mail não tem permissão para editar a loja.</p>';return}
 carregar();cfgLoad()})();

async function cfgLoad(){const {data}=await sb.from('config').select('*');(data||[]).forEach(r=>CFG[r.chave]=r.valor);
 document.querySelectorAll('#fc [data-k]').forEach(el=>{const DEF={entrega_aracaju_mostrar:'0',pay_titulo:'Como pagar',pay_texto:'Pagamento por Pix. Depois que você enviar o pedido pelo WhatsApp, a Lu confirma a disponibilidade da peça e envia os dados do Pix. A peça é enviada ou entregue depois da confirmação do pagamento.',pay_mostrar:'1',frete_aracaju:'10',frete_mostrar:'1',frete_local:'15',frete_ne:'18',frete_n:'28',frete_co:'26',frete_se:'24',frete_s:'28',frete_aviso:'Valor estimado (PAC). O valor final é confirmado com você no WhatsApp.'};const v=CFG[el.dataset.k]??DEF[el.dataset.k]??'';if(el.type==='checkbox')el.checked=v!=='0';else el.value=v})}
$('fc').onsubmit=async e=>{e.preventDefault();document.querySelectorAll('#fc button').forEach(b=>b.disabled=true);$('msgc').textContent='Salvando…';
 const rows=[...document.querySelectorAll('#fc [data-k]')].map(el=>({chave:el.dataset.k,valor:el.type==='checkbox'?(el.checked?'1':'0'):el.value.trim()}));
 const {error}=await sb.from('config').upsert(rows);$('msgc').textContent=error?'Erro: '+error.message:'Textos salvos! Já aparecem no site.';document.querySelectorAll('#fc button').forEach(b=>b.disabled=false)};

// Rótulos visíveis acima de todos os campos
document.querySelectorAll('#painel input[placeholder],#painel textarea[placeholder],#fs2 input').forEach(el=>{
 if(el.type==='checkbox'||el.type==='file'||el.closest('.lb'))return;
 const txt=el.dataset.label||el.placeholder;if(!txt)return;
 const l=document.createElement('label');l.className='lb';const sp=document.createElement('span');sp.textContent=txt;
 el.parentNode.insertBefore(l,el);l.appendChild(sp);l.appendChild(el)});

// Olhinho para mostrar/ocultar senha
document.querySelectorAll('input[type=password]').forEach(inp=>{
 const w=document.createElement('div');w.style.cssText='position:relative;display:block';inp.parentNode.insertBefore(w,inp);w.appendChild(inp);
 inp.style.paddingRight='44px';
 const b=document.createElement('button');b.type='button';b.textContent='👁️';b.title='Mostrar senha';b.setAttribute('aria-label','Mostrar senha');
 b.style.cssText='position:absolute;right:4px;top:50%;transform:translateY(-50%);border:0;background:transparent;padding:6px 8px;font-size:18px;cursor:pointer';
 b.onclick=()=>{const v=inp.type==='password';inp.type=v?'text':'password';b.textContent=v?'🙈':'👁️';b.title=v?'Ocultar senha':'Mostrar senha'};
 w.appendChild(b)});


// Reduz a foto (máx. 1200px, JPEG) antes de enviar: site mais rápido
function reduzir(file){return new Promise(res=>{const img=new Image();const u=URL.createObjectURL(file);
 img.onload=()=>{const M=1200,s=Math.min(1,M/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>res(b||file),'image/jpeg',0.82)};
 img.onerror=()=>{URL.revokeObjectURL(u);res(file)};img.src=u})}
// Backup: baixar as peças em CSV
document.getElementById('exportar').onclick=()=>{const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
 const cab=['Nome','Descrição','Preço','Tema','Estoque','Promoção','Preço antigo','Destaque','Disponível','Foto'];
 const lin=pecas.map(p=>[p.nome,p.descricao,p.preco,p.tema,p.estoque,p.promocao?'Sim':'Não',p.preco_original,p.destaque?'Sim':'Não',p.disponivel?'Sim':'Não',p.foto_url].map(q).join(','));
 const blob=new Blob(['\ufeff'+[cab.map(q).join(','),...lin].join('\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pecas-'+new Date().toISOString().slice(0,10)+'.csv';a.click()};

;(function(){const E={'':['🎉','✨','💖','🛍️','📿','🎁'],natal:['🎄','🎅','🎁','⭐','❄️','⛄','🔔','🦌','🕯️','🧦'],pascoa:['🐰','🥚','🐣','🌷','🍫','🌸','🧺','🐇'],carnaval:['🎭','🎉','🎊','🥁','🎶','🌈','💃','🪇'],junina:['🌽','🔥','🎈','🎆','🤠','🪗','🍲','🌾'],halloween:['🎃','🦇','👻','🕸️','🕷️','💀','🧙','🍬'],namorados:['💖','💘','💕','💌','🌹','😍','💝','🧸']};
const sel=document.querySelector('[data-k=deco]'),inp=document.querySelector('[data-k=deco_faixa]'),pal=document.getElementById('emoPal');if(!sel||!inp||!pal)return;
function draw(){pal.innerHTML=(E[sel.value]||E['']).map(e=>'<button type="button" class="emo">'+e+'</button>').join('')}
sel.addEventListener('change',draw);draw();
pal.addEventListener('click',e=>{const b=e.target.closest('.emo');if(!b)return;const s=inp.selectionStart??inp.value.length,t=inp.selectionEnd??s;inp.value=inp.value.slice(0,s)+b.textContent+inp.value.slice(t);const p=s+b.textContent.length;inp.focus();try{inp.setSelectionRange(p,p)}catch(x){}});
new MutationObserver(draw).observe(sel,{attributes:true});setInterval(()=>{if(pal.dataset.v!==sel.value){pal.dataset.v=sel.value;draw()}},500)})();
