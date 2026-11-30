/* Tema SFC: cenas no estilo jornalismo de dados (mapa IBGE que "salta" + linha que se desenha).
   Carregado por último no site público do SFC. Só lê os dados do site (window.DADOS / window.REFS_DADOS),
   não muda nenhum cálculo. Números sempre com a fonte embaixo. */
(function(){
  const D=window.DADOS||{}, R=window.REFS_DADOS||{}, M=window.SFC_MAPA;
  const ES=/[?&]lang=es/.test(location.search), T=(pt,es)=>ES?es:pt;
  const fmt=n=>Math.round(n).toLocaleString('pt-BR');
  const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mesAno=s=>{const t=String(s||''); if(!/^\d{4}-\d{2}$/.test(t)) return ''; const [y,m]=t.split('-'); return MES[+m-1]?MES[+m-1]+'/'+y:'';};
  const CRED={hero:'Andreia Reis, CC BY 2.0',noite:'Javier Eduardo Utgés, CC BY-SA 2.0',orla:'MTur Destinos, domínio público'};

  /* ---------- crédito da foto do herói ---------- */
  const hero=document.querySelector('header.hero');
  if(hero) hero.insertAdjacentHTML('beforeend',`<span class="sfc-credito">${T('Foto','Foto')}: Porto Belo · ${CRED.hero} (Wikimedia Commons)</span>`);

  /* ---------- cena 1: o mapa ---------- */
  function cenaMapa(){
    if(!M) return '';
    const dest=M.municipios.filter(m=>m.destaque), viz=M.municipios.filter(m=>!m.destaque);
    // recorte: as 3 cidades + margem (vizinhas aparecem só como contexto)
    const nums=dest.flatMap(m=>m.d.match(/-?\d+(\.\d+)?/g).map(Number));
    const xs=nums.filter((_,i)=>i%2===0), ys=nums.filter((_,i)=>i%2===1);
    let x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const mx=(x1-x0)*.5, my=(y1-y0)*.22; x0-=mx; x1+=mx*.55; y0-=my; y1+=my*1.1;
    const s=(x1-x0)/(innerWidth<700?430:640), EXT=Math.round(10*(x1-x0)/640);
    const caixa=m=>{const n=m.d.match(/-?\d+(\.\d+)?/g).map(Number),X=n.filter((_,i)=>i%2===0),Y=n.filter((_,i)=>i%2===1);return {x0:Math.min(...X),x1:Math.max(...X),y0:Math.min(...Y),y1:Math.max(...Y)};};
    const pb=R.m2PortoBelo, fz=(D.fipezap||{}).ultimo||{};
    const ETQ={
      'Porto Belo':pb?{v:`R$ ${fmt(pb.v)}/m²`,s:T('DWV · 1º sem/2026','DWV · 1er sem/2026')}:null,
      'Itapema':fz.itapema?{v:`R$ ${fmt(fz.itapema[0])}/m²`,s:`FipeZap · ${mesAno(fz.mes)}`}:null,
      'Bombinhas':{v:T('a península','la península'),s:T('praias de águas claras','playas de aguas claras')}};
    const blocos=dest.map(m=>`<g class="bloco">${Array.from({length:EXT},(_,k)=>`<path class="lado" d="${m.d}" transform="translate(0 ${EXT-k})"/>`).join('')}
        <path class="topo" d="${m.d}" fill="url(#sfcFoto)"/></g>`).join('');
    const etqs=dest.map((m,i)=>{const e=ETQ[m.nome]; const w=230,h=e?84:44;
      // etiqueta ao lado do centro da cidade (Itapema à esquerda, as outras à direita, como no mapa real)
      const c=caixa(m), W2=w*s, H2=h*s, g=12*s;
      // lado fixo de cada etiqueta (não se cruzam): Itapema à esquerda, Porto Belo embaixo, Bombinhas em cima
      let tx=m.nome==='Itapema'?c.x0-W2-g:m.cx-W2/2, ty=m.nome==='Itapema'?m.cy-H2/2:m.nome==='Porto Belo'?c.y1+g:c.y0-H2-g;
      tx=Math.max(x0+4*s,Math.min(tx,x1-W2-4*s)); ty=Math.max(y0+4*s,Math.min(ty,y1-H2-4*s));
      // fio dourado da etiqueta até o centro da cidade
      const ax=m.nome==='Itapema'?tx+W2:tx+W2/2, ay=m.nome==='Itapema'?ty+H2/2:m.nome==='Porto Belo'?ty:ty+H2;
      const fio=`<g class="sfc-etq" style="--i:${i}"><line x1="${ax}" y1="${ay}" x2="${m.cx}" y2="${m.cy}" stroke="#EFE0BE" stroke-width="${1.6*s}"/><circle cx="${m.cx}" cy="${m.cy}" r="${5*s}" fill="#EFE0BE"/></g>`;
      // a posição fica num <g> de fora: o CSS da animação (transform) mexe só no <g> de dentro
      return fio+`<g transform="translate(${tx} ${ty}) scale(${s})"><g class="sfc-etq" style="--i:${i}">
        <rect width="${w}" height="${h}" rx="10"/><text class="n" x="14" y="28">${m.nome.toUpperCase()}</text>
        ${e?`<text class="v" x="14" y="58">${e.v}</text><text class="s" x="14" y="76">${e.s}</text>`:''}</g></g>`;}).join('');
    const rotViz=viz.filter(m=>m.cx>x0&&m.cx<x1&&m.cy>y0&&m.cy<y1).map(m=>`<text class="rot-viz" x="${m.cx}" y="${m.cy}" text-anchor="middle" transform="scale(1)" style="font-size:${15*s}px">${m.nome}</text>`).join('');
    const vendas=R.vendasPortoBelo;
    return `<section class="sfc-cena" style="--foto:url('img/noite.jpg')">
      <div>
        <div class="sfc-k" data-p="1">${T('A região','La región')}</div>
        <h2 data-p="1">${T('Três cidades, <i>uma costa</i>.','Tres ciudades, <i>una costa</i>.')}</h2>
        <p data-p="2">${T('Porto Belo, Itapema e Bombinhas dividem o mesmo trecho do litoral catarinense, entre Balneário Camboriú e Florianópolis.','Porto Belo, Itapema y Bombinhas comparten el mismo tramo del litoral de Santa Catarina, entre Balneário Camboriú y Florianópolis.')}</p>
        ${vendas?`<div data-p="3"><div class="sfc-num" data-conta="2.5" data-fmt="bi">R$ 2,5<small>${T('bilhões','mil millones')}</small></div>
          <div class="sfc-sub">${T('em imóveis novos vendidos em Porto Belo no 1º semestre de 2026','en inmuebles nuevos vendidos en Porto Belo en el 1er semestre de 2026')}</div></div>`:''}
        <p class="sfc-fonte" data-p="4">${T('Fontes','Fuentes')}: ${T('mapa IBGE, Malha Municipal','mapa IBGE, Malla Municipal')} · m² e vendas de Porto Belo: DWV (Portas e NSC Total) · Itapema: FipeZap · ${T('Foto de fundo','Foto de fondo')}: Meia Praia à noite, ${CRED.noite}.</p>
      </div>
      <div class="sfc-mapa"><svg viewBox="${x0} ${y0} ${x1-x0} ${y1-y0}" role="img" aria-label="${T('Mapa de Porto Belo, Itapema e Bombinhas','Mapa de Porto Belo, Itapema y Bombinhas')}">
        <defs><pattern id="sfcFoto" patternUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}">
          <image href="img/orla.jpg" x="0" y="0" width="${x1-x0}" height="${y1-y0}" preserveAspectRatio="xMidYMid slice" opacity=".9"/>
          <rect width="${x1-x0}" height="${y1-y0}" fill="rgba(31,90,78,.35)"/></pattern></defs>
        ${viz.map(m=>`<path class="viz" d="${m.d}"/>`).join('')}${rotViz}${blocos}${etqs}</svg></div>
    </section>`;
  }

  /* ---------- cena 2: a linha do m² de Porto Belo ---------- */
  function cenaLinha(){
    const S=((R.serieDWVPortoBelo||{}).pontos||[]).filter(p=>isFinite(p.t)&&isFinite(p.v)).map(p=>({...p,rot:esc(p.rot)})); if(S.length<3) return '';
    const W=640,H=330,pl=54,pr=120,pt=50,pb=34;
    const t0=S[0].t,t1=S[S.length-1].t, vmin=Math.floor(S[0].v/2000)*2000, vmax=Math.ceil(S[S.length-1].v/2000)*2000+1000;
    const X=t=>pl+(t-t0)/(t1-t0)*(W-pl-pr), Y=v=>pt+(1-(v-vmin)/(vmax-vmin))*(H-pt-pb);
    const pts=S.map(p=>[X(p.t),Y(p.v)]);
    const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join('');
    let len=0; for(let i=1;i<pts.length;i++) len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const grade=[];for(let v=vmin;v<=vmax;v+=2000) grade.push(`<line x1="${pl}" x2="${W-pr+10}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-8}" y="${Y(v)+4}" text-anchor="end">${(v/1000).toLocaleString('pt-BR')} mil</text>`);
    const anos=[2020,2021,2022,2023,2024,2025,2026].filter(a=>a>=Math.floor(t0)&&a<=t1+.5).map(a=>`<text x="${X(Math.min(Math.max(a+.5,t0),t1))}" y="${H-8}" text-anchor="middle">${a}</text>`).join('');
    const a=S[0], z=S[S.length-1], [zx,zy]=pts[pts.length-1], ganho=(z.v/a.v-1)*100;
    const fontes=esc([...new Set(S.map(p=>p.f))].join(', '));
    const u=(D.fipezap||{}).ultimo||{}, viz=u.itapema&&u.bc&&u.itapema[0]>z.v&&u.bc[0]>z.v?{it:u.itapema[0],bc:u.bc[0]}:null;
    return `<section class="sfc-cena" style="--foto:url('img/orla.jpg')">
      <div>
        <div class="sfc-k" data-p="1">${T('Porto Belo · m² dos imóveis novos','Porto Belo · m² de inmuebles nuevos')}</div>
        <h2 data-p="1">${T('O metro quadrado <i>quase dobrou</i>.','El metro cuadrado <i>casi se duplicó</i>.')}</h2>
        <div data-p="2"><div class="sfc-num" data-conta="${ganho.toFixed(0)}" data-fmt="pct">+${ganho.toFixed(0)}%</div>
          <div class="sfc-sub">${T(`de R$ ${fmt(a.v)} em ${a.rot} para R$ ${fmt(z.v)} no ${z.rot}`,`de R$ ${fmt(a.v)} en ${a.rot} a R$ ${fmt(z.v)} en el ${z.rot}`)}</div></div>
        ${viz?`<p data-p="3">${T(`E ainda abaixo dos vizinhos: em Itapema o m² está em R$ ${fmt(viz.it)} e em Balneário Camboriú, R$ ${fmt(viz.bc)}.`,`Y todavía por debajo de los vecinos: en Itapema el m² está en R$ ${fmt(viz.it)} y en Balneário Camboriú, R$ ${fmt(viz.bc)}.`)}</p>`:''}
        <p class="sfc-fonte" data-p="4">${T('Fontes','Fuentes')}: DWV (${fontes}); ${T('série reunida pela consultoria a partir de publicações diferentes','serie reunida por la consultoría a partir de publicaciones distintas')}. FipeZap (Itapema e BC, ${mesAno(((D.fipezap||{}).ultimo||{}).mes)}). ${T('Foto de fundo','Foto de fondo')}: Meia Praia, ${CRED.orla}.</p>
      </div>
      <div class="sfc-linha"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T('Gráfico do m² de Porto Belo','Gráfico del m² de Porto Belo')}">
        <defs><linearGradient id="sfcArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8A96E" stop-opacity=".35"/><stop offset="1" stop-color="#C8A96E" stop-opacity="0"/></linearGradient></defs>
        <g class="grade">${grade.join('')}</g><g class="eixo">${anos}</g>
        <path class="area" d="${d}L${zx},${H-pb}L${pts[0][0]},${H-pb}Z"/>
        <path class="traco" d="${d}" style="--len:${len.toFixed(0)}"/>
        ${pts.map((p,i)=>`<circle class="ponto" cx="${p[0]}" cy="${p[1]}" r="3.5" style="--i:${i}"/>`).join('')}
        <text class="val-ini" x="${pts[0][0]+6}" y="${pts[0][1]-14}">R$ ${fmt(a.v)} · ${a.rot}</text>
        <g class="fim"><circle class="pulso" cx="${zx}" cy="${zy}" r="7"/><circle class="c" cx="${zx}" cy="${zy}" r="6"/>
          <text class="val-fim" x="${zx}" y="${zy-34}" text-anchor="middle">R$ ${fmt(z.v)}</text>
          <rect x="${zx-62}" y="${zy-26}" width="124" height="18" rx="9"/><text x="${zx}" y="${zy-13}" text-anchor="middle">${T('MAIOR DA SÉRIE','MÁXIMO DE LA SERIE')}</text></g>
      </svg></div>
    </section>`;
  }

  /* ---------- monta e liga o movimento ---------- */
  const html=cenaMapa()+cenaLinha();
  if(!html||!hero) return;
  hero.insertAdjacentHTML('afterend',`<div class="sfc-cenas no-print">${html}</div>`);
  const contar=el=>{const alvo=+el.dataset.conta, f=el.dataset.fmt, small=el.querySelector('small'), sm=small?small.outerHTML:'', t0=performance.now(), dur=1600;
    const passo=now=>{const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3), v=alvo*e;
      el.innerHTML=(f==='bi'?'R$ '+v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}):'+'+Math.round(v)+'%')+sm;
      if(k<1) requestAnimationFrame(passo);};
    requestAnimationFrame(passo);};
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return;
    e.target.classList.add('on'); io.unobserve(e.target);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) e.target.querySelectorAll('[data-conta]').forEach(contar);
  }),{threshold:.3}):null;
  document.querySelectorAll('.sfc-cena').forEach(c=>io?io.observe(c):c.classList.add('on'));
})();
