/* Fisio Gentil — Anatomia do Cuidado */
(() => {
  const WA = '5561981151834';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 768;

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    nav.classList.remove('is-open');
    if (lenis) lenis.scrollTo(el, { offset: -60, duration: 1.4 });
    else el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------------- loader + hero intro ---------------- */
  const loader = $('#loader');
  const startIntro = () => {
    loader.classList.add('is-done');
    setTimeout(() => loader.remove(), 1200);
    if (!hasGSAP) { $$('.reveal-up,.hero__title .line>span').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; }); return; }
    const tl = gsap.timeline({ delay: .35 });
    tl.to('.hero__title .line>span', { y: 0, duration: 1.3, ease: 'expo.out', stagger: .1 })
      .to('.reveal-up', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .12 }, '-=.9')
      .from('.hero__orb', { scale: .7, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.1)
      .from('.hero__badge', { scale: 0, opacity: 0, duration: .9, ease: 'back.out(1.8)' }, '-=.8')
      .to('.vein', { strokeDashoffset: 0, duration: 3, ease: 'power2.out', stagger: .12 }, 0)
      .from('.hero__stats>div', { opacity: 0, y: 30, duration: .9, stagger: .1, ease: 'expo.out' }, '-=1.6');
  };
  let started = false;
  const go = () => { if (!started) { started = true; startIntro(); } };
  window.addEventListener('load', () => setTimeout(go, 900));
  setTimeout(go, 2800);

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 500 && !nav.classList.contains('is-open'));
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
  else window.addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  $('#burger').addEventListener('click', () => nav.classList.toggle('is-open'));

  /* ---------------- cursor ---------------- */
  const cursor = $('#cursor');
  if (cursor && matchMedia('(hover:hover)').matches) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
    const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cursor.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
    loop();
    document.addEventListener('mouseover', e => cursor.classList.toggle('is-big', !!e.target.closest('a,button,.hs,.spec__row,summary')));
  }

  /* ---------------- counters ---------------- */
  const counters = $$('[data-count]');
  const io = new IntersectionObserver(ents => ents.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, t0 = performance.now(), d = 1800;
    const tick = now => {
      const p = Math.min((now - t0) / d, 1), v = Math.round(end * (1 - Math.pow(1 - p, 4)));
      el.textContent = end >= 1000 ? v.toLocaleString('pt-BR') : v;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    io.unobserve(el);
  }), { threshold: .6 });
  counters.forEach(c => io.observe(c));

  /* ---------------- spine alignment ---------------- */
  const vert = $$('#spine i');
  const offs = [14, -10, 18, -16, 8, -20, 12, -6, 16, -12, 6];
  vert.forEach((v, i) => { v.style.transform = `translateX(${offs[i]}px) rotate(${offs[i] / 2}deg)`; });
  if (hasGSAP) {
    gsap.to(vert, {
      x: 0, rotate: 0, ease: 'none', stagger: .02,
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '60% top', scrub: 1 }
    });
    gsap.to('.hero__orb', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------------- manifesto words ---------------- */
  const man = $('#manifesto');
  if (man && hasGSAP) {
    const wrapWords = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(w => {
            if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else wrapWords(n);
      });
    };
    wrapWords(man);
    gsap.to($$('.w', man), { opacity: 1, stagger: .05, ease: 'none', scrollTrigger: { trigger: man, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  }

  /* ---------------- body map ---------------- */
  const ZONES = {
    atm: { name: 'Mandíbula & cabeça', tag: 'ATM · Cefaleia', motivo: 'ATM / bruxismo',
      desc: 'Apertar os dentes, estalos ao abrir a boca e dor de cabeça no fim do dia costumam ter a mesma origem: tensão na articulação temporomandibular e nos músculos do pescoço.',
      conds: ['Bruxismo', 'Dor e estalos na ATM', 'Cefaleia tensional', 'Tensão facial e cervical'],
      treat: ['Fisioterapia DTM', 'Liberação miofascial', 'Agulhamento a seco', 'Acupuntura'] },
    cervical: { name: 'Pescoço', tag: 'Cervical', motivo: 'Pescoço e ombros',
      desc: 'Horas no computador e no celular sobrecarregam a cervical. O resultado é rigidez, dor que irradia para os ombros e, às vezes, tontura.',
      conds: ['Cervicalgia', 'Torcicolo', 'Hérnia cervical (conservador)', 'Tontura de origem cervical'],
      treat: ['Quiropraxia', 'Método Gentil', 'Liberação miofascial', 'Fisioterapia ortopédica'] },
    ombro: { name: 'Ombro', tag: 'Membro superior', motivo: 'Pescoço e ombros',
      desc: 'Dor ao levantar o braço, ao dormir de lado ou depois do treino. Tratamos desde inflamações até a reabilitação pós-cirúrgica.',
      conds: ['Manguito rotador', 'Bursite', 'Tendinopatias', 'Pós-artroscopia de ombro'],
      treat: ['Fisioterapia ortopédica', 'Fisioterapia pós-cirúrgica', 'Agulhamento a seco', 'Liberação miofascial'] },
    respira: { name: 'Pulmões & respiração', tag: 'Respiratória', motivo: 'Respiratória',
      desc: 'Exercícios e técnicas para melhorar a capacidade respiratória e a limpeza pulmonar, com acompanhamento do fisioterapeuta respiratório.',
      conds: ['Cansaço e falta de ar', 'Secreção pulmonar', 'Recuperação respiratória', 'Pós-operatório'],
      treat: ['Fisioterapia respiratória (Asa Norte)', 'Drenagem linfática', 'Reabilitação funcional'] },
    toracica: { name: 'Meio das costas', tag: 'Torácica', motivo: 'Dor na coluna / costas',
      desc: 'Aquela dor “entre as escápulas” costuma ser sinal de postura, tensão acumulada ou bloqueios articulares na coluna torácica.',
      conds: ['Dor entre as escápulas', 'Dorsalgia', 'Escoliose', 'Alterações posturais'],
      treat: ['Quiropraxia', 'Liberação miofascial', 'Pilates clínico', 'Ventosaterapia'] },
    lombar: { name: 'Lombar', tag: 'Coluna lombar', motivo: 'Dor na coluna / costas',
      desc: 'A queixa mais comum da clínica. Antes de qualquer ajuste, investigamos se a dor vem do disco, da articulação, do músculo ou do nervo.',
      conds: ['Lombalgia', 'Hérnia de disco', 'Dor ciática', 'Pós-operatório de coluna'],
      treat: ['Método Gentil', 'Quiropraxia', 'Fisioterapia ortopédica', 'Pilates clínico'] },
    pelve: { name: 'Pelve & quadril', tag: 'Pélvica · Quadril', motivo: 'Saúde pélvica',
      desc: 'Atendimento em sala reservada, com privacidade e consentimento em cada etapa — para mulheres e homens.',
      conds: ['Incontinência urinária', 'Dor pélvica crônica', 'Pré e pós-parto · diástase', 'Prótese de quadril'],
      treat: ['Fisioterapia pélvica', 'Fisioterapia pós-cirúrgica', 'Liberação miofascial'] },
    mao: { name: 'Punho & mão', tag: 'Membro superior', motivo: 'Outro motivo',
      desc: 'Esforço repetitivo no trabalho, fraturas e cirurgias exigem uma reabilitação que devolva força e precisão aos movimentos.',
      conds: ['Túnel do carpo', 'Tendinite · epicondilite', 'Fratura de punho', 'Síndromes de uso repetitivo'],
      treat: ['Fisioterapia ortopédica', 'Liberação miofascial', 'Agulhamento a seco'] },
    joelho: { name: 'Joelho', tag: 'Membro inferior', motivo: 'Lesão esportiva',
      desc: 'Da lesão no futebol à prótese: reabilitação progressiva para voltar a caminhar, correr e treinar com segurança.',
      conds: ['Reconstrução do LCA', 'Lesão de menisco', 'Prótese de joelho', 'Lesões esportivas'],
      treat: ['Fisioterapia pós-cirúrgica', 'Fisioterapia esportiva', 'Pilates clínico'] },
    pe: { name: 'Tornozelo & pé', tag: 'Membro inferior', motivo: 'Lesão esportiva',
      desc: 'Dor ao pisar pela manhã, entorses que não passam e cirurgias de tornozelo. Tratamos a causa para você voltar a andar sem dor.',
      conds: ['Fascite plantar', 'Fratura de tornozelo', 'Tendão de Aquiles', 'Joanete (pós-cirúrgico)'],
      treat: ['Fisioterapia ortopédica', 'Agulhamento a seco', 'Ventosaterapia'] }
  };
  const zoneKeys = Object.keys(ZONES);
  const chipsWrap = $('#zoneChips');
  zoneKeys.forEach(k => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.zone = k; b.textContent = ZONES[k].name;
    chipsWrap.appendChild(b);
  });
  let currentMotivo = null;
  const setZone = k => {
    const z = ZONES[k]; if (!z) return;
    currentMotivo = z.motivo;
    $$('.hs').forEach(h => h.classList.toggle('is-on', h.dataset.zone === k));
    $$('#zoneChips button').forEach(b => b.classList.toggle('is-on', b.dataset.zone === k));
    $('#zNum').textContent = String(zoneKeys.indexOf(k) + 1).padStart(2, '0');
    $('#zTag').innerHTML = `<span class="dot"></span> ${z.tag}`;
    $('#zTitle').textContent = z.name;
    $('#zDesc').textContent = z.desc;
    $('#zConds').innerHTML = z.conds.map(c => `<li>${c}</li>`).join('');
    $('#zTreat').innerHTML = z.treat.map(c => `<li>${c}</li>`).join('');
    $('#zCta').textContent = `Quero tratar: ${z.name.toLowerCase()}`;
    const panel = $('#zonePanel');
    [...panel.children].forEach((c, i) => { c.classList.remove('anim'); void c.offsetWidth; c.style.animationDelay = i * 0.05 + 's'; c.classList.add('anim'); });
  };
  $$('.hs').forEach(h => h.addEventListener('click', () => setZone(h.dataset.zone)));
  chipsWrap.addEventListener('click', e => { const b = e.target.closest('button'); if (b) setZone(b.dataset.zone); });
  setZone('lombar');

  /* ---------------- método horizontal ---------------- */
  if (hasGSAP) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1001px)', () => {
      const track = $('#methodTrack');
      const dist = () => track.scrollWidth - (innerWidth - track.getBoundingClientRect().left) + 40;
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.method', pin: '.method__pin', start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true }
      });
      gsap.to('#methodBar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.method', start: 'top top', end: () => '+=' + dist(), scrub: true } });
      $$('.mstep__img img').forEach(img => gsap.to(img, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.method', start: 'top top', end: () => '+=' + dist(), scrub: true } }));
    });
    mm.add('(max-width: 1000px)', () => {
      $$('.mstep').forEach(m => gsap.from(m, { opacity: 0, y: 60, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: m, start: 'top 85%' } }));
    });
  }

  /* ---------------- especialidades ---------------- */
  const SPECS = [
    ['Quiropraxia', 'dor', 'Particular', 'vitor-quiro-1', 'Ajustes articulares precisos para desalinhamentos e dor em coluna, pescoço e ombros — feitos por fisioterapeuta quiropraxista, sempre após avaliação.'],
    ['Liberação Miofascial', 'dor', 'Particular', 'liberacao-novo-1', 'Técnica manual profunda na fáscia para soltar tensões, pontos-gatilho e restrições que limitam o movimento.'],
    ['Fisioterapia Ortopédica', 'reab', 'Convênio', 'douglas-fisio-1', 'Reabilitação de lesões musculoesqueléticas, traumas e dores crônicas, com exercícios e terapia manual. Sessões de 40 minutos.'],
    ['Fisioterapia Pós-Cirúrgica', 'reab', 'Consulte', 'atendimento-fisio-norte-1', 'LCA, menisco, prótese de joelho e quadril, ombro, coluna, punho e tornozelo: recuperação guiada do primeiro passo ao retorno às atividades.'],
    ['Pilates Clínico', 'reab', 'Convênio', 'vitor-fisio-1', 'Reabilitação ativa com foco em fortalecimento, postura e prevenção de novas lesões. Pelo convênio na Asa Norte, das 14h às 18h.'],
    ['Fisioterapia DTM', 'dor', 'Consulte', 'dtm-1', 'Tratamento da dor na ATM, bruxismo e disfunções temporomandibulares — muitas vezes ligados à dor de cabeça.'],
    ['Agulhamento a Seco', 'integ', 'Consulte', 'acupuntura-pro-1', 'Agulhas finas aplicadas no ponto-gatilho para desativar a tensão muscular e a dor referida. Nas duas unidades.'],
    ['Acupuntura', 'integ', 'Consulte', 'liberacao-novo-4', 'Estímulo de pontos específicos para aliviar dor e tensão musculoesquelética, integrado ao plano de tratamento.'],
    ['Ventosaterapia', 'integ', 'Consulte', 'liberacao-novo-3', 'Descompressão miofascial com ventosas, usada como ferramenta dentro do plano após a avaliação.'],
    ['Massagem Terapêutica', 'integ', 'Consulte', 'vitor-liberacao-2', 'Feita por fisioterapeutas para tensão e dor crônica. Não é spa — é tratamento.'],
    ['Drenagem Linfática', 'integ', 'Consulte', 'vitor-liberacao-1', 'Estimula a circulação linfática no pós-operatório, no edema e na recuperação de tratamentos.'],
    ['Fisioterapia Pélvica', 'especial', 'Particular', 'massagem-ambiente', 'Incontinência, dor pélvica, pré e pós-parto e pós-prostatectomia, em sala reservada e com consentimento em cada etapa.'],
    ['Fisioterapia Oncológica', 'especial', 'Convênio', 'espaco-fisio-norte-1', 'Cuidado para pacientes em tratamento ou recuperação oncológica, nas duas unidades, com pedido médico.'],
    ['Fisioterapia Respiratória', 'especial', 'Particular', 'recepcao-norte-1', 'Técnicas para respiração e limpeza pulmonar, com o fisioterapeuta respiratório na unidade Asa Norte.'],
    ['Fisioterapia Domiciliar', 'especial', 'Consulte', 'equipe-3', 'A equipe Fisio Gentil vai até você quando o deslocamento não é possível — ideal para idosos e pós-cirúrgico.']
  ];
  const list = $('#specList');
  list.innerHTML = SPECS.map(([n, f, t, img, d], i) => `
    <li class="spec" data-f="${f}" data-img="assets/img/${img}.webp">
      <button class="spec__row" type="button" aria-expanded="false">
        <span class="spec__n">${String(i + 1).padStart(2, '0')}</span>
        <span class="spec__name">${n}</span>
        <span class="spec__tag ${t === 'Convênio' ? 'spec__tag--conv' : ''}">${t}</span>
        <span class="spec__plus">+</span>
      </button>
      <div class="spec__body"><div class="spec__inner"><div class="spec__content">
        <p>${d}</p>
        <img src="assets/img/${img}.webp" alt="${n}" loading="lazy">
        <button class="btn btn--dark" type="button" data-open-form data-motivo="${n}">Agendar ${n.toLowerCase()}</button>
      </div></div></div>
    </li>`).join('');
  list.addEventListener('click', e => {
    const row = e.target.closest('.spec__row'); if (!row) return;
    const li = row.parentElement, open = !li.classList.contains('is-open');
    $$('.spec.is-open', list).forEach(s => { s.classList.remove('is-open'); $('.spec__row', s).setAttribute('aria-expanded', 'false'); });
    if (open) { li.classList.add('is-open'); row.setAttribute('aria-expanded', 'true'); }
    setTimeout(() => hasGSAP && ScrollTrigger.refresh(), 650);
  });
  $('#specFilters').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#specFilters .chip').forEach(c => c.classList.toggle('is-on', c === b));
    const f = b.dataset.f;
    $$('.spec', list).forEach((s, i) => {
      const show = f === 'all' || s.dataset.f === f;
      s.classList.toggle('is-hidden', !show);
      if (show && hasGSAP) gsap.fromTo(s, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, delay: i * .02, ease: 'expo.out' });
    });
    hasGSAP && ScrollTrigger.refresh();
  });
  // floating image follows cursor
  const fl = $('#specFloat'), flImg = $('img', fl);
  let fx = 0, fy = 0, px = 0, py = 0, flOn = false;
  list.addEventListener('mousemove', e => { px = e.clientX; py = e.clientY; });
  list.addEventListener('mouseover', e => {
    const li = e.target.closest('.spec');
    if (li && !li.classList.contains('is-open')) { if (!flImg.src.endsWith(li.dataset.img)) flImg.src = li.dataset.img; fl.classList.add('is-on'); flOn = true; }
    else { fl.classList.remove('is-on'); flOn = false; }
  });
  list.addEventListener('mouseleave', () => { fl.classList.remove('is-on'); flOn = false; });
  (function floatLoop() {
    fx += (px - fx) * .12; fy += (py - fy) * .12;
    if (flOn) fl.style.transform = `translate(${fx + 30}px, ${fy - 165}px) rotate(${(px - fx) * .04}deg)`;
    requestAnimationFrame(floatLoop);
  })();

  /* ---------------- casa parallax ---------------- */
  if (hasGSAP) {
    $$('.casa__strip img').forEach((img, i) => gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
    gsap.from('.casa__strip figure', { opacity: 0, y: 80, scale: .92, duration: 1.2, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: '.casa__strip', start: 'top 80%' } });
    $$('.section-head .h2, .casa__text .h2, .voices .h2, .conv .h2').forEach(h => gsap.from(h, { opacity: 0, y: 50, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  }

  /* ---------------- equipe ---------------- */
  const TEAM = [
    ['Dr. Eduardo Gentil Jacobina', 'Fisioterapeuta e quiropraxista · Responsável técnico', 'CREFITO-11 387451-F', 'Asa Sul', 'eduardo-gentil', ['Criador do Método Gentil', 'Método Busquet', 'Quiropraxia', 'Acupuntura', 'Gerontologia']],
    ['Dr. Bruno Borela de Castro', 'Fisioterapeuta e quiropraxista', 'CREFITO-11 398473-F', 'Asa Sul', 'bruno-borela', ['Quiropraxia', 'Liberação miofascial', 'Fisio ortopédica']],
    ['Dr. Douglas de Alencar', 'Fisioterapeuta e quiropraxista', 'CREFITO-11 384466-F', 'Asa Norte', 'douglas-alencar', ['Quiropraxia', 'Liberação miofascial', 'Agulhamento a seco', 'Tratamento da dor']],
    ['Dr. Vitor Malange Andrade', 'Fisioterapeuta e quiropraxista', 'CREFITO-11 373556-F', 'Asa Norte', 'vitor-malange', ['Quiropraxia', 'Liberação miofascial', 'Agulhamento a seco', 'Pilates clínico']],
    ['Dr. Rafael Motta', 'Fisioterapeuta respiratório', 'Fisioterapia respiratória', 'Asa Norte', null, ['Respiratória', 'Drenagem linfática', 'Liberação miofascial', 'Agulhamento']],
    ['Nathália Nayane', 'Em formação · programa supervisionado', 'Graduanda em fisioterapia', 'Asa Sul', 'nathalia', ['Liberação miofascial', 'Método de Jones']],
    ['Maria Eduarda', 'Instrutora de pilates · em formação', 'Graduanda em fisioterapia', 'Asa Norte', 'maria-eduarda', ['Pilates', 'Programa supervisionado']],
    ['Bianca', 'Em formação · programa supervisionado', 'Graduanda em fisioterapia', 'Asa Norte', 'bianca', ['Programa supervisionado']]
  ];
  $('#teamTrack').innerHTML = TEAM.map(([n, r, reg, u, img, tags]) => `
    <article class="pro">
      <div class="pro__img">
        ${img ? `<img src="assets/img/${img}.webp" alt="${n}" loading="lazy" draggable="false">` : `<div class="pro__mono">${n.replace('Dr. ', '').split(' ').map(s => s[0]).join('').slice(0, 2)}</div>`}
        <div class="pro__over"><h5>${reg}</h5><ul>${tags.map(t => `<li>${t}</li>`).join('')}</ul></div>
      </div>
      <div class="pro__meta"><h4>${n}</h4><p>${r}</p><span class="pro__unit">● ${u}</span></div>
    </article>`).join('');
  const rail = $('#teamRail');
  let down = false, sx = 0, sl = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; rail.classList.add('is-drag'); });
  addEventListener('pointerup', () => { down = false; rail.classList.remove('is-drag'); });
  rail.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; rail.scrollLeft = sl - dx; });
  if (hasGSAP) gsap.from('.pro', { opacity: 0, x: 120, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.team', start: 'top 70%' } });

  /* ---------------- deck de depoimentos ---------------- */
  const cards = $$('#deck .card');
  let top = 0;
  const layout = () => {
    cards.forEach((c, i) => {
      const pos = (i - top + cards.length) % cards.length;
      c.style.zIndex = cards.length - pos;
      c.style.opacity = pos > 2 ? 0 : 1;
      c.style.transform = `translate(${pos * 22}px, ${pos * -18}px) rotate(${pos * 2.5}deg) scale(${1 - pos * .05})`;
    });
    $('#vCount').textContent = `${String(top + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  };
  const flick = dir => {
    const cur = cards[top];
    cur.style.transform = `translate(${dir * 120}%, 40px) rotate(${dir * 18}deg)`;
    cur.style.opacity = 0;
    setTimeout(() => { top = (top + (dir > 0 ? 1 : cards.length - 1)) % cards.length; layout(); }, 380);
  };
  $('#vNext').addEventListener('click', () => flick(1));
  $('#vPrev').addEventListener('click', () => flick(-1));
  let tsx = null;
  $('#deck').addEventListener('touchstart', e => tsx = e.touches[0].clientX, { passive: true });
  $('#deck').addEventListener('touchend', e => { if (tsx === null) return; const dx = e.changedTouches[0].clientX - tsx; if (Math.abs(dx) > 50) flick(dx < 0 ? 1 : -1); tsx = null; });
  layout();
  let deckTimer = setInterval(() => flick(1), 6500);
  $('#deck').addEventListener('mouseenter', () => clearInterval(deckTimer));

  /* ---------------- convênios ---------------- */
  const CONV = ['AFEB Brasal', 'ASETE', 'Aste', 'BACEN', 'Caeme Saúde', 'Caesan', 'CASEC', 'Casembrapa', 'CNU', 'Codevasf', 'Conab', 'E-Vida', 'Embratel', 'FAPES', 'Fascal', 'Gravia', 'Interlife', 'Omint', 'PF Saúde', 'Plan Assiste', 'PLAS/JMU', 'Pró-Saúde TJDFT', 'Pró-Social TRF', 'Real Grandeza', 'Saúde Caixa', 'Saúde Petrobras', 'SERPRO Saúde', 'SIS Senado', 'STF-Med', 'TRE Saúde', 'TRT Saúde', 'UNAFISCO'];
  const cloud = $('#convCloud');
  cloud.innerHTML = CONV.map(c => `<span>${c}</span>`).join('');
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const res = $('#convResult');
  $('#convInput').addEventListener('input', e => {
    const q = norm(e.target.value);
    let hits = [];
    $$('span', cloud).forEach(s => {
      const m = q && norm(s.textContent).includes(q);
      s.classList.toggle('hit', !!m); s.classList.toggle('dim', !!q && !m);
      if (m) hits.push(s.textContent);
    });
    res.className = 'conv__result';
    if (!q) res.textContent = '32 convênios disponíveis';
    else if (hits.length) { res.classList.add('ok'); res.textContent = `✓ Atendemos ${hits.slice(0, 3).join(', ')}${hits.length > 3 ? '…' : ''} pelo convênio.`; }
    else { res.classList.add('no'); res.textContent = 'Não encontramos — fale com a recepção, temos opções particulares acessíveis.'; }
  });
  if (hasGSAP) {
    const spans = $$('#convCloud span');
    spans.forEach(s => { s.style.transition = 'none'; });
    gsap.fromTo(spans, { opacity: 0, scale: .4 }, {
      opacity: 1, scale: 1, duration: .8, stagger: { each: .025, from: 'random' }, ease: 'back.out(2)',
      scrollTrigger: { trigger: '#convCloud', start: 'top 85%' },
      onComplete: () => spans.forEach(s => { gsap.set(s, { clearProps: 'all' }); s.style.transition = ''; })
    });
  }

  /* ---------------- unidades ---------------- */
  const UNITS = [
    { name: 'Asa Norte', img: 'fachada-asa-norte', addr: 'CLN 116 Bloco I, Loja 09 — Asa Norte, Brasília/DF · CEP 70773-590',
      note: 'Em frente ao Setor Hospitalar Norte. Pilates pelo convênio e fisioterapia respiratória nesta unidade.',
      q: 'Fisio Gentil CLN 116 Bloco I Loja 09 Asa Norte Brasília' },
    { name: 'Asa Sul', img: 'fachada-asa-sul', addr: 'SEPS 707/907, Conjunto F, Ed. Ether Nexus, Salas 309 e 310 — Asa Sul, Brasília/DF · CEP 70390-078',
      note: 'Sala reservada para fisioterapia pélvica. A mesma equipe técnica e o mesmo Método Gentil.',
      q: 'Fisio Gentil SEPS 707/907 Ed. Ether Nexus Asa Sul Brasília' }
  ];
  const ink = $('#utabInk');
  const setUnit = i => {
    const u = UNITS[i], tab = $$('.utab')[i];
    $$('.utab').forEach((t, j) => t.classList.toggle('is-on', j === i));
    ink.style.left = tab.offsetLeft + 'px'; ink.style.width = tab.offsetWidth + 'px';
    const img = $('#uImg');
    img.classList.add('swap');
    setTimeout(() => { img.src = `assets/img/${u.img}.webp`; img.alt = 'Unidade ' + u.name; img.onload = () => img.classList.remove('swap'); }, 300);
    $('#uName').textContent = u.name;
    $('#uAddr').textContent = u.addr;
    $('#uNote').textContent = u.note;
    $('#uMap').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(u.q);
    $('#uFrame').src = 'https://www.google.com/maps?q=' + encodeURIComponent(u.q) + '&z=16&output=embed';
  };
  $$('.utab').forEach((t, i) => t.addEventListener('click', () => setUnit(i)));
  setUnit(0);
  addEventListener('resize', () => { const on = $('.utab.is-on'); ink.style.left = on.offsetLeft + 'px'; ink.style.width = on.offsetWidth + 'px'; });
  // live open status (Brasília time)
  const status = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const get = t => parts.find(p => p.type === t).value;
    const wd = get('weekday'), h = +get('hour') % 24 + (+get('minute')) / 60;
    let open = false, msg;
    if (['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].includes(wd)) open = h >= 8 && h < 20;
    else if (wd === 'Sat') open = h >= 8 && h < 12;
    if (open) msg = `Aberto agora · fecha às ${wd === 'Sat' ? '12h' : '20h'}`;
    else msg = 'Fechado agora · agende pelo WhatsApp';
    const el = $('#uStatus');
    el.className = 'status ' + (open ? 'open' : 'closed');
    $('span', el).textContent = msg;
  };
  status(); setInterval(status, 60000);

  /* ---------------- whatsapp fab peek ---------------- */
  const fab = $('.wfab');
  setTimeout(() => { fab.classList.add('is-peek'); setTimeout(() => fab.classList.remove('is-peek'), 4000); }, 5000);

  /* =====================================================
     FORMULÁRIO DE QUALIFICAÇÃO → WHATSAPP
     ===================================================== */
  const modal = $('#modal'), form = $('#leadForm');
  const steps = $$('.step', form);
  const TOTAL = 5;
  const data = {};
  let step = 1;
  const show = n => {
    step = n;
    steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    $('#modalBar').style.width = Math.min(n, TOTAL) / TOTAL * 100 + '%';
    $('#stepLabel').textContent = n > TOTAL ? 'concluído' : `${n} de ${TOTAL}`;
    $('#backBtn').classList.toggle('show', n > 1 && n <= TOTAL);
    $('.modal__box').scrollTop = 0;
  };
  const selectOpt = (name, text) => {
    const group = $(`.opts[data-name="${name}"]`);
    $$('.opt', group).forEach(o => o.classList.toggle('is-on', o.textContent.trim() === text));
    data[name] = text;
  };
  const openModal = motivo => {
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock'); lenis && lenis.stop();
    if (step > TOTAL) resetForm();
    if (motivo) {
      const opt = $$('.opts[data-name="motivo"] .opt').find(o => o.textContent.trim() === motivo);
      if (opt) { selectOpt('motivo', motivo); show(2); }
      else { data.motivo = motivo; $$('.opts[data-name="motivo"] .opt').forEach(o => o.classList.remove('is-on')); show(2); }
    }
  };
  const closeModal = () => {
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock'); lenis && lenis.start();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (!t) return;
    e.preventDefault();
    let motivo = t.dataset.motivo || null;
    if (t.id === 'zCta') motivo = currentMotivo;
    openModal(motivo);
  });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });

  $$('.opts', form).forEach(group => group.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const name = group.dataset.name;
    selectOpt(name, o.textContent.trim());
    if (name === 'pagamento') {
      const conv = o.hasAttribute('data-conv');
      $('#convField').classList.toggle('show', conv);
      $('#convNext').classList.toggle('show', conv);
      if (conv) { setTimeout(() => $('#fConv').focus(), 200); return; }
      $('#fConv').value = '';
    }
    if (name === 'periodo') return;
    setTimeout(() => show(step + 1), 320);
  }));
  $('#convNext').addEventListener('click', () => show(5));
  $('#backBtn').addEventListener('click', () => show(Math.max(1, step - 1)));

  // phone mask
  const phone = $('#fPhone');
  phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    phone.value = out;
  });

  let lastLink = '';
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#fName').value.trim(), tel = phone.value.replace(/\D/g, '');
    const err = $('#formErr');
    if (name.length < 2) { err.textContent = 'Digite seu nome, por favor.'; $('#fName').focus(); return; }
    if (tel.length < 10) { err.textContent = 'Digite um WhatsApp válido com DDD.'; phone.focus(); return; }
    err.textContent = '';
    const conv = data.pagamento === 'Pelo convênio' && $('#fConv').value.trim() ? ` (${$('#fConv').value.trim()})` : '';
    const msg = [
      'Olá, Fisio Gentil! 🌿 Vim pelo site e gostaria de agendar uma avaliação.',
      '',
      `*Nome:* ${name}`,
      `*WhatsApp:* ${phone.value}`,
      `*Motivo:* ${data.motivo || '—'}`,
      `*Há quanto tempo:* ${data.tempo || '—'}`,
      `*Unidade:* ${data.unidade || '—'}`,
      `*Atendimento:* ${(data.pagamento || '—') + conv}`,
      `*Melhor período:* ${data.periodo || 'Qualquer horário'}`
    ].join('\n');
    lastLink = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    $('#waAgain').href = lastLink;
    $('#doneName').textContent = name.split(' ')[0];
    show(6);
    window.open(lastLink, '_blank', 'noopener');
  });

  const resetForm = () => {
    form.reset();
    Object.keys(data).forEach(k => delete data[k]);
    $$('.opt', form).forEach(o => o.classList.remove('is-on'));
    $('#convField').classList.remove('show'); $('#convNext').classList.remove('show');
    $('#formErr').textContent = '';
    show(1);
  };
  $('#redo').addEventListener('click', resetForm);

  /* refresh after images & fonts */
  window.addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
  if (document.fonts && hasGSAP) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
