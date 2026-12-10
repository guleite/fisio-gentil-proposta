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

  /* ---------------- lente: manifesto revelado ---------------- */
  if (hasGSAP) {
    const r0 = () => Math.min(innerWidth, innerHeight) * (isMobile() ? .30 : .17);
        gsap.to('.lens__ring', { rotation: 360, duration: 40, repeat: -1, ease: 'none' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '#lens', pin: '.lens__pin', start: 'top top', end: '+=180%', scrub: 1, invalidateOnRefresh: true } });
    tl.fromTo('.lens__media', { width: () => r0() * 2, height: () => r0() * 2 }, { width: () => Math.hypot(innerWidth, innerHeight) + 6, height: () => Math.hypot(innerWidth, innerHeight) + 6, ease: 'power1.inOut', duration: 1 }, 0)
      .fromTo('.lens__media img', { filter: 'brightness(1)' }, { filter: 'brightness(.38)', ease: 'none', duration: 1 }, 0)
      .to('.lens__word--l', { x: () => isMobile() ? 0 : -innerWidth * .22, y: () => isMobile() ? -innerHeight * .18 : 0, opacity: 0, ease: 'power1.in', duration: .55 }, 0)
      .to('.lens__word--r', { x: () => isMobile() ? 0 : innerWidth * .22, y: () => isMobile() ? innerHeight * .18 : 0, opacity: 0, ease: 'power1.in', duration: .55 }, 0)
      .to('.lens__ring', { scale: 5, opacity: 0, ease: 'power1.in', duration: .5 }, 0)
      .to('.lens__hint', { opacity: 0, duration: .15 }, 0)
      .to('.lens__quote', { opacity: 1, duration: .3 }, .72)
      .fromTo('.lens__quote blockquote', { y: 50 }, { y: 0, duration: .3 }, .72);
  } else {
    $('.lens__quote').style.opacity = 1;
    $('.lens__media').style.cssText = 'width:100%;height:100%;border-radius:0';
  }

  /* ---------------- escala da dor (pré-avaliação) ---------------- */
  const ZONES = {
    lombar: { name: 'Lombar', motivo: 'Dor na coluna / costas', img: 'vitor-quiro-1',
      desc: 'A queixa mais comum da clínica. Investigamos se a dor vem do disco, da articulação, do músculo ou do nervo antes de qualquer ajuste.',
      treat: ['Quiropraxia', 'Fisioterapia ortopédica', 'Pilates clínico'] },
    cervical: { name: 'Pescoço', motivo: 'Pescoço e ombros', img: 'bruno-borela-quiro-1',
      desc: 'Horas no computador e no celular sobrecarregam a cervical: rigidez, dor que irradia para os ombros e, às vezes, tontura.',
      treat: ['Quiropraxia', 'Liberação miofascial', 'Agulhamento a seco'] },
    toracica: { name: 'Meio das costas', motivo: 'Dor na coluna / costas', img: 'liberacao-novo-3',
      desc: 'A dor “entre as escápulas” costuma ser postura, tensão acumulada ou bloqueios articulares na coluna torácica.',
      treat: ['Quiropraxia', 'Ventosaterapia', 'Pilates clínico'] },
    ombro: { name: 'Ombro', motivo: 'Pescoço e ombros', img: 'vitor-liberacao-2',
      desc: 'Dor ao levantar o braço, ao dormir de lado ou depois do treino — de inflamações à reabilitação pós-cirúrgica.',
      treat: ['Fisioterapia ortopédica', 'Agulhamento a seco', 'Liberação miofascial'] },
    atm: { name: 'Mandíbula & cabeça', motivo: 'ATM / bruxismo', img: 'dtm-1',
      desc: 'Apertar os dentes, estalos ao abrir a boca e dor de cabeça no fim do dia costumam ter a mesma origem: a ATM.',
      treat: ['Fisioterapia DTM', 'Liberação miofascial', 'Acupuntura'] },
    pelve: { name: 'Pelve & quadril', motivo: 'Saúde pélvica', img: 'massagem-ambiente',
      desc: 'Atendimento em sala reservada, com privacidade e consentimento em cada etapa — para mulheres e homens.',
      treat: ['Fisioterapia pélvica', 'Liberação miofascial', 'Fortalecimento guiado'] },
    joelho: { name: 'Joelho', motivo: 'Lesão esportiva', img: 'atendimento-fisio-norte-1',
      desc: 'Da lesão no futebol à prótese: reabilitação progressiva para voltar a caminhar, correr e treinar com segurança.',
      treat: ['Fisioterapia pós-cirúrgica', 'Fisioterapia esportiva', 'Pilates clínico'] },
    mao: { name: 'Punho & mão', motivo: 'Outro motivo', img: 'acupuntura-pro-1',
      desc: 'Esforço repetitivo, fraturas e cirurgias pedem uma reabilitação que devolva força e precisão aos movimentos.',
      treat: ['Fisioterapia ortopédica', 'Liberação miofascial', 'Agulhamento a seco'] },
    pe: { name: 'Tornozelo & pé', motivo: 'Lesão esportiva', img: 'douglas-fisio-1',
      desc: 'Dor ao pisar pela manhã, entorses que não passam e cirurgias de tornozelo: tratamos a causa para você andar sem dor.',
      treat: ['Fisioterapia ortopédica', 'Agulhamento a seco', 'Ventosaterapia'] },
    respira: { name: 'Respiração', motivo: 'Respiratória', img: 'espaco-fisio-norte-1',
      desc: 'Técnicas para ampliar a capacidade respiratória e a limpeza pulmonar, com o fisioterapeuta respiratório.',
      treat: ['Fisioterapia respiratória', 'Drenagem linfática', 'Reabilitação funcional'] }
  };
  const pain = { zone: 'lombar', v: 6, tempo: 'De 1 a 4 semanas' };
  const regWrap = $('#painRegions');
  regWrap.innerHTML = Object.entries(ZONES).map(([k, z]) => `<button type="button" data-z="${k}">${z.name}</button>`).join('');
  // ticks
  const CX = 170, CY = 180, R = 130;
  $('#gaugeTicks').innerHTML = Array.from({ length: 11 }, (_, i) => {
    const a = Math.PI - i / 10 * Math.PI;
    return `<text x="${(CX + 158 * Math.cos(a)).toFixed(1)}" y="${(CY - 158 * Math.sin(a) + 4).toFixed(1)}">${i}</text>`;
  }).join('');
  const painLabel = v => v === 0 ? 'Sem dor' : v <= 3 ? 'Leve' : v <= 6 ? 'Moderada' : v <= 9 ? 'Intensa' : 'Insuportável';
  let photoKey = '';
  const renderPain = () => {
    const z = ZONES[pain.zone], v = pain.v;
    $$('button', regWrap).forEach(b => b.classList.toggle('is-on', b.dataset.z === pain.zone));
    $$('#painTime button').forEach(b => b.classList.toggle('is-on', b.dataset.v === pain.tempo));
    // gauge
    const a = Math.PI - v / 10 * Math.PI;
    $('#gaugeArc').style.strokeDashoffset = 100 - v * 10;
    $('#gaugeNeedle').style.transform = `rotate(${-90 + v * 18}deg)`;
    $('#gaugeKnob').setAttribute('cx', (CX + R * Math.cos(a)).toFixed(1));
    $('#gaugeKnob').setAttribute('cy', (CY - R * Math.sin(a)).toFixed(1));
    const c = (24 - v * 2.4).toFixed(1);
    $('#gaugeMouth').setAttribute('d', `M-12 12 Q0 ${c} 12 12`);
    $('#painVal').textContent = v;
    $('#painLbl').textContent = painLabel(v);
    $('#painRange').value = v;
    // result
    const lvl = v <= 3 ? 'low' : v <= 6 ? 'mid' : 'high';
    const badge = $('#prBadge');
    badge.dataset.l = lvl;
    $('span', badge).textContent = { low: 'Leve · hora de prevenir', mid: 'Moderada · tratar logo', high: 'Intensa · prioridade' }[lvl];
    $('#prTitle').textContent = `${z.name} · ${v}/10`;
    $('#prDesc').textContent = z.desc;
    const chronic = /meses/.test(pain.tempo);
    const steps = ['Anamnese 360° na primeira consulta', ...(chronic ? ['Método Gentil completo'] : []), ...z.treat.slice(0, chronic ? 2 : 3), 'Fortalecimento e prevenção'];
    $('#prPath').innerHTML = steps.map((s, i) => `<li style="animation-delay:${i * .06}s">${s}</li>`).join('');
    let note = { low: 'Ótimo momento para prevenir antes que a dor apareça de vez.', mid: 'Quanto antes tratar, menor o risco de a dor se tornar crônica.', high: 'Dor intensa: priorizamos seu encaixe — na maioria dos casos, no mesmo dia.' }[lvl];
    if (chronic) note += ' Dor persistente há meses pede um plano integrado.';
    $('#prNote').textContent = note;
    if (photoKey !== z.img) {
      photoKey = z.img;
      const img = $('#prImg');
      img.classList.add('swap');
      setTimeout(() => { img.src = `assets/img/${z.img}.webp`; img.onload = () => img.classList.remove('swap'); }, 250);
    }
  };
  regWrap.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pain.zone = b.dataset.z; renderPain(); } });
  $('#painTime').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pain.tempo = b.dataset.v; renderPain(); } });
  $('#painRange').addEventListener('input', e => { pain.v = +e.target.value; renderPain(); });
  // drag no medidor
  const gsvg = $('#gaugeSvg');
  let gDrag = false;
  const fromPointer = e => {
    const pt = gsvg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(gsvg.getScreenCTM().inverse());
    let a = Math.atan2(CY - p.y, p.x - CX);
    if (a < 0) a = p.x < CX ? Math.PI : 0;
    const v = Math.round((Math.PI - a) / Math.PI * 10);
    if (v !== pain.v) { pain.v = Math.max(0, Math.min(10, v)); renderPain(); }
  };
  gsvg.addEventListener('pointerdown', e => { gDrag = true; gsvg.setPointerCapture(e.pointerId); fromPointer(e); });
  gsvg.addEventListener('pointermove', e => { if (gDrag) fromPointer(e); });
  gsvg.addEventListener('pointerup', () => { gDrag = false; });
  renderPain();
  $('#prCta').addEventListener('click', () => {
    const z = ZONES[pain.zone];
    openModal({ motivo: z.motivo, tempo: pain.tempo, regiao: z.name, eva: pain.v });
  });
  if (hasGSAP) {
    gsap.from('.pain__step', { opacity: 0, x: -60, duration: 1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.pain__grid', start: 'top 75%' } });
    gsap.from('.pain__result', { opacity: 0, y: 80, rotate: 2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.pain__grid', start: 'top 75%' } });
  }

  /* ---------------- método horizontal ---------------- */
  if (hasGSAP) {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1001px)', () => {
      const track = $('#methodTrack');
      const vp = $('#methodViewport');
      const dist = () => Math.max(0, track.scrollWidth - vp.clientWidth + 30);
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

  /* ---------------- especialidades: constelação orbital ---------------- */
  const SPECS = [
    ['Quiropraxia', 'dor', 'Particular', 'vitor-quiro-1', 'Ajustes articulares precisos para coluna, pescoço e ombros, sempre após avaliação.'],
    ['Liberação Miofascial', 'dor', 'Particular', 'liberacao-novo-1', 'Técnica manual profunda na fáscia para soltar tensões e pontos-gatilho.'],
    ['Fisioterapia Ortopédica', 'reab', 'Convênio', 'douglas-fisio-1', 'Reabilitação de lesões, traumas e dores crônicas com exercício e terapia manual.'],
    ['Pós-Cirúrgica', 'reab', 'Consulte', 'atendimento-fisio-norte-1', 'LCA, menisco, próteses, ombro e coluna: do primeiro passo ao retorno total.'],
    ['Pilates Clínico', 'reab', 'Convênio', 'vitor-fisio-1', 'Fortalecimento, postura e prevenção de novas lesões. Convênio na Asa Norte.'],
    ['Fisioterapia DTM', 'dor', 'Consulte', 'dtm-1', 'Dor na ATM, bruxismo e disfunções da mandíbula — muitas vezes ligadas à cefaleia.'],
    ['Agulhamento a Seco', 'integ', 'Consulte', 'acupuntura-pro-1', 'Agulhas finas no ponto-gatilho para desativar a tensão e a dor referida.'],
    ['Acupuntura', 'integ', 'Consulte', 'liberacao-novo-4', 'Estímulo de pontos específicos para aliviar dor e tensão musculoesquelética.'],
    ['Ventosaterapia', 'integ', 'Consulte', 'liberacao-novo-3', 'Descompressão miofascial com ventosas, dentro do plano após avaliação.'],
    ['Massagem Terapêutica', 'integ', 'Consulte', 'vitor-liberacao-2', 'Feita por fisioterapeutas para tensão e dor crônica. Não é spa — é tratamento.'],
    ['Drenagem Linfática', 'integ', 'Consulte', 'vitor-liberacao-1', 'Estimula a circulação linfática no pós-operatório e no edema.'],
    ['Fisioterapia Pélvica', 'especial', 'Particular', 'massagem-ambiente', 'Incontinência, dor pélvica, pré e pós-parto, em sala reservada.'],
    ['Oncológica', 'especial', 'Convênio', 'espaco-fisio-norte-1', 'Cuidado para quem está em tratamento ou recuperação oncológica.'],
    ['Respiratória', 'especial', 'Particular', 'recepcao-norte-1', 'Respiração e limpeza pulmonar com o fisioterapeuta respiratório.'],
    ['Domiciliar', 'especial', 'Consulte', 'equipe-3', 'A equipe vai até você quando o deslocamento não é possível.']
  ];
  const orbit = $('#orbit'), oItems = $('#orbitItems');
  oItems.innerHTML = SPECS.map(([n, f, , img], i) => `<button type="button" class="oitem" data-i="${i}" data-f="${f}"><img src="assets/img/${img}.webp" alt="" loading="lazy">${n}</button>`).join('');
  const items = $$('.oitem', oItems);
  const INNER = 7;
  let active = -1, userPicked = false;
  const selectSpec = i => {
    if (i === active) return;
    active = i;
    const [n, , tag, img, d] = SPECS[i];
    items.forEach((it, j) => it.classList.toggle('is-on', j === i));
    if (innerWidth <= 1000) { const it = items[i]; oItems.scrollTo({ left: it.offsetLeft - (oItems.clientWidth - it.offsetWidth) / 2, behavior: 'smooth' }); }
    const info = $('.orbit__info'), im = $('#ocImg');
    info.classList.add('swap'); im.classList.add('swap');
    setTimeout(() => {
      $('#ocTag').textContent = tag;
      $('#ocName').textContent = n;
      $('#ocDesc').textContent = d;
      const cta = $('#ocCta'); cta.dataset.motivo = n; cta.textContent = 'Agendar ' + n.toLowerCase();
      im.src = `assets/img/${img}.webp`; im.alt = n;
      im.onload = () => im.classList.remove('swap');
      info.classList.remove('swap');
    }, 280);
  };
  oItems.addEventListener('click', e => { const b = e.target.closest('.oitem'); if (b) { userPicked = true; selectSpec(+b.dataset.i); } });
  $('#specFilters').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    $$('#specFilters .chip').forEach(c => c.classList.toggle('is-on', c === b));
    const f = b.dataset.f;
    let first = -1;
    items.forEach((it, i) => { const ok = f === 'all' || it.dataset.f === f; it.classList.toggle('is-dim', !ok); if (ok && first < 0) first = i; });
    if (first >= 0) selectSpec(first);
  });
  selectSpec(0);
  setInterval(() => {
    if (userPicked || !orbitVisible) return;
    const vis = items.map((it, i) => it.classList.contains('is-dim') ? -1 : i).filter(i => i >= 0);
    selectSpec(vis[(vis.indexOf(active) + 1) % vis.length]);
  }, 4200);
  // geometria + animação
  let geo = null, tIn = 0, tOut = .4, speed = 1, target = 1, orbitVisible = false, sizes = [];
  const measure = () => {
    if (innerWidth <= 1000) { geo = null; return; }
    const W = orbit.clientWidth, H = orbit.clientHeight;
    const core = Math.round(Math.min(430, H * .5, W * .32));
    orbit.style.setProperty('--core', core + 'px');
    const oRx = W / 2 - 145, oRy = H / 2 - 36;
    const iRx = Math.min(core / 2 + 165, oRx - 150), iRy = Math.min(core / 2 + 78, oRy - 70);
    geo = { cx: W / 2, cy: H / 2, iRx, iRy, oRx, oRy };
    [['#ringIn', iRx, iRy], ['#ringOut', oRx, oRy]].forEach(([s, rx, ry]) => { const el = $(s); el.setAttribute('cx', W / 2); el.setAttribute('cy', H / 2); el.setAttribute('rx', rx); el.setAttribute('ry', ry); });
    sizes = items.map(it => [it.offsetWidth, it.offsetHeight]);
  };
  const link = $('#orbitLink');
  const tick = () => {
    requestAnimationFrame(tick);
    if (!geo || !orbitVisible) return;
    speed += (target - speed) * .06;
    tIn += .0016 * speed; tOut -= .0011 * speed;
    items.forEach((it, i) => {
      const inner = i < INNER;
      const n = inner ? INNER : items.length - INNER, k = inner ? i : i - INNER;
      const a = (k / n) * Math.PI * 2 + (inner ? tIn : tOut + .3);
      const x = geo.cx + Math.cos(a) * (inner ? geo.iRx : geo.oRx);
      const y = geo.cy + Math.sin(a) * (inner ? geo.iRy : geo.oRy);
      const [w, h] = sizes[i];
      it.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px)`;
      if (i === active) { link.setAttribute('x1', geo.cx); link.setAttribute('y1', geo.cy); link.setAttribute('x2', x.toFixed(1)); link.setAttribute('y2', y.toFixed(1)); }
    });
  };
  orbit.addEventListener('mouseenter', () => target = .12);
  orbit.addEventListener('mouseleave', () => target = 1);
  new IntersectionObserver(([en]) => { orbitVisible = en.isIntersecting; }, { rootMargin: '100px' }).observe(orbit);
  addEventListener('resize', measure);
  addEventListener('load', measure);
  measure(); tick();
  if (hasGSAP) gsap.from('#orbitCore', { scale: .5, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '#orbit', start: 'top 70%' } });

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
     FICHA DE ACOLHIMENTO → WHATSAPP
     ===================================================== */
  const modal = $('#modal'), form = $('#leadForm'), fx = $('.fx');
  const steps = $$('.step', form);
  const stepEl = n => steps.find(s => +s.dataset.step === n);
  const TOTAL = 6;
  const data = {};
  let step = 1;
  const rows = $$('#fxRows li');
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ficha: número e data
  $('#fxNum').textContent = String(Math.floor(1000 + Math.random() * 9000));
  $('#fxDate').textContent = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  // vértebras começam desalinhadas e se alinham a cada resposta
  const misalign = () => rows.forEach((li, i) => {
    const v = $('.vb', li);
    v.style.setProperty('--x', ((i % 2 ? 1 : -1) * (4 + Math.random() * 8)).toFixed(1) + 'px');
    v.style.setProperty('--r', ((Math.random() - .5) * 28).toFixed(1) + 'deg');
    v.style.setProperty('--n', i);
  });
  misalign();

  // títulos palavra por palavra + ordem de entrada dos elementos
  $$('.step legend', form).forEach(lg => {
    let d = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const w = document.createElement('span'), inner = document.createElement('span');
          w.className = 'w'; inner.textContent = part; inner.style.setProperty('--d', d++);
          w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(lg);
  });
  steps.forEach(s => $$('.opt, .tline, .pmap__svg, .dial, .ink, .fx__next', s).forEach((el, i) => { el.classList.add('anim'); el.style.setProperty('--i', i); }));

  // ficha viva
  const SHORT = {
    'Não sinto dor — é prevenção': 'Sem dor · prevenção', 'Menos de 1 semana': 'Há poucos dias', 'De 1 a 4 semanas': 'Há algumas semanas',
    'De 1 a 6 meses': 'Há alguns meses', 'Mais de 6 meses': 'Há mais de 6 meses', 'Asa Norte — CLN 116': 'Asa Norte · CLN 116',
    'Asa Sul — 707/907 Sul': 'Asa Sul · 707/907', 'Qualquer uma': 'Qualquer unidade', 'Pelo convênio': 'Convênio', 'Ainda não sei': 'A definir'
  };
  const write = (k, v) => {
    const b = $(`#fxRows b[data-k="${k}"]`);
    const txt = v || '—';
    b.classList.toggle('is-empty', !v);
    if (b.textContent === txt) return;
    b.textContent = txt;
    b.classList.remove('ink'); void b.offsetWidth;
    if (v) b.classList.add('ink');
  };
  const answered = r => [data.motivo, data.tempo, data.unidade, data.pagamento, data.nome, data.periodo][r - 1];
  const updateRows = () => rows.forEach((li, i) => {
    li.classList.toggle('is-now', i + 1 === step);
    li.classList.toggle('is-done', step > TOTAL || !!answered(i + 1));
  });
  const refreshFicha = () => {
    write('motivo', data.motivo ? data.motivo + (data.regiao ? ` · ${data.eva}/10` : '') : '');
    write('tempo', SHORT[data.tempo] || data.tempo);
    write('unidade', SHORT[data.unidade] || data.unidade);
    const conv = $('#fConv').value.trim();
    write('pagamento', data.pagamento ? (SHORT[data.pagamento] || data.pagamento) + (data.pagamento === 'Pelo convênio' && conv ? ' · ' + conv : '') : '');
    write('nome', data.nome);
    write('periodo', data.periodo);
    updateRows();
  };

  const show = n => {
    step = n;
    steps.forEach(s => s.classList.toggle('is-active', +s.dataset.step === n));
    fx.classList.toggle('is-done', n > TOTAL);
    $('#stepNow').textContent = n > TOTAL ? '✓' : String(n).padStart(2, '0');
    $('#backBtn').classList.toggle('show', n > 1 && n <= TOTAL);
    form.scrollTop = 0;
    updateRows();
    if (n === 5 && !isMobile()) setTimeout(() => $('#fName').focus({ preventScroll: true }), 650);
  };
  rows.forEach((li, i) => li.addEventListener('click', () => { if (step <= TOTAL && li.classList.contains('is-done')) show(i + 1); }));

  const selectOpt = (name, v) => {
    const group = $(`.opts[data-name="${name}"]`);
    $$('.opt', group).forEach(o => o.classList.toggle('is-on', o.dataset.v === v));
    data[name] = v;
    refreshFicha();
  };

  $$('.opts', form).forEach(group => group.addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    const name = group.dataset.name;
    selectOpt(name, o.dataset.v);
    if (name === 'pagamento') {
      const conv = o.hasAttribute('data-conv');
      $('#convField').classList.toggle('show', conv);
      if (conv) { renderConv(); if (!isMobile()) setTimeout(() => $('#fConv').focus({ preventScroll: true }), 250); return; }
      $('#fConv').value = ''; refreshFicha();
    }
    if (name === 'unidade') hotWing(o.dataset.w);
    if (name === 'periodo') { setDial(o.dataset.v); return; }
    const from = step;
    setTimeout(() => { if (step === from) show(from + 1); }, name === 'unidade' ? 700 : 450);
  }));
  $('#backBtn').addEventListener('click', () => show(Math.max(1, step - 1)));

  /* II · linha do tempo */
  const TL = $$('.tline__stop');
  TL.forEach((s, i) => s.style.setProperty('--i', i));
  const TL_TITLE = ['Não sinto dor', 'Há poucos dias', 'Há algumas semanas', 'Há alguns meses', 'Há mais de 6 meses'];
  const TL_MSG = [
    'Prevenir é o melhor tratamento — o Pilates clínico é perfeito para isso.',
    'Dor recente responde rápido quando tratada cedo.',
    'Ainda dá tempo de evitar que ela se torne crônica.',
    'Dor que insiste pede investigação da causa.',
    'Dor crônica tem tratamento — o Método Gentil nasceu para isso.'
  ];
  const tline = $('#tline'), track = $('#tlTrack'), knob = $('#tlKnob'), tlNext = $('.fx__next', stepEl(2));
  const setTime = (i, pct) => {
    i = Math.max(0, Math.min(4, i));
    tline.classList.add('has');
    tline.style.setProperty('--p', (pct == null ? i * 25 : pct) + '%');
    TL.forEach((s, j) => { s.classList.toggle('is-on', j === i); s.classList.toggle('is-past', j <= i); });
    knob.setAttribute('aria-valuenow', i); knob.setAttribute('aria-valuetext', TL_TITLE[i]);
    $('#tlVal').textContent = TL_TITLE[i]; $('#tlMsg').textContent = TL_MSG[i];
    if (data.tempo !== TL[i].dataset.v) { data.tempo = TL[i].dataset.v; refreshFicha(); }
    tlNext.disabled = false;
  };
  const pctAt = x => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (x - r.left) / r.width)); };
  let tDrag = false;
  track.addEventListener('pointerdown', e => {
    e.preventDefault(); tDrag = true; tline.classList.add('is-drag');
    track.setPointerCapture(e.pointerId);
    const p = pctAt(e.clientX); setTime(Math.round(p * 4), p * 100);
  });
  track.addEventListener('pointermove', e => { if (tDrag) { const p = pctAt(e.clientX); setTime(Math.round(p * 4), p * 100); } });
  const endDrag = () => { if (!tDrag) return; tDrag = false; tline.classList.remove('is-drag'); setTime(TL.findIndex(s => s.classList.contains('is-on'))); };
  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);
  tlNext.addEventListener('click', () => show(3));

  /* III · mapa do Plano Piloto */
  const curWing = () => { const on = $('.opts--units .opt.is-on'); return on ? on.dataset.w : ''; };
  const hotWing = w => $$('.pmap__wing, .pmap__pin').forEach(el => el.classList.toggle('is-hot', !!w && w.includes(el.dataset.w)));
  $$('.pmap__wing, .pmap__pin').forEach(el => {
    const w = el.dataset.w, opt = $(`.opts--units .opt[data-w="${w}"]`);
    el.addEventListener('mouseenter', () => { hotWing(w); opt.classList.add('is-hot'); });
    el.addEventListener('mouseleave', () => { hotWing(curWing()); opt.classList.remove('is-hot'); });
    el.addEventListener('click', () => opt.click());
  });
  $$('.opts--units .opt').forEach(o => {
    o.addEventListener('mouseenter', () => hotWing(o.dataset.w));
    o.addEventListener('mouseleave', () => hotWing(curWing()));
  });

  /* IV · convênio */
  const convIn = $('#fConv'), convList = $('#convList');
  const renderConv = () => {
    const q = norm(convIn.value);
    const list = CONV.filter(c => !q || norm(c).includes(q));
    convList.innerHTML = list.length
      ? list.map(c => `<button type="button"${c === convIn.value.trim() ? ' class="is-on"' : ''}>${c}</button>`).join('')
      : '<p>Não encontrou? Sem problema — deixe o nome escrito e a recepção confere para você.</p>';
  };
  convIn.addEventListener('input', () => { renderConv(); refreshFicha(); });
  convList.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; convIn.value = b.textContent; renderConv(); refreshFicha(); });
  $('#convNext').addEventListener('click', () => show(5));

  /* V · contato */
  const nameIn = $('#fName'), phone = $('#fPhone'), greet = $('#greet');
  nameIn.addEventListener('input', () => {
    const f = nameIn.value.trim().split(/\s+/)[0] || '';
    if (f.length < 2) { greet.innerHTML = ''; return; }
    if (!$('em', greet)) greet.innerHTML = '<span>Prazer, <em></em>. Agora, seu WhatsApp:</span>';
    $('em', greet).textContent = f;
  });
  phone.addEventListener('input', () => {
    const d = phone.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    phone.value = out;
  });
  const validContact = () => {
    const name = nameIn.value.trim(), tel = phone.value.replace(/\D/g, ''), err = $('#formErr');
    if (name.length < 2) { err.textContent = 'Digite seu nome, por favor.'; nameIn.focus(); return false; }
    if (tel.length < 10) { err.textContent = 'Digite um WhatsApp válido com DDD.'; phone.focus(); return false; }
    err.textContent = '';
    data.nome = name; refreshFicha();
    return true;
  };
  $('#contactNext').addEventListener('click', () => { if (validContact()) show(6); });

  /* VI · relógio de sol */
  const PERIODS = { 'Manhã': [315, 'para começar o dia leve'], 'Tarde': [45, 'uma pausa no meio do dia'], 'Noite': [135, 'depois do expediente'], 'Sábado': [225, 'no fim de semana'] };
  const dial = $('#dial');
  const pt = (a, r) => { const t = a * Math.PI / 180; return `${(110 + r * Math.sin(t)).toFixed(2)} ${(110 - r * Math.cos(t)).toFixed(2)}`; };
  $('#dialSegs').innerHTML = Object.entries(PERIODS).map(([k, [mid]]) => {
    const a0 = mid - 43, a1 = mid + 43, R = 106, r = 70;
    return `<path class="dial__seg" data-k="${k}" d="M${pt(a0, R)} A${R} ${R} 0 0 1 ${pt(a1, R)} L${pt(a1, r)} A${r} ${r} 0 0 0 ${pt(a0, r)}Z"/>` +
      `<text class="dial__lbl" x="${pt(mid, 88).split(' ')[0]}" y="${(+pt(mid, 88).split(' ')[1] + 3.5).toFixed(2)}">${k}</text>`;
  }).join('');
  const setDial = v => {
    const [mid, sub] = PERIODS[v] || [0, 'um período'];
    dial.dataset.p = v || '';
    $$('.dial__seg', dial).forEach(s => s.classList.toggle('is-on', s.dataset.k === v));
    $('#dialHand').style.setProperty('--a', mid + 'deg');
    $('#dialTxt').textContent = v || 'Escolha';
    $('#dialSub').textContent = sub;
  };
  $$('.dial__seg', dial).forEach(s => s.addEventListener('click', () => $(`.opts--day .opt[data-v="${s.dataset.k}"]`).click()));

  /* abrir / fechar */
  const openModal = pre => {
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lock'); lenis && lenis.stop();
    if (step > TOTAL) resetForm();
    if (pre && typeof pre === 'object') {
      resetForm();
      data.regiao = pre.regiao; data.eva = pre.eva;
      selectOpt('motivo', pre.motivo);
      const i = TL.findIndex(s => s.dataset.v === pre.tempo);
      if (i >= 0) setTime(i);
      show(i >= 0 ? 3 : 2);
      return;
    }
    if (pre) { delete data.regiao; delete data.eva; selectOpt('motivo', pre); show(2); }
  };
  const closeModal = () => {
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lock'); lenis && lenis.start();
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (!t) return;
    e.preventDefault();
    openModal(t.dataset.motivo || null);
  });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));

  // teclado: 1–9 escolhe, Enter avança, setas na linha do tempo, Esc fecha
  addEventListener('keydown', e => {
    if (!modal.classList.contains('is-open')) return;
    if (e.key === 'Escape') { closeModal(); return; }
    if (step > TOTAL) return;
    const t = e.target instanceof Element ? e.target : document.body;
    const s = stepEl(step), inInput = t.matches('input');
    if (e.key === 'Enter') {
      if (t.matches('button, a')) return;
      e.preventDefault();
      if (step === 6) { form.requestSubmit(); return; }
      const nx = $$('.fx__next', s).find(b => b.offsetParent && !b.disabled);
      if (nx) nx.click();
      return;
    }
    if (inInput || e.ctrlKey || e.metaKey || e.altKey) return;
    if (step === 2 && /^[1-5]$/.test(e.key)) { setTime(+e.key - 1); return; }
    if (step === 2 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      e.preventDefault();
      const cur = TL.findIndex(x => x.classList.contains('is-on'));
      setTime((cur < 0 ? -1 : cur) + (e.key === 'ArrowRight' ? 1 : -1));
      return;
    }
    if (/^[1-9]$/.test(e.key)) { const o = $$('.opt', s)[+e.key - 1]; if (o) { e.preventDefault(); o.click(); } }
  });

  /* envio */
  let lastLink = '';
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (step !== 6) return;
    if (!validContact()) { show(5); return; }
    const conv = data.pagamento === 'Pelo convênio' && convIn.value.trim() ? ` (${convIn.value.trim()})` : '';
    const msg = [
      'Olá, Fisio Gentil! 🌿 Vim pelo site e gostaria de agendar uma avaliação.',
      '',
      `*Nome:* ${data.nome}`,
      `*WhatsApp:* ${phone.value}`,
      `*Motivo:* ${data.motivo || '—'}`,
      ...(data.regiao ? [`*Onde dói:* ${data.regiao} — intensidade ${data.eva}/10`] : []),
      `*Há quanto tempo:* ${data.tempo || '—'}`,
      `*Unidade:* ${data.unidade || '—'}`,
      `*Atendimento:* ${(data.pagamento || '—') + conv}`,
      `*Melhor período:* ${data.periodo || 'Qualquer horário'}`
    ].join('\n');
    lastLink = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    $('#waAgain').href = lastLink;
    $('#doneName').textContent = data.nome.split(' ')[0];
    show(7);
    window.open(lastLink, '_blank', 'noopener');
  });

  const resetForm = () => {
    form.reset();
    Object.keys(data).forEach(k => delete data[k]);
    $$('.opt', form).forEach(o => o.classList.remove('is-on', 'is-hot'));
    $('#convField').classList.remove('show');
    tline.classList.remove('has'); tline.style.removeProperty('--p');
    TL.forEach(s => s.classList.remove('is-on', 'is-past'));
    $('#tlVal').textContent = 'Arraste o marcador'; $('#tlMsg').textContent = 'ou toque em um ponto da linha do tempo.';
    tlNext.disabled = true;
    hotWing(''); setDial('');
    greet.innerHTML = ''; $('#formErr').textContent = '';
    misalign();
    step = 1; refreshFicha(); show(1);
  };
  $('#redo').addEventListener('click', resetForm);
  refreshFicha();

  /* refresh after images & fonts */
  window.addEventListener('load', () => hasGSAP && ScrollTrigger.refresh());
  if (document.fonts && hasGSAP) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
