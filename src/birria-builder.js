// Mini interactive Birria Taco Builder mounted inside "What comes off the truck" (#menu).
// Options: 1-10 pieces (every integer, max 10), Cheese (Extra) / No Cheese,
// Cilantro, Onions, interactive squeeze Lime wedge, and interactive Consommé sauce cup.
import { bag, quote } from './store.js';
import { $, $$, toast } from './ui.js';
import { openBag } from './bag.js';

const state = {
  qty: 3,
  cheese: false,
  cilantro: true,
  onions: true,
  lime: true,
  consomme: true,
};

function limeSvg() {
  return `<svg class="bb-svg-lime" viewBox="0 0 64 56" width="52" height="46" aria-hidden="true">
    <path d="M8 22 C8 44, 56 44, 56 22 Z" fill="#2F7D2E" stroke="#184718" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M12 23 C12 39, 52 39, 52 23 Z" fill="#C9E85B"/>
    <g stroke="#2F7D2E" stroke-width="1.8" opacity=".65">
      <line x1="32" y1="23" x2="20" y2="33"/>
      <line x1="32" y1="23" x2="32" y2="37"/>
      <line x1="32" y1="23" x2="44" y2="33"/>
    </g>
    <path d="M8 22 Q32 16 56 22" fill="none" stroke="#E4F59B" stroke-width="2.5" stroke-linecap="round"/>
    <g class="bb-drops" fill="#DDF556">
      <circle cx="24" cy="48" r="2.6"/>
      <circle cx="33" cy="52" r="3"/>
      <circle cx="42" cy="47" r="2.2"/>
    </g>
  </svg>`;
}

function consommeSvg() {
  return `<svg class="bb-svg-soup" viewBox="0 0 64 60" width="50" height="46" aria-hidden="true">
    <g class="bb-steam" fill="none" stroke="#FFF4D2" stroke-width="2.4" stroke-linecap="round" opacity=".82">
      <path d="M22 18 Q18 11 23 5"/>
      <path d="M32 16 Q36 9 31 3"/>
      <path d="M42 18 Q39 11 44 6"/>
    </g>
    <path d="M12 26 L17 50 Q18 54 22 54 L42 54 Q46 54 47 50 L52 26 Z" fill="#FFF4D2" stroke="#5A1510" stroke-width="2"/>
    <ellipse cx="32" cy="26" rx="20" ry="6.5" fill="#9E1E12" stroke="#5A1510" stroke-width="2"/>
    <ellipse cx="32" cy="26" rx="14" ry="4" fill="#C9331B"/>
    <ellipse class="bb-ripple" cx="32" cy="26" rx="9" ry="2.4" fill="none" stroke="#FFC52E" stroke-width="1.5"/>
    <circle cx="26" cy="25" r="1.4" fill="#FFC52E" opacity=".85"/>
    <circle cx="38" cy="27" r="1.1" fill="#FFC52E" opacity=".75"/>
  </svg>`;
}

function describe() {
  const cheeseTxt = state.cheese ? 'With Melted Cheese (Extra — Quesabirria)' : 'No Cheese (Classic Birria)';
  const tops = [
    state.cilantro && 'Cilantro',
    state.onions && 'Onions',
    state.lime && 'Fresh Lime (Squeezed)',
    state.consomme && 'Hot Consommé Sauce',
  ].filter(Boolean);
  const name = `${state.cheese ? 'Hachi Quesabirria Tacos' : 'Hachi Birria Tacos'}, ${state.qty} ${state.qty === 1 ? 'pc' : 'pcs'}`;
  const detail = [
    'Halal & GF · Corn tortillas',
    cheeseTxt,
    tops.length ? tops.join(', ') : 'No extra toppings',
  ].join('. ');
  return { key: `birria:${state.qty}:${state.cheese}:${state.cilantro}:${state.onions}:${state.lime}:${state.consomme}`, name, detail, qty: 1 };
}

