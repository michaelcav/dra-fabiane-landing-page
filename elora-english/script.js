'use strict';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const spaces = {
  refugio: { title: 'The Auren Retreat', image: 'assets/spa.jpg', description: 'Your own world of quiet. Natural textures, warm light, and thoughtfully designed spaces come together to create a place to slow down. An inspiration for a retreat that feels like you.', features: ['Personalized design', 'Natural materials', 'Wellness all around'], type: 'The Complete Retreat' },
  sauna: { title: 'Woodland Sauna', image: 'assets/steam.jpg', description: 'The warmth of timber and the pleasure of a timeless ritual. Comfortable benches, clean lines, and an atmosphere that invites you to leave the day outside. Imagine the possibilities for your own space.', features: ['Natural timber', 'Indoor setting', 'Timeless style'], type: 'Woodland Sauna' },
  ritual: { title: 'Wellness Rituals', image: 'assets/relax.jpg', description: 'Some moments bring us back to ourselves. Imagine a corner dedicated to your pause, with soft light, welcoming materials, and room to breathe. Your own rhythm is the starting point.', features: ['Time for yourself', 'Considered comfort', 'A welcoming atmosphere'], type: 'The Complete Retreat' },
  natureza: { title: 'Into the Wild', image: 'assets/forest.jpg', description: 'A space in conversation with its landscape. The sound of trees, the changing light, and the beauty of natural materials make every pause feel different. An inspiration for your open-air escape.', features: ['Connected to the landscape', 'Natural materials', 'Purposeful design'], type: 'Still exploring' },
  detalhes: { title: 'Warmth in the Details', image: 'assets/sauna-detail.jpg', description: 'Textures, joinery, and light. Small details give a space its character. Explore the beauty of a contemporary sauna and imagine the finishes that feel right for you.', features: ['Natural finishes', 'Contemporary design', 'Thoughtful details'], type: 'Woodland Sauna' },
  panorama: { title: 'Panoramic Sauna', image: 'assets/sauna.jpg', description: 'A new perspective on your daily ritual. Nature comes in through the window and meets the warmth of timber. An inviting space where the landscape becomes part of the experience.', features: ['A view of nature', 'Natural timber', 'Contemporary style'], type: 'Panoramic Sauna' }
};

const dialogs = $$('dialog');
function openDialog(dialog) {
  dialogs.forEach(item => { if (item.open) item.close(); });
  dialog.showModal();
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
const nav = $('#main-nav');
function closeMenu() {
  nav.classList.remove('is-open');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open menu');
}
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  nav.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
$$('a[href^="#"]', nav).forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
window.matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });

let selectedSpace = null;
$$('[data-space]').forEach(button => button.addEventListener('click', () => {
  selectedSpace = spaces[button.dataset.space];
  $('#space-title').textContent = selectedSpace.title;
  $('#space-description').textContent = selectedSpace.description;
  $('#space-image').src = selectedSpace.image;
  $('#space-image').alt = selectedSpace.title;
  $('#space-features').replaceChildren(...selectedSpace.features.map(feature => {
    const tag = document.createElement('span');
    tag.textContent = feature;
    return tag;
  }));
  openDialog($('#space-dialog'));
}));

function openBooking(type) {
  if (type) $('#space-type').value = type;
  closeMenu();
  openDialog($('#booking-dialog'));
}
$$('[data-book]').forEach(button => button.addEventListener('click', () => openBooking()));
$('#space-book').addEventListener('click', () => openBooking(selectedSpace?.type));

