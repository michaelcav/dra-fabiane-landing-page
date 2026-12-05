(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#navigation');
  function closeMenu() { menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Abrir menu'); nav.classList.remove('open'); }
  menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); nav.classList.toggle('open', open); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); if (nav.contains(document.activeElement)) menu.focus(); } });
  window.matchMedia('(min-width: 1025px)').addEventListener('change', closeMenu);
  document.querySelectorAll('.whatsapp').forEach(a => { const subject = a.dataset.treatment; const message = subject ? `Olá, Dra. Fabiane! Vi seu site e gostaria de saber mais sobre ${subject} e agendar uma avaliação.` : 'Olá, Dra. Fabiane! Vi seu site e gostaria de agendar uma consulta de avaliação.'; a.href = `https://wa.me/5548988581763?text=${encodeURIComponent(message)}`; a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  document.querySelector('#year').textContent = new Date().getFullYear();

  const procedureTabs = Array.from(document.querySelectorAll('[data-procedure]'));
  const comparisonSlides = Array.from(document.querySelectorAll('.comparison-slide'));
  const comparisonTrack = document.querySelector('.comparison-track');
  let carouselTrigger;
  let carouselTween;
  let activeCategory = -1;
  let caseEntrance;
  function updateProcedure(index) {
    document.querySelector('.case-prev').disabled = index === 0;
    document.querySelector('.case-next').disabled = index === comparisonSlides.length - 1;
    const category = index;
    procedureTabs.forEach((tab, i) => { tab.setAttribute('aria-selected', String(i === category)); tab.tabIndex = i === category ? 0 : -1; });
    comparisonSlides.forEach((slide, i) => { slide.setAttribute('aria-hidden', String(i !== index)); slide.inert = i !== index; });
    document.querySelector('.results-progress span').style.width = ((index + 1) / comparisonSlides.length * 100) + '%';
    if (activeCategory !== index && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (caseEntrance) caseEntrance.kill();
      const cards = comparisonSlides[index].querySelectorAll('.result-case');
      caseEntrance = gsap.timeline().fromTo(cards, { y: 28, opacity: .35, rotationY: -5 }, { y: 0, opacity: 1, rotationY: 0, stagger: .1, duration: .8, ease: 'power3.out' }).fromTo(comparisonSlides[index].querySelectorAll('.case-comparison'), { '--split': '72%' }, { '--split': '50%', duration: 1.2, stagger: .12, ease: 'power2.inOut' }, .1);
    }
    activeCategory = index;
    document.querySelector('.results-count').textContent = String(index + 1).padStart(2, '0') + ' / ' + String(comparisonSlides.length).padStart(2, '0');
  }
  function selectProcedure(category) { selectCase(category); }
  function selectCase(index) {
    updateProcedure(index);
    if (carouselTrigger) {
      window.scrollTo({ top: carouselTrigger.start + (carouselTrigger.end - carouselTrigger.start) * index / (comparisonSlides.length - 1), behavior: 'instant' });
    } else if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (carouselTween) carouselTween.kill();
      carouselTween = gsap.to(comparisonTrack, { xPercent: -100 * index, duration: .6, ease: 'power2.inOut' });
    } else { comparisonTrack.style.transform = 'translateX(' + (-100 * index) + '%)'; }
  }
  document.querySelector('.case-prev').addEventListener('click', () => selectCase(Math.max(0, comparisonSlides.findIndex(slide => !slide.inert) - 1)));
  document.querySelector('.case-next').addEventListener('click', () => selectCase(Math.min(comparisonSlides.length - 1, comparisonSlides.findIndex(slide => !slide.inert) + 1)));
  procedureTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectProcedure(index));
    tab.addEventListener('keydown', event => {
      let next;
      if(event.key === 'ArrowRight') next = (index + 1) % procedureTabs.length;
      if(event.key === 'ArrowLeft') next = (index + procedureTabs.length - 1) % procedureTabs.length;
      if(event.key === 'Home') next = 0;
      if(event.key === 'End') next = procedureTabs.length - 1;
      if(next !== undefined) {event.preventDefault();procedureTabs[next].focus();selectProcedure(next);}
    });
  });

  document.querySelectorAll('.case-range').forEach(input => {
    input.addEventListener('input', () => {
      const surface = input.closest('.case-comparison');
      if (window.gsap) gsap.killTweensOf(surface);
      surface.style.setProperty('--split', input.value + '%');
    });
  });

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference) and (min-height: 650px)', () => {
    const section = document.querySelector('.results-section');
    section.classList.add('is-scroll-carousel');
    gsap.set(comparisonTrack, { xPercent: 0 });
    updateProcedure(0);
    const animation = gsap.to(comparisonTrack, {
      xPercent: -100 * (comparisonSlides.length - 1), ease: 'none',
      scrollTrigger: {
        id: 'results-carousel', trigger: section, start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * .85 * (comparisonSlides.length - 1)),
        pin: true, scrub: .65, anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => updateProcedure(Math.round(self.progress * (comparisonSlides.length - 1)))
      }
    });
    carouselTrigger = animation.scrollTrigger;
    return () => { carouselTrigger = null; section.classList.remove('is-scroll-carousel'); updateProcedure(0); comparisonTrack.style.transform = ''; };
  });
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({ defaults: { ease: 'power3.out', duration: 1.15 } })
      .from('.hero-in', { y: 35, autoAlpha: 0, stagger: .14 }, .1)
      .from('.hero-photo', { y: 25, autoAlpha: 0, duration: 1.3 }, .15)
      .from('.hero-image-layer', { autoAlpha: 0, y: 18, stagger: .14, duration: 1.2 }, .25);
    gsap.to('.hero-ambient span:first-child', { xPercent: 18, yPercent: 12, scale: 1.12, duration: 12, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.hero-ambient span:last-child', { xPercent: -16, yPercent: -10, scale: 1.15, duration: 15, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.utils.toArray('.reveal').forEach(el => { gsap.from(el, { scrollTrigger: { trigger: el, start: 'top 91%', once: true }, autoAlpha: 0, y: 32, duration: .9, ease: 'power2.out' }); });



    gsap.from('.services-heading h2', { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: '.services-heading', start: 'top 90%', once: true} });
    gsap.utils.toArray('.service-card').forEach((card, index) => {
      const photo = card.querySelector('.service-photo');
      const copy = card.querySelector('.service-copy');
      gsap.timeline({scrollTrigger:{trigger:card,start:'top 87%',once:true}})
        .from(card, {y:50, autoAlpha:0, duration:.8, ease:'power3.out'})
        .from(photo, {clipPath:index % 2 ? 'inset(0 0 0 100%)':'inset(0 100% 0 0)', duration:.9, ease:'power3.inOut'}, .15)
        .from(copy.children, {y:17, autoAlpha:0, duration:.65, stagger:.08, ease:'power2.out'}, .35)
        .from(card.querySelectorAll('.service-benefits li'), {x:12, autoAlpha:0, duration:.45, stagger:.09}, .7);
      gsap.fromTo(card.querySelector('.service-progress'), {scaleY:0}, {scaleY:1,ease:'none',scrollTrigger:{trigger:card,start:'top 75%',end:'bottom 45%',scrub:.6}});
    });

    gsap.timeline({scrollTrigger:{trigger:'.profile-layout',start:'top 84%',once:true}})
      .from('.profile-backdrop', {autoAlpha:0, x:35, duration:1, ease:'power3.out'})
      .from('.profile-photo', {clipPath:'inset(0 0 100% 0)', y:20, duration:1.1, ease:'power3.inOut'}, .15)
      .from('.profile-copy > *', {autoAlpha:0, y:20, stagger:.09, duration:.7, ease:'power2.out'}, .35)
      .from('.profile-seal', {scale:.75, autoAlpha:0, duration:.7, ease:'power2.out'}, .8);
    gsap.to('.profile-seal svg', {rotation:360,duration:45,repeat:-1,ease:'none',scrollTrigger:{trigger:'.doctor-profile',start:'top bottom',end:'bottom top',toggleActions:'play pause resume pause'}});
    gsap.fromTo('.profile-signature', {xPercent:4}, {xPercent:-4,ease:'none',scrollTrigger:{trigger:'.doctor-profile',start:'top bottom',end:'bottom top',scrub:1}});

    gsap.timeline({scrollTrigger:{trigger:'.reviews-heading',start:'top 85%',once:true}})
      .from('.reviews-emblem', {scale:.7,autoAlpha:0,duration:.65,ease:'power2.out'})
      .from('.reviews-heading > :not(.reviews-emblem)', {y:22,autoAlpha:0,stagger:.09,duration:.75,ease:'power2.out'},.15);
    gsap.from('.review-loop-run', {y:40,autoAlpha:0,rotationX:4,duration:.9,stagger:.14,ease:'power3.out',scrollTrigger:{trigger:'.reviews-carousel',start:'top 85%',once:true}});
    gsap.from('.reviews-welcome > :not(.welcome-top-shape):not(.welcome-chevron)', {y:25,autoAlpha:0,duration:.85,stagger:.1,ease:'power2.out',scrollTrigger:{trigger:'.reviews-welcome',start:'top 83%',once:true}});

    gsap.fromTo('.journey-network', {'--journey-progress':0}, {'--journey-progress':1,ease:'none',scrollTrigger:{trigger:'.journey-network',start:'top 80%',end:'bottom 50%',scrub:.7}});
    gsap.utils.toArray('.journey-node-icon svg').forEach((icon,index)=>{
      gsap.to(icon,{y:-3,rotation:index===1?3:-3,duration:2.2+index*.3,repeat:-1,yoyo:true,ease:'sine.inOut',scrollTrigger:{trigger:'.journey-network',start:'top bottom',end:'bottom top',toggleActions:'play pause resume pause'}});
    });
    gsap.utils.toArray('.journey-node').forEach((node,index)=>{
      gsap.timeline({scrollTrigger:{trigger:node,start:'top 84%',once:true},delay:window.innerWidth>760?index*.18:0})
        .from(node.querySelector('.journey-node-icon'),{scale:.65,autoAlpha:0,duration:.7,ease:'back.out(1.4)'})
        .from(node.querySelector('.journey-node-copy'),{y:20,autoAlpha:0,duration:.7,ease:'power2.out'},.2);
    });
    gsap.utils.toArray('.method-item').forEach((item, index) => {
      const ring = item.querySelector('.method-ring circle');
      const lines = item.querySelectorAll('.method-strokes path, .method-strokes rect');
      [ring, ...lines].forEach(path => { const length = path.getTotalLength(); gsap.set(path, { strokeDasharray: length, strokeDashoffset: length }); });
      gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 86%', once: true }, delay: index * .12 })
        .from(item, { autoAlpha: 0, y: 20, duration: .7, ease: 'power2.out' })
        .to(ring, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, .1)
        .to(lines, { strokeDashoffset: 0, stagger: .09, duration: .6, ease: 'power2.out' }, .35);
      gsap.to(item.querySelector('.method-orbit'), { rotation: index % 2 ? -360 : 360, duration: 24 + index * 4, repeat: -1, ease: 'none', scrollTrigger: { trigger: '.care-method', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });
      gsap.to(item.querySelector('.icon-accent'), { opacity: .35, duration: 1.7, repeat: -1, yoyo: true, ease: 'sine.inOut', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' } });
    });
    if (window.matchMedia('(min-width: 761px)').matches) {
      gsap.to('.hero-photo', { y: -22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    }
  });
})();