export function renderBirriaBuilderCard() {
  return `
  <article class="dish dish-full bb-card" id="birria-builder" aria-labelledby="bb-title">
    <div class="bb-visual">
      <div class="ph"><img src="./assets/images/photos-vibrant/menu-quesabirria.jpg" alt="Slow-braised Halal beef birria tacos on corn tortillas with melted cheese, onion, cilantro, and lime" loading="lazy" width="1080" height="1080"></div>
      <div class="bb-overlay-pills" id="bb-pills" aria-hidden="true"></div>
      <div class="bb-props">
        <button class="bb-prop" type="button" id="bb-lime-btn" aria-pressed="true">
          ${limeSvg()}
          <span class="bb-prop-txt"><b>Fresh Lime</b><small id="bb-lime-state">Squeezed!</small></span>
        </button>
        <button class="bb-prop" type="button" id="bb-consomme-btn" aria-pressed="true">
          ${consommeSvg()}
          <span class="bb-prop-txt"><b>Consommé</b><small id="bb-consomme-state">Hot for dipping</small></span>
        </button>
      </div>
    </div>
    <form class="bb-form" id="bb-form" autocomplete="off">
      <div class="bb-head">
        <p class="meta">Halal · Gluten-Free · Griddled Corn Tortillas</p>
        <h3 id="bb-title">Build Your Birria Tacos</h3>
        <p>Slow-braised Halal beef tucked into golden corn tortillas. Pick 1 to 10 tacos — cheese is optional as an extra.</p>
      </div>
      <fieldset>
        <legend>How many pieces? <span class="bb-max">(1–10 max)</span></legend>
        <div class="bb-counts" role="group" aria-label="Number of birria tacos">
          ${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `
            <button class="bb-num" type="button" data-bb-qty="${n}" aria-pressed="${n === state.qty}">${n}</button>
          `).join('')}
        </div>
      </fieldset>
      <fieldset>
        <legend>Cheese</legend>
        <div class="chips bb-chips">
          <label class="chip"><input type="radio" name="bb-cheese" value="no">No Cheese</label>
          <label class="chip"><input type="radio" name="bb-cheese" value="yes">+ Cheese (Extra)</label>
        </div>
      </fieldset>
      <fieldset>
        <legend>Fresh Toppings</legend>
        <div class="chips bb-chips">
          <label class="chip"><input type="checkbox" name="bb-cilantro" value="1">Cilantro</label>
          <label class="chip"><input type="checkbox" name="bb-onions" value="1">Onions</label>
        </div>
      </fieldset>
      <div class="bb-sum-box">
        <p class="bb-summary" id="bb-summary" aria-live="polite"></p>
        <div class="row">
          <button class="btn btn-main" type="submit" id="bb-add-bag">Add to order bag</button>
          <button class="btn btn-line" type="button" id="bb-add-quote">Add to catering quote</button>
        </div>
      </div>
    </form>
  </article>`;
}

export function initBirriaBuilder() {
  const form = $('#bb-form');
  if (!form) return;

  function sync() {
    $$('[data-bb-qty]', form).forEach((b) => {
      b.setAttribute('aria-pressed', Number(b.dataset.bbQty) === state.qty);
    });
    $$('input[name="bb-cheese"]', form).forEach((i) => {
      i.checked = (i.value === 'yes') === state.cheese;
    });
    $('input[name="bb-cilantro"]', form).checked = state.cilantro;
    $('input[name="bb-onions"]', form).checked = state.onions;

    const limeBtn = $('#bb-lime-btn');
    limeBtn.setAttribute('aria-pressed', state.lime);
    limeBtn.classList.toggle('is-active', state.lime);
    $('#bb-lime-state').textContent = state.lime ? 'Squeezed!' : 'Tap to squeeze';

    const soupBtn = $('#bb-consomme-btn');
    soupBtn.setAttribute('aria-pressed', state.consomme);
    soupBtn.classList.toggle('is-active', state.consomme);
    $('#bb-consomme-state').textContent = state.consomme ? 'Hot for dipping' : 'Tap to add dip';

    const tags = [
      `${state.qty} ${state.qty === 1 ? 'taco' : 'tacos'}`,
      state.cheese ? '+ Cheese' : 'No cheese',
      state.cilantro && 'Cilantro',
      state.onions && 'Onions',
    ].filter(Boolean);
    $('#bb-pills').innerHTML = tags.map((t) => `<span>${t}</span>`).join('');

    const item = describe();
    $('#bb-summary').innerHTML = `<b></b><span></span>`;
    $('#bb-summary b').textContent = item.name;
    $('#bb-summary span').textContent = item.detail;
  }

  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bb-qty]');
    if (!b) return;
    state.qty = Number(b.dataset.bbQty);
    sync();
  });

  form.addEventListener('change', (e) => {
    if (e.target.name === 'bb-cheese') state.cheese = e.target.value === 'yes';
    if (e.target.name === 'bb-cilantro') state.cilantro = e.target.checked;
    if (e.target.name === 'bb-onions') state.onions = e.target.checked;
    sync();
  });

  $('#bb-lime-btn').addEventListener('click', () => {
    state.lime = !state.lime;
    const btn = $('#bb-lime-btn');
    btn.classList.remove('is-squeezing');
    void btn.offsetWidth;
    if (state.lime) btn.classList.add('is-squeezing');
    sync();
  });

  $('#bb-consomme-btn').addEventListener('click', () => {
    state.consomme = !state.consomme;
    const btn = $('#bb-consomme-btn');
    btn.classList.remove('is-dipping');
    void btn.offsetWidth;
    if (state.consomme) btn.classList.add('is-dipping');
    sync();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const item = describe();
    bag.add(item);
    openBag();
    toast(`${item.name} added to your bag`);
  });

  $('#bb-add-quote').addEventListener('click', () => {
    const item = describe();
    quote.add(item);
    toast(`${item.name} added to your catering quote`);
  });

  sync();
}