const infoContent = {
  privacy: { title: 'Your privacy.', content: '<p>This concept website does not use tracking tools, analytics cookies, or browser storage for your form information.</p><p>Your details are used only during your visit to create a retreat brief you can download. Nothing is sent to a server.</p><p>Images and fonts are included locally with the website.</p>' },
  about: { title: 'Designed to inspire.', content: '<p>Auren is an independent English-language concept website based on the supplied visual reference, with a new name and logo. The spaces and photographs are illustrative.</p><p>This is a design demonstration, not an active commercial catalog. It does not accept bookings, process payments, or send inquiries.</p><p>Example photography: <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer">Pexels</a> and <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer">Unsplash</a>. The hero photograph was generated for the original project.</p>' },
  process: { title: 'From an idea to your space.', content: '<p>A simple way to imagine a retreat that feels entirely yours.</p><ol><li><strong>A good conversation.</strong><br>Your lifestyle, your landscape, and the things that make you feel at home.</li><li><strong>Design with intention.</strong><br>Materials, light, and proportions brought together in a space with purpose.</li><li><strong>Care in every detail.</strong><br>From the choice of finishes to the way everything comes together.</li><li><strong>Your new daily ritual.</strong><br>A place to breathe, slow down, and come back to yourself.</li></ol><button class="button button-brown" id="process-book">START IMAGINING ↗</button>' }
};
function showInfo(key) {
  const info = infoContent[key];
  $('#info-title').textContent = info.title;
  $('#info-content').innerHTML = info.content;
  $('#process-book')?.addEventListener('click', () => openBooking());
  openDialog($('#info-dialog'));
}
$$('[data-info]').forEach(button => button.addEventListener('click', () => showInfo(button.dataset.info)));
$$('[data-process]').forEach(button => button.addEventListener('click', () => showInfo('process')));

const track = $('#gallery-track');
const galleryCards = $$('.space-card', track);
const galleryThumb = $('.gallery-progress span');
const galleryStatus = $('#gallery-status');
function galleryStep() {
  return galleryCards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
}
function updateGallery() {
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  const ratio = Math.min(1, track.clientWidth / track.scrollWidth);
  const progress = max ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;
  galleryThumb.style.width = `${ratio * 100}%`;
  galleryThumb.style.transform = `translateX(${progress * (1 / ratio - 1) * 100}%)`;
  const first = Math.round(track.scrollLeft / galleryStep()) + 1;
  const visible = Math.max(1, Math.round((track.clientWidth + parseFloat(getComputedStyle(track).gap)) / galleryStep()));
  const last = Math.min(galleryCards.length, first + visible - 1);
  const label = `Showing ${first === last ? `space ${first}` : `spaces ${first}–${last}`} of ${galleryCards.length}`;
  if (galleryStatus.textContent !== label) galleryStatus.textContent = label;
}
function moveGallery(direction) {
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  let target = track.scrollLeft + direction * galleryStep();
  if (direction > 0 && track.scrollLeft >= max - 2) target = 0;
  if (direction < 0 && track.scrollLeft <= 2) target = max;
  track.scrollTo({ left: Math.max(0, Math.min(max, target)), behavior: motion.matches ? 'instant' : 'smooth' });
}
$('#gallery-prev').addEventListener('click', () => moveGallery(-1));
$('#gallery-next').addEventListener('click', () => moveGallery(1));
track.addEventListener('keydown', event => {
  if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  moveGallery(event.key === 'ArrowRight' ? 1 : -1);
});
track.addEventListener('scroll', updateGallery, { passive: true });
if ('ResizeObserver' in window) new ResizeObserver(updateGallery).observe(track);
else window.addEventListener('resize', updateGallery, { passive: true });
updateGallery();

let projectSummary = '';
$('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const name = String(data.get('name')).trim();
  if (!name) { $('#name').setCustomValidity('Please enter your first name to continue.'); $('#name').reportValidity(); return; }
  const type = String(data.get('space'));
  const place = String(data.get('place'));
  const note = String(data.get('message')).trim();
  projectSummary = `AUREN — MY RETREAT BRIEF\n\nName: ${name}\nSpace: ${type}\nSetting: ${place}\n\nWhat makes this space mine:\n${note || 'I am still exploring the possibilities.'}\n\nA concept project for inspiration. No booking or commercial inquiry has been sent.\n`;
  $('#booking-summary').textContent = `${name}, your vision is ready: ${type} · ${place}. Download your brief and keep exploring, at your own pace.`;
  $('#booking-form-view').hidden = true;
  $('#booking-success').hidden = false;
  $('#booking-dialog').scrollTop = 0;
  $('#download-summary').focus();
});
$('#name').addEventListener('input', event => event.target.setCustomValidity(''));
$('#name').addEventListener('invalid', event => {
  if (!event.target.value.trim()) event.target.setCustomValidity('Please enter your first name to continue.');
});
$('#download-summary').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob(['\uFEFF' + projectSummary], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'my-auren-retreat.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
$('#reset-booking').addEventListener('click', () => {
  $('#booking-form').reset();
  projectSummary = '';
  $('#booking-success').hidden = true;
  $('#booking-form-view').hidden = false;
  $('#name').focus();
});
$('#year').textContent = new Date().getFullYear();
