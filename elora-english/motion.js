(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const root = document.documentElement;
  const select = selector => [...document.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let cleanup = () => {};

  // Keep the original heading semantics and emphasis while animating each word.
  function prepareHeading(heading) {
    if (heading.classList.contains('motion-title')) return;
    const label = heading.innerText.replace(/\s+/g, ' ').trim();
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    let wordIndex = 0;
    nodes.forEach(node => {
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).filter(Boolean).forEach(part => {
        if (/^\s+$/.test(part)) {
          fragment.append(document.createTextNode(part));
          return;
        }
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'motion-word';
        mask.setAttribute('aria-hidden', 'true');
        word.className = 'motion-word-inner';
        word.textContent = part;
        word.style.setProperty('--word-delay', `${Math.min(wordIndex++, 14) * 32}ms`);
        mask.append(word);
        fragment.append(mask);
      });
      node.replaceWith(fragment);
    });
    heading.setAttribute('aria-label', label);
    heading.classList.add('motion-title');
  }

  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);

  function startMotion() {
    if (reducedMotion.matches || !('IntersectionObserver' in window)) return () => {};

    const removers = [];
    const listen = (target, type, callback, options) => {
      target.addEventListener(type, callback, options);
      removers.push(() => target.removeEventListener(type, callback, options));
    };
    const titles = select('main h1, main h2');
    titles.forEach(prepareHeading);

    const revealElements = select([
      '.retreat-photo', '.retreat-copy', '.values-strip > div',
      '.story-photo', '.story-copy > p', '.story-principles > div',
      '.section-heading > p', '.gallery-heading-right', '.philosophy-card',
      '.collection-tile', '.commitment-copy > p', '.commitment-values > div',
      '.commitment-seals', '.commitment-photo', '.gallery-track',
      '.testimonial-intro > p', '.testimonial-signature', '.quote-card',
      '.closing-copy > p', '.closing-actions', '.footer-top > div', '.footer-large'
    ].join(','));
    const staggerGroups = new Set(['philosophy-grid', 'collection-grid', 'quote-grid', 'values-strip', 'story-principles', 'commitment-values', 'footer-top']);
    revealElements.forEach(element => {
      element.classList.add('motion-reveal');
      const group = element.parentElement;
      const stagger = [...group.classList].some(name => staggerGroups.has(name));
      const index = stagger ? [...group.children].indexOf(element) : 0;
      element.style.setProperty('--reveal-delay', `${Math.min(index, 3) * 90}ms`);
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
    [...titles, ...revealElements].forEach(element => {
      element.classList.remove('is-visible');
      observer.observe(element);
    });

    // Parallax follows native scrolling: no wheel interception or scroll hijack.
    const scenes = select('.hero, .retreat-photo, .story-photo, .commitment-photo, .closing');
    scenes.forEach(scene => scene.classList.add('motion-parallax'));
    const visibleScenes = new Set();
    const sceneObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) visibleScenes.add(entry.target);
        else visibleScenes.delete(entry.target);
      });
      scheduleFrame();
    }, { rootMargin: '100px 0px' });

    let frame = 0;
    let pointerFrame = 0;
    const hero = document.querySelector('.hero');
    function renderScroll() {
      frame = 0;
      const viewport = window.innerHeight;
      const scrollRange = Math.max(1, root.scrollHeight - viewport);
      const scrollProgress = clamp(window.scrollY / scrollRange, 0, 1);
      progress.style.transform = `scaleX(${scrollProgress})`;
      visibleScenes.forEach(scene => {
        const rect = scene.getBoundingClientRect();
        const position = (viewport / 2 - rect.top - rect.height / 2) / (viewport + rect.height);
        const travel = scene === hero ? 100 : finePointer.matches ? 70 : 36;
        scene.style.setProperty('--parallax-y', `${(clamp(position, -.35, .35) * travel).toFixed(2)}px`);
      });
      const flower = document.querySelector('.closing-flower');
      if (flower) flower.style.setProperty('--flower-turn', `${15 + scrollProgress * 160}deg`);
    }
    function scheduleFrame() {
      if (!frame) frame = window.requestAnimationFrame(renderScroll);
    }
    scenes.forEach(scene => sceneObserver.observe(scene));
    listen(window, 'scroll', scheduleFrame, { passive: true });
    listen(window, 'resize', scheduleFrame, { passive: true });
    listen(document, 'load', scheduleFrame, true);
    listen(document, 'visibilitychange', () => {
      if (!document.hidden) scheduleFrame();
    });
    listen(document, 'focusin', event => {
      event.target.closest('.motion-reveal')?.classList.add('is-visible');
    });

    // One animation frame batches pointer work for cards and magnetic buttons.
    const pendingPointer = new Map();
    function queuePointer(element, values) {
      pendingPointer.set(element, values);
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
        pendingPointer.forEach((properties, target) => {
          Object.entries(properties).forEach(([key, value]) => target.style.setProperty(key, value));
        });
        pendingPointer.clear();
        pointerFrame = 0;
      });
    }

    const hoverCards = select('.collection-tile, .philosophy-card, .quote-card');
    hoverCards.forEach(card => {
      card.classList.add('motion-card');
      listen(card, 'pointermove', event => {
        if (!finePointer.matches || event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
        queuePointer(card, {
          '--light-x': `${(x * 100).toFixed(1)}%`,
          '--light-y': `${(y * 100).toFixed(1)}%`,
          '--tilt-x': `${((0.5 - y) * 3).toFixed(2)}deg`,
          '--tilt-y': `${((x - 0.5) * 3).toFixed(2)}deg`
        });
      }, { passive: true });
      listen(card, 'pointerleave', () => queuePointer(card, { '--tilt-x': '0deg', '--tilt-y': '0deg' }));
    });

    const magneticButtons = select('.button, .circle-button');
    magneticButtons.forEach(button => {
      button.classList.add('motion-magnetic');
      listen(button, 'pointermove', event => {
        if (!finePointer.matches || event.pointerType === 'touch') return;
        const rect = button.getBoundingClientRect();
        queuePointer(button, {
          '--magnet-x': `${clamp((event.clientX - rect.left - rect.width / 2) * 0.1, -5, 5).toFixed(2)}px`,
          '--magnet-y': `${clamp((event.clientY - rect.top - rect.height / 2) * 0.15, -4, 4).toFixed(2)}px`
        });
      }, { passive: true });
      listen(button, 'pointerleave', () => queuePointer(button, { '--magnet-x': '0px', '--magnet-y': '0px' }));
      listen(button, 'blur', () => queuePointer(button, { '--magnet-x': '0px', '--magnet-y': '0px' }));
    });

    listen(hero, 'pointermove', event => {
      if (!finePointer.matches || event.pointerType === 'touch') return;
      const rect = hero.getBoundingClientRect();
      queuePointer(hero, {
        '--pointer-x': `${((event.clientX - rect.left - rect.width / 2) * 0.009).toFixed(2)}px`,
        '--pointer-y': `${((event.clientY - rect.top - rect.height / 2) * 0.009).toFixed(2)}px`
      });
    }, { passive: true });
    listen(hero, 'pointerleave', () => queuePointer(hero, { '--pointer-x': '0px', '--pointer-y': '0px' }));

    root.classList.add('motion-ready');
    scheduleFrame();

    return () => {
      root.classList.remove('motion-ready');
      observer.disconnect();
      sceneObserver.disconnect();
      removers.forEach(remove => remove());
      cancelAnimationFrame(frame);
      cancelAnimationFrame(pointerFrame);
      pendingPointer.clear();
      progress.style.transform = 'scaleX(0)';
      [...hoverCards, ...magneticButtons, ...scenes].forEach(element => {
        ['--tilt-x', '--tilt-y', '--magnet-x', '--magnet-y', '--pointer-x', '--pointer-y', '--parallax-y'].forEach(property => element.style.removeProperty(property));
      });
    };
  }

  cleanup = startMotion();
  reducedMotion.addEventListener('change', () => {
    cleanup();
    cleanup = startMotion();
  });
})();
