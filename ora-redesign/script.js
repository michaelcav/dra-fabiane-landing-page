(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  const spaces = {
    sombra: { name: 'Sombra', category: 'SAUNA PANORÂMICA', image: 'assets/sauna.jpg', ritual: 'calor', description: 'A natureza faz parte do ritual. O aconchego da madeira encontra uma janela para a paisagem, em um ambiente pensado para desacelerar. Uma inspiração para trazer o silêncio e o horizonte para mais perto.', features: ['Madeira natural', 'Vista para a paisagem', 'Calor e presença'] },
    brasa: { name: 'Brasa', category: 'SAUNA ESSENCIAL', image: 'assets/spa.jpg', ritual: 'calor', description: 'Um encontro com o calor essencial. Madeira, luz âmbar e um desenho que acolhe transformam a pausa em um ritual. Um conceito que valoriza os detalhes e o prazer de estar presente.', features: ['Luz acolhedora', 'Texturas naturais', 'Design essencial'] },
    clareira: { name: 'Clareira', category: 'REFÚGIO INTEGRADO', image: 'assets/hero.jpg', ritual: 'natureza', description: 'O lado de dentro e o lado de fora em equilíbrio. Madeira e vidro aproximam a arquitetura do jardim, criando um convite para respirar mais devagar e viver o seu próprio tempo.', features: ['Integrado à natureza', 'Arquitetura de madeira e vidro', 'Ambiente de pausa'] },
    essencia: { name: 'Essência', category: 'ESPAÇO DE RECONEXÃO', image: 'assets/relax.jpg', ritual: 'reconexao', description: 'Um lugar para a sua pausa. Atmosfera tranquila, luz suave e um cuidado que aparece no que é simples. Uma inspiração para criar momentos de descanso e reconexão na sua própria rotina.', features: ['Luz suave', 'Ambiente acolhedor', 'Um tempo só seu'] }
  };
  const rituals = {
    calor: { name: 'Calor e aconchego', recommendation: 'sombra', hint: 'Seu ponto de partida: uma sauna com o aconchego da madeira.' },
    natureza: { name: 'Conexão com a natureza', recommendation: 'clareira', hint: 'Seu ponto de partida: um refúgio que se abre para a paisagem.' },
    reconexao: { name: 'Um tempo de reconexão', recommendation: 'essencia', hint: 'Seu ponto de partida: um ambiente dedicado ao seu bem-estar.' }
  };

  // Native dialogs provide focus containment, Escape and focus restoration.
  const dialogs = $$('dialog');
  function openDialog(dialog) {
    dialogs.forEach(item => { if (item.open) item.close(); });
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
  }
  dialogs.forEach(dialog => {
    $('[data-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!dialogs.some(item => item.open)) document.body.classList.remove('dialog-open');
    });
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
  });

  const menu = $('.menu-toggle');
  const navigation = $('#main-nav');
  function closeMenu() {
    navigation.classList.remove('is-open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Abrir menu');
  }
  menu.addEventListener('click', () => {
    const expanded = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(expanded));
    menu.setAttribute('aria-label', expanded ? 'Fechar menu' : 'Abrir menu');
    navigation.classList.toggle('is-open', expanded);
  });
  $$('a', navigation).forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  matchMedia('(min-width: 761px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

  // The collection can be explored without opening a contact form.
  let selectedSpace = null;
  $$('[data-space]').forEach(button => button.addEventListener('click', () => {
    selectedSpace = button.dataset.space;
    const space = spaces[selectedSpace];
    $('#space-dialog-title').textContent = space.name;
    $('#detail-category').textContent = space.category;
    $('#detail-description').textContent = space.description;
    $('#detail-photo').src = space.image;
    $('#detail-photo').alt = `${space.name} — ${space.category.toLowerCase()}`;
    $('#detail-features').replaceChildren(...space.features.map(feature => {
      const tag = document.createElement('span');
      tag.textContent = feature;
      return tag;
    }));
    openDialog($('#space-dialog'));
  }));

  $$('.filter').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    $$('.filter').forEach(item => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    let visible = 0;
    $$('.space-card').forEach(card => {
      const matches = filter === 'all' || card.dataset.category.split(' ').includes(filter);
      card.hidden = !matches;
      if (matches) {
        card.classList.add('is-visible');
        if (!reduce.matches) card.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 500, easing: 'cubic-bezier(.19,1,.22,1)', delay: visible * 65, fill: 'backwards' });
        visible++;
      }
    });
    $('.space-grid').classList.toggle('is-filtered', filter !== 'all');
    $('#collection-count').textContent = `${visible} ${visible === 1 ? 'conceito para explorar' : 'conceitos para explorar'}`;
  }));

  let selectedRitual = 'calor';
  $$('.ritual-option').forEach(button => button.addEventListener('click', () => {
    selectedRitual = button.dataset.ritual;
    $$('.ritual-option').forEach(item => {
      item.classList.toggle('selected', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    $('#ritual-hint').textContent = rituals[selectedRitual].hint;
  }));

  const materials = {
    madeira: { number: '01 — TEXTURA QUE ACOLHE', name: 'Aconchego por natureza.', description: 'Veios únicos, toque vivo e o perfume do natural. A madeira traz o calor e a personalidade que transformam um ambiente em refúgio.', image: 'assets/steam.jpg', alt: 'Texturas e veios da madeira em uma sauna de luz natural', label: 'MADEIRA / O TOQUE DO ESSENCIAL' },
    pedra: { number: '02 — O EQUILÍBRIO DO NATURAL', name: 'Força que traz equilíbrio.', description: 'Texturas orgânicas e a presença do mineral. A pedra encontra a madeira em um contraste que valoriza a matéria e o prazer das coisas simples.', image: 'assets/sauna-detail.jpg', alt: 'Pedras naturais no aquecedor de uma sauna contemporânea', label: 'PEDRA / A PRESENÇA DA MATÉRIA' },
    luz: { number: '03 — ATMOSFERA QUE ABRAÇA', name: 'Um novo olhar para a pausa.', description: 'A luz revela as texturas, desenha os volumes e muda a maneira como um lugar é sentido. Suave e acolhedora, ela dá o tom do seu próximo ritual.', image: 'assets/spa.jpg', alt: 'Iluminação âmbar destacando os materiais de uma sauna', label: 'LUZ / O DESENHO DA ATMOSFERA' }
  };
  let materialRequest = 0;
  async function activateMaterial(tab, focus = false) {
    const request = ++materialRequest;
    const material = materials[tab.dataset.material];
    $$('[data-material]').forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    });
    if (focus) tab.focus();
    $('#material-panel').setAttribute('aria-labelledby', tab.id);
    $('#material-number').textContent = material.number;
    $('#material-name').textContent = material.name;
    $('#material-description').textContent = material.description;
    $('#material-image-label').textContent = material.label;
    const preload = new Image();
    preload.src = material.image;
    try { await preload.decode(); } catch { return; }
    if (request !== materialRequest) return;
    const image = $('#material-photo');
    image.src = material.image;
    image.alt = material.alt;
    if (!reduce.matches) image.animate([{ opacity: .3, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 650, easing: 'cubic-bezier(.19,1,.22,1)' });
  }
  const tabs = $$('[data-material]');
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateMaterial(tab));
    tab.addEventListener('keydown', event => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      activateMaterial(tabs[next], true);
    });
  });

  // The concept builder stays in memory and produces a real downloadable brief.
  const form = $('#concept-form');
  form.noValidate = true;
  const state = { step: 0, inspiration: null, completed: false, download: '' };
  const headings = [
    ['O que você<br>quer <em>sentir?</em>', 'Escolha a experiência que mais combina com o seu momento.'],
    ['Onde o seu<br>ritual <em>acontece?</em>', 'Pense no lugar que você gostaria de transformar.'],
    ['Agora, um pouco<br>mais de <em>você.</em>', 'Dê um toque pessoal à ideia. O próximo capítulo é seu.']
  ];
  function selection(name) { return $(`input[name="${name}"]:checked`, form)?.value || ''; }
  function recommendation() {
    const ritual = selection('ritual');
    return state.inspiration && spaces[state.inspiration].ritual === ritual ? spaces[state.inspiration] : spaces[rituals[ritual].recommendation];
  }
  function renderStep(focus = false) {
    $$('.wizard-step').forEach((step, index) => { step.hidden = index !== state.step; });
    $('#step-label').textContent = `PASSO 0${state.step + 1} DE 03`;
    $('#wizard-progress').style.width = `${(state.step + 1) / 3 * 100}%`;
    $('#concept-title').innerHTML = headings[state.step][0];
    $('#step-description').textContent = headings[state.step][1];
    $('#wizard-back').hidden = state.step === 0;
    $('#wizard-next').innerHTML = `${state.step === 2 ? 'Criar meu conceito' : 'Continuar'} <svg><use href="#${state.step === 2 ? 'diagonal' : 'arrow'}"/></svg>`;
    $('#form-error').textContent = '';
    if (state.step === 2) {
      const preview = $('#concept-preview');
      preview.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = 'O seu ponto de partida: ';
      preview.append(strong, document.createTextNode(`${rituals[selection('ritual')].name} · ${selection('place')}. Inspiração: ${recommendation().name}.`));
    }
    $('#concept-dialog').scrollTop = 0;
    if (focus) {
      $('#concept-title').tabIndex = -1;
      $('#concept-title').focus({ preventScroll: true });
    }
  }
  function resetConcept() {
    form.reset();
    $('#concept-name').removeAttribute('aria-invalid');
    $('#concept-name').removeAttribute('aria-describedby');
    state.step = 0;
    state.completed = false;
    state.inspiration = null;
    state.download = '';
    $('#concept-flow').hidden = false;
    $('#concept-success').hidden = true;
    $('#concept-dialog').setAttribute('aria-labelledby', 'concept-title');
  }
  function openConcept(ritual = null, inspiration = null) {
    if (state.completed || ritual || inspiration) resetConcept();
    if (ritual) $(`input[name="ritual"][value="${ritual}"]`, form).checked = true;
    state.inspiration = inspiration || state.inspiration;
    renderStep();
    closeMenu();
    openDialog($('#concept-dialog'));
  }
  $$('[data-configure]').forEach(button => button.addEventListener('click', () => openConcept()));
  $('#ritual-configure').addEventListener('click', () => openConcept(selectedRitual));
  $('#detail-configure').addEventListener('click', () => openConcept(spaces[selectedSpace].ritual, selectedSpace));
  $('#wizard-back').addEventListener('click', () => { state.step = Math.max(0, state.step - 1); renderStep(true); });
  function advanceStep() {
    if (state.step === 0 && !selection('ritual')) {
      $('#form-error').textContent = 'Escolha o ritual que mais combina com você.';
      $('input[name="ritual"]', form).focus();
      return;
    }
    if (state.step === 1 && !selection('place')) {
      $('#form-error').textContent = 'Escolha onde você imagina seu novo espaço.';
      $('input[name="place"]', form).focus();
      return;
    }
    if (state.step < 2) { state.step++; renderStep(true); return; }
    const name = $('#concept-name').value.trim();
    if (!name) {
      $('#form-error').textContent = 'Conte seu primeiro nome para personalizar o conceito.';
      $('#concept-name').setAttribute('aria-invalid', 'true');
      $('#concept-name').setAttribute('aria-describedby', 'form-error');
      $('#concept-name').focus();
      return;
    }
    const ritual = rituals[selection('ritual')].name;
    const place = selection('place');
    const note = $('#concept-note').value.trim();
    const inspiration = recommendation().name;
    state.download = `ORA — MEU CONCEITO DE BEM-ESTAR\n\nUm espaço para ${name}\n\nRitual: ${ritual}\nAmbiente: ${place}\nInspiração: ${inspiration}\n\nO que faz esse espaço ser meu:\n${note || 'Ainda estou descobrindo as possibilidades.'}\n\nNatureza, arquitetura e o seu tempo.\n\nEste é um resumo de inspiração criado em uma experiência demonstrativa. Não é uma proposta comercial. Nenhuma solicitação foi enviada.\n`;
    $('#success-message').textContent = `${name}, o seu conceito une ${ritual.toLowerCase()} e um novo olhar para o seu espaço. Guarde essa ideia e continue imaginando, no seu tempo.`;
    $('#success-summary').replaceChildren(...[['Seu ritual', ritual], ['Seu ambiente', place], ['Sua inspiração', inspiration]].map(([label, value]) => {
      const row = document.createElement('div');
      const key = document.createElement('span');
      const text = document.createElement('span');
      key.textContent = label;
      text.textContent = value;
      row.append(key, text);
      return row;
    }));
    if (note) {
      const paragraph = document.createElement('p');
      paragraph.textContent = note;
      $('#success-summary').append(paragraph);
    }
    state.completed = true;
    $('#concept-flow').hidden = true;
    $('#concept-success').hidden = false;
    $('#concept-dialog').setAttribute('aria-labelledby', 'success-title');
    $('#concept-dialog').scrollTop = 0;
    $('#download-concept').focus({ preventScroll: true });
  }
  $('#wizard-next').addEventListener('click', advanceStep);
  form.addEventListener('submit', event => { event.preventDefault(); advanceStep(); });
  form.addEventListener('change', () => { $('#form-error').textContent = ''; });
  $('#concept-name').addEventListener('input', event => {
    event.target.removeAttribute('aria-invalid');
    event.target.removeAttribute('aria-describedby');
    $('#form-error').textContent = '';
  });
  $('#download-concept').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob(['\uFEFF' + state.download], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'meu-conceito-ora.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('#restart-concept').addEventListener('click', () => { resetConcept(); renderStep(true); });
  $('#privacy-button').addEventListener('click', () => openDialog($('#privacy-dialog')));
  $('#year').textContent = new Date().getFullYear();

  const pauseMotion = document.createElement('button');
  pauseMotion.className = 'ribbon-toggle';
  pauseMotion.textContent = 'Ⅱ';
  pauseMotion.setAttribute('aria-label', 'Pausar movimento contínuo');
  pauseMotion.setAttribute('aria-pressed', 'false');
  pauseMotion.title = 'Pausar movimento contínuo';
  $('.brand-ribbon').append(pauseMotion);
  pauseMotion.addEventListener('click', () => {
    const paused = document.documentElement.classList.toggle('motion-paused');
    pauseMotion.setAttribute('aria-pressed', String(paused));
    pauseMotion.setAttribute('aria-label', paused ? 'Retomar movimento contínuo' : 'Pausar movimento contínuo');
    pauseMotion.title = paused ? 'Retomar movimento contínuo' : 'Pausar movimento contínuo';
    pauseMotion.textContent = paused ? '▷' : 'Ⅱ';
  });

  // Scroll rendering is batched once per frame; mouse wheels stay native.
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const revealItems = $$('.reveal');
  const parallaxFrames = $$('.parallax-frame');
  const scenes = new Set();
  const navSections = $$('main section[id]').filter(section => $(`a[href="#${section.id}"]`, navigation));
  let frame = 0;
  let observer;
  let sceneObserver;
  function renderScroll() {
    frame = 0;
    $('.site-header').classList.toggle('is-scrolled', scrollY > 30);
    if (!reduce.matches) {
      const viewport = innerHeight;
      progress.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - viewport))})`;
      scenes.forEach(scene => {
        const rect = scene.getBoundingClientRect();
        const position = Math.max(-.4, Math.min(.4, (viewport / 2 - rect.top - rect.height / 2) / (viewport + rect.height)));
        scene.style.setProperty('--parallax-y', `${(position * (finePointer.matches ? 75 : 40)).toFixed(2)}px`);
      });
    }
    let current = null;
    navSections.forEach(section => { if (section.getBoundingClientRect().top < 220) current = section.id; });
    $$('a', navigation).forEach(link => {
      if (link.getAttribute('href') === `#${current}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function scheduleScroll() { if (!frame) frame = requestAnimationFrame(renderScroll); }
  function configureMotion() {
    observer?.disconnect();
    sceneObserver?.disconnect();
    scenes.clear();
    const enabled = !reduce.matches && 'IntersectionObserver' in window;
    document.documentElement.classList.toggle('has-motion', enabled);
    if (!enabled) {
      revealItems.forEach(item => item.classList.add('is-visible'));
      parallaxFrames.forEach(item => item.style.removeProperty('--parallax-y'));
      $$('.button').forEach(item => {
        item.style.removeProperty('--magnet-x');
        item.style.removeProperty('--magnet-y');
      });
      return;
    }
    revealItems.forEach(item => {
      if (item.parentElement.matches('.process-grid, .space-grid')) {
        item.style.setProperty('--delay', `${([...item.parentElement.children].indexOf(item) % 2) * 100}ms`);
      }
    });
    observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px -4% 0px' });
    revealItems.forEach(item => { if (!item.classList.contains('is-visible')) observer.observe(item); });
    sceneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) scenes.add(entry.target); else scenes.delete(entry.target); });
      scheduleScroll();
    }, { rootMargin: '80px 0px' });
    parallaxFrames.forEach(item => sceneObserver.observe(item));
    scheduleScroll();
  }
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  document.addEventListener('load', scheduleScroll, true);
  document.addEventListener('focusin', event => event.target.closest('.reveal')?.classList.add('is-visible'));
  reduce.addEventListener('change', configureMotion);
  $$('.button').forEach(button => {
    button.addEventListener('pointermove', event => {
      if (reduce.matches || !finePointer.matches || event.pointerType === 'touch') return;
      const rect = button.getBoundingClientRect();
      button.style.setProperty('--magnet-x', `${Math.max(-4, Math.min(4, (event.clientX - rect.left - rect.width / 2) * .08))}px`);
      button.style.setProperty('--magnet-y', `${Math.max(-3, Math.min(3, (event.clientY - rect.top - rect.height / 2) * .1))}px`);
    }, { passive: true });
    button.addEventListener('pointerleave', () => { button.style.setProperty('--magnet-x', '0px'); button.style.setProperty('--magnet-y', '0px'); });
  });
  configureMotion();
})();
