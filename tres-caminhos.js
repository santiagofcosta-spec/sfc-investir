/* ===================== "Mesmo dinheiro, três caminhos" (30/11, passo 2) =====================
   Com o valor do cliente: o que aconteceu DE VERDADE de dez/2020 até hoje com 3 pessoas que tinham o mesmo dinheiro
   (poupança, CDI, imóvel em Itapema). Usa as mesmas contas do herói do site (idxBCB, pouPer, it), sem projeção.
   Comparação justa: CDI depois do IR x imóvel "se vendesse hoje" (corretagem e IR sobre o ganho descontados).
   No fim: 3 perguntas + nome → WhatsApp do consultor com o resumo. Nada é guardado no site.
   Carregado depois do sfc-tema.js (precisa da .sfc-cenas já montada). */
(function(){
  if(typeof idxBCB!=='function'||typeof it==='undefined'||typeof waURL!=='function') return;
  const ES=/[?&]lang=es/.test(location.search), T=(pt,es)=>ES?es:pt;
  const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RM=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.referenciaMercado)||{};
  const brl=v=>'R$ '+Math.round(v).toLocaleString('pt-BR');
  const pctf=v=>(v>=0?'+':'')+Math.round(v*100)+'%';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ratio=it[LAST]/it[0], cdiB=idxBCB('cdi')[LAST]/100, ipca=idxBCB('ipca')[LAST]/100, poup=1+pouPer();
  if(![ratio,cdiB,ipca,poup].every(x=>isFinite(x)&&x>0)) return;
  const cdiL=1+(cdiB-1)*0.85;                       // IR de 15% sobre o rendimento (aplicação acima de 2 anos)
  const corr=(RM.corretagem??6)/100;
  const anos=((+LASTKEY.slice(0,4))*12+(+LASTKEY.slice(5,7))-(2020*12+12))/12;
  const periodo=`${fmtMes(BASE)} ${T('a','a')} ${fmtMes(LASTKEY)}`;

  function contas(V){
    const imo=V*ratio, venda=imo*(1-corr), ir=Math.max(0,venda-V)*0.15, imoLiq=venda-ir;
    // aluguel líquido estimado HOJE, com as premissas do próprio site (aluguel, vacância, administração, IR, despesas)
    const alu=imo*(RM.aluguelMensalPctValor??0.45)/100*(1-(RM.vacancia??8)/100)*(1-(RM.admAnual??10)/100)*(1-(RM.irAluguel??10)/100)-imo*(RM.despesasAnoPctValor??0.53)/100/12;
    return [
      {id:'poup',quem:T('Ana guardou na poupança','Ana lo guardó en la caja de ahorro'),v:V*poup,real:poup/ipca-1,nota:poup>=ipca?T(`isenta de IR; no período ficou só ${pctf(poup/ipca-1)} acima da inflação`,`exenta de impuestos; en el período quedó solo ${pctf(poup/ipca-1)} por encima de la inflación`):T('isenta de IR, mas no período perdeu para a inflação','exenta de impuestos, pero en el período perdió con la inflación')},
      {id:'cdi',quem:T('Bruno deixou no CDI','Bruno lo dejó en CDI'),v:V*cdiL,real:cdiL/ipca-1,nota:T('100% do CDI, já descontado o IR de 15%','100% del CDI, ya descontado el impuesto del 15%')},
      {id:'imo',quem:T('Carla comprou um imóvel em Itapema','Carla compró un inmueble en Itapema'),v:imoLiq,real:imoLiq/V/ipca-1,bruto:imo,alu,
        nota:T(`se vendesse hoje, já descontados corretagem (${Math.round(corr*100)}%) e IR sobre o ganho (15%). Sem vender, o imóvel vale ${brl(imo)}.`,`si lo vendiera hoy, ya descontados comisión (${Math.round(corr*100)}%) e impuesto sobre la ganancia (15%). Sin vender, el inmueble vale ${brl(imo)}.`)}];
  }

  const alvo=document.querySelector('.sfc-cenas'); if(!alvo) return;
  const sec=document.createElement('section');
  sec.className='sfc-cena sfc-tres'; sec.id='tres-caminhos'; sec.style.setProperty('--foto',"url('img/v-sol.jpg')");
  const chips=[500e3,1e6,2e6,5e6].map(v=>`<button type="button" data-v="${v}">${v>=1e6?(v/1e6)+T(' mi',' M'):(v/1e3)+' mil'}</button>`).join('');
  const perg=(id,txt,ops)=>`<div class="tres-q" data-q="${id}"><span>${txt}</span><div>${ops.map(x=>`<button type="button" aria-pressed="false">${x}</button>`).join('')}</div></div>`;
  sec.innerHTML=`<div class="tres-top">
      <div><div class="sfc-k" data-p="1">${T('Mesmo dinheiro, três caminhos','Mismo dinero, tres caminos')}</div>
      <h2 data-p="1">${T('Três pessoas tinham o mesmo valor em 2020. <i>Veja onde cada uma está hoje.</i>','Tres personas tenían el mismo monto en 2020. <i>Vea dónde está cada una hoy.</i>')}</h2></div>
      <div class="tres-valor" data-p="2"><label for="tresV">${T('Quanto você tem para investir?','¿Cuánto tiene para invertir?')}</label>
        <div class="tres-in"><span>R$</span><input id="tresV" inputmode="numeric" autocomplete="off" value="800.000" aria-label="${T('Valor para investir','Monto para invertir')}"></div>
        <div class="tres-chips">${chips}</div></div>
    </div>
    <div class="tres-cols" data-p="3"></div>
    <p class="tres-veredito" data-p="3"></p>
    <div class="tres-planta" data-p="4"><b>${T('E na planta?','¿Y en pozo?')}</b> ${T('Comprando na planta você não paga tudo de uma vez: dá uma entrada e parcela durante a obra, mas a valorização acontece sobre o valor inteiro do imóvel. É a alavancagem que existe de verdade no Brasil, sem banco.','Comprando en pozo no paga todo de una vez: da un anticipo y paga en cuotas durante la obra, pero la valorización ocurre sobre el valor total del inmueble. Es el apalancamiento que existe de verdad en Brasil, sin banco.')}
      <span class="tres-links"><button type="button" data-ir="planta">${T('Simular na planta →','Simular en pozo →')}</button><button type="button" data-ir="sim">${T('Projetar os próximos 10 anos →','Proyectar los próximos 10 años →')}</button></span></div>
    <div class="tres-perg" data-p="4">
      <h3>${T('Quer essa conta para o seu caso? Responda 3 perguntas.','¿Quiere esta cuenta para su caso? Responda 3 preguntas.')}</h3>
      ${perg('obj','1. '+T('O que você busca?','¿Qué busca?'),[T('Renda (aluguel/temporada)','Renta (alquiler/temporada)'),T('Valorização','Valorización'),T('Morar ou veranear','Vivir o veranear'),T('Proteger o patrimônio','Proteger el patrimonio')])}
      ${perg('pag','2. '+T('Como imagina pagar?','¿Cómo piensa pagar?'),[T('À vista','Al contado'),T('Parcelado na obra','En cuotas durante la obra'),T('Com um imóvel na troca','Con un inmueble en parte de pago'),T('Com a safra (sacas)','Con la cosecha (bolsas)')])}
      ${perg('quando','3. '+T('Para quando?','¿Para cuándo?'),[T('Agora','Ahora'),T('Em até 6 meses','En hasta 6 meses'),T('Em 1 ano ou mais','En 1 año o más')])}
      <div class="tres-fim"><input id="tresNome" maxlength="60" autocomplete="given-name" placeholder="${T('Seu nome','Su nombre')}" aria-label="${T('Seu nome','Su nombre')}">
        <a class="tres-wa" id="tresWA" href="#" target="_blank" rel="noopener">${T('Receber minha análise no WhatsApp','Recibir mi análisis por WhatsApp')}</a></div>
      <small class="tres-priv">${T('Nada fica gravado neste site: o botão só abre uma conversa no WhatsApp com o resumo das suas respostas.','Nada queda guardado en este sitio: el botón solo abre una conversación de WhatsApp con el resumen de sus respuestas.')}</small>
    </div>
    <p class="sfc-fonte" data-p="4">${T('O que aconteceu de verdade','Lo que ocurrió de verdad')} (${periodo}, ${anos.toLocaleString('pt-BR',{maximumFractionDigits:1})} ${T('anos','años')}), ${T('sem projeção: imóvel = preço médio do m² em Itapema (FipeZap); CDI, poupança e inflação (IPCA) = Banco Central. Aluguel: estimativa com as premissas do simulador do site. Rentabilidade passada não garante rentabilidade futura. Foto de fundo: Porto Belo, Milene1996, CC BY-SA 4.0.','sin proyección: inmueble = precio medio del m² en Itapema (FipeZap); CDI, caja de ahorro e inflación (IPCA) = Banco Central. Alquiler: estimación con las premisas del simulador del sitio. Rentabilidad pasada no garantiza rentabilidad futura. Foto de fondo: Porto Belo, Milene1996, CC BY-SA 4.0.')}</p>`;
  alvo.prepend(sec);
  // a cena nova entra no mesmo observador de entrada das outras (fade das peças)
  const ioE=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('on'); ioE.disconnect(); } }),{threshold:.15});
  ioE.observe(sec);

  const inp=sec.querySelector('#tresV'), cols=sec.querySelector('.tres-cols'), ver=sec.querySelector('.tres-veredito');
  const lerV=()=>{ const n=+String(inp.value).replace(/\D/g,''); return Math.min(Math.max(n||0,10000),1e9); };
  let atual=null;
  function desenhar(animar){
    const V=lerV(), r=contas(V), max=Math.max(...r.map(x=>x.v)); atual={V,r};
    const mov=animar&&!calmo;
    cols.innerHTML=r.map(x=>`<div class="tres-p tres-${x.id}">
        <div class="tres-quem">${x.quem}</div>
        <div class="tres-barra"><i style="--h:${(x.v/max*100).toFixed(1)}%"${mov?'':' class="cresce ja"'}></i></div>
        <div class="tres-v" data-alvo="${x.v}">${brl(mov?V:x.v)}</div>
        <div class="tres-g">${pctf(x.v/V-1)} ${T('no período','en el período')} · <b>${pctf(x.real)}</b> ${T('de poder de compra','de poder de compra')}</div>
        <div class="tres-n">${x.nota}</div>
        ${x.alu>0?`<div class="tres-alu">${T('E sem vender, pode render','Y sin vender, puede rendir')} <b>~${brl(x.alu)}/${T('mês','mes')}</b> ${T('de aluguel líquido (estimativa de hoje)','de alquiler neto (estimación de hoy)')}</div>`:''}
      </div>`).join('');
    const [,c,i]=r;
    ver.innerHTML=i.v>c.v
      ? T(`Com ${brl(V)} em ${fmtMes(BASE)}, quem comprou o imóvel terminou com <b>${brl(i.v-c.v)} a mais</b> do que quem deixou no CDI, mesmo vendendo e pagando corretagem e imposto. ${poup>=ipca?'A poupança mal passou da inflação.':'A poupança perdeu para a inflação.'}`,`Con ${brl(V)} en ${fmtMes(BASE)}, quien compró el inmueble terminó con <b>${brl(i.v-c.v)} más</b> que quien lo dejó en CDI, aun vendiendo y pagando comisión e impuesto. ${poup>=ipca?'La caja de ahorro apenas superó la inflación.':'La caja de ahorro perdió con la inflación.'}`)
      : T(`Neste período, o CDI terminou na frente de quem vendeu o imóvel (${brl(c.v-i.v)} a mais). Sem vender, o imóvel vale ${brl(i.bruto)} e ainda gera aluguel: por isso a conta certa depende do seu objetivo.`,`En este período, el CDI terminó por delante de quien vendió el inmueble (${brl(c.v-i.v)} más). Sin vender, el inmueble vale ${brl(i.bruto)} y además genera alquiler: por eso la cuenta correcta depende de su objetivo.`);
    if(mov) requestAnimationFrame(()=>requestAnimationFrame(()=>{
      cols.querySelectorAll('.tres-barra i').forEach(b=>b.classList.add('cresce'));
      cols.querySelectorAll('.tres-v').forEach(el=>{ const fim=+el.dataset.alvo, t0=performance.now(), d=1500;
        const passo=n=>{ const k=Math.min(1,(n-t0)/d); el.textContent=brl(V+(fim-V)*(1-Math.pow(1-k,3))); if(k<1) requestAnimationFrame(passo); };
        requestAnimationFrame(passo); });
    }));
  }
  const fmtCampo=()=>{ const n=String(inp.value).replace(/\D/g,'').slice(0,10); inp.value=n?(+n).toLocaleString('pt-BR'):''; };
  let tm; inp.addEventListener('input',()=>{ fmtCampo(); clearTimeout(tm); tm=setTimeout(()=>desenhar(true),450); });
  sec.querySelectorAll('.tres-chips button').forEach(b=>b.addEventListener('click',()=>{ inp.value=(+b.dataset.v).toLocaleString('pt-BR'); desenhar(true); }));
  sec.querySelectorAll('.tres-links button').forEach(b=>b.addEventListener('click',()=>{
    const v=document.getElementById('valor');
    if(v&&b.dataset.ir==='sim'){ v.value=lerV(); v.dispatchEvent(new Event('input',{bubbles:true})); v.dispatchEvent(new Event('change',{bubbles:true})); }
    if(typeof show==='function') show(b.dataset.ir);
    const p=document.getElementById('p-'+b.dataset.ir); if(p) p.scrollIntoView({behavior:'smooth',block:'start'}); }));
  // 3 perguntas: uma escolha por pergunta
  const resp={};
  sec.querySelectorAll('.tres-q').forEach(q=>q.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    q.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false')); b.setAttribute('aria-pressed','true'); resp[q.dataset.q]=b.textContent; })));
  sec.querySelector('#tresWA').addEventListener('click',e=>{
    const nome=sec.querySelector('#tresNome').value.trim().replace(/[\r\n]+/g,' ').slice(0,60);
    const {V,r}=atual||{V:lerV(),r:contas(lerV())};
    const msg=[T(`Olá, ${CONTATO.primeiroNome}!${nome?` Sou ${nome}.`:''} Vi no site a comparação "Mesmo dinheiro, três caminhos".`,`¡Hola, ${CONTATO.primeiroNome}!${nome?` Soy ${nome}.`:''} Vi en el sitio la comparación "Mismo dinero, tres caminos".`),
      T(`Tenho cerca de ${brl(V)} para investir.`,`Tengo cerca de ${brl(V)} para invertir.`),
      resp.obj?T('Busco: ','Busco: ')+resp.obj:'', resp.pag?T('Pagamento: ','Pago: ')+resp.pag:'', resp.quando?T('Quando: ','Cuándo: ')+resp.quando:'',
      T(`No site (${fmtMes(BASE)} a ${fmtMes(LASTKEY)}): poupança ${brl(r[0].v)}, CDI ${brl(r[1].v)}, imóvel ${brl(r[2].v)} (vendido, líquido).`,`En el sitio (${fmtMes(BASE)} a ${fmtMes(LASTKEY)}): caja de ahorro ${brl(r[0].v)}, CDI ${brl(r[1].v)}, inmueble ${brl(r[2].v)} (vendido, neto).`),
      T('Quero a análise para o meu caso.','Quiero el análisis para mi caso.')].filter(Boolean).join('\n');
    e.currentTarget.href=waURL(msg);
  });
  desenhar(false);
  // anima as barras e os valores quando a comparação entra na tela
  const ioT=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ ioT.disconnect(); desenhar(true); } }),{threshold:.35});
  ioT.observe(cols);
})();
