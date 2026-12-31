import { $, scrollToEl } from './ui.js';
import { initFog } from './fog.js';
import { initTakoLift } from './tako-lift.js';
import { initBirria } from './birria.js';
import { initBuilder } from './builder.js';
import { initMenu } from './menu.js';
import { initCraft, initTruck, initPika } from './sections.js';
import { initCatering } from './catering.js';
import { initBag } from './bag.js';

initTakoLift();
initBuilder();
initBirria();
initMenu();
const updateCraft = initCraft();
initTruck();
initPika();
initCatering();
initBag();
initFog();

window.__jump = updateCraft;

const toggle = $('#nav-toggle');
const setNav = (open) => {
  $('#bar').classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
};
toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = $(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  setNav(false);
  scrollToEl(target);
  history.replaceState(null, '', a.getAttribute('href'));
  if (a.classList.contains('skip')) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
});

$('#year').textContent = new Date().getFullYear();
