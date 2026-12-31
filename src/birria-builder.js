// Interactive 3D Birria Taco Builder mounted inside "What comes off the truck" (#menu).
// Uses procedural Three.js (src/birria-stage.js) matching the 3D Takoyaki Box Builder craft:
// 1-10 tacos, toggled crispy melted cheese skirt (extra), cilantro, onions,
// interactive 3D squeeze lime wedge, and interactive 3D steaming consommé dip.
import { bag, quote } from './store.js';
import { $, $$, reduced, toast } from './ui.js';
import { openBag } from './bag.js';

const state = {
  qty: 3,
  cheese: false,
  cilantro: true,
  onions: true,
  lime: true,
  consomme: true,
};

let stage = null;

function describe() {
  const cheeseTxt = state.cheese ? 'With Melted Cheese (Extra — Quesabirria)' : 'No Cheese (Classic Birria)';
  const tops = [
    state.cilantro && 'Cilantro',
    state.onions && 'Onions',
    state.lime && 'Fresh Lime',
    state.consomme && 'Hot Consommé Sauce',
  ].filter(Boolean);
  const name = `${state.cheese ? 'Hachi Quesabirria Tacos' : 'Hachi Birria Tacos'}, ${state.qty} ${state.qty === 1 ? 'pc' : 'pcs'}`;
  const detail = [
    'Halal & GF · Corn tortillas',
    cheeseTxt,
    tops.length ? tops.join(', ') : 'No extra toppings',
  ].join('. ');
  return {
    key: `birria:${state.qty}:${state.cheese}:${state.cilantro}:${state.onions}:${state.lime}:${state.consomme}`,
    name,
    detail,
    qty: 1,
  };
}

export function renderBirriaBuilderCard() {
  return `
  <article class="dish dish-full bb-card dark" id="birria-builder" aria-labelledby="bb-title">
    <div class="bb-stage" id="bb-stage">
      <div class="bb-overlay-pills" id="bb-pills" aria-hidden="true"></div>
      <canvas id="birria-stage-canvas" role="img" tabindex="0" aria-label="3D preview of your birria tacos" aria-keyshortcuts="ArrowLeft ArrowRight Home"></canvas>
      <div class="bb-stage-foot">
        <p class="bb-stage-hint" id="bb-stage-hint">Drag to spin · Tap a taco to dip · Tap lime to squeeze</p>
        <div class="bb-stage-btns">
          <button class="btn btn-line btn-sm" type="button" id="bb-lime-btn">Squeeze lime</button>
          <button class="btn btn-line btn-sm" type="button" id="bb-dip-btn">Dip in consommé</button>
        </div>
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
      <fieldset>
        <legend>Dip &amp; Citrus</legend>
        <div class="chips bb-chips">
          <label class="chip"><input type="checkbox" name="bb-lime" value="1">Fresh Lime</label>
          <label class="chip"><input type="checkbox" name="bb-consomme" value="1">Hot Consommé Sauce</label>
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
  const stageEl = $('#bb-stage');
  if (!form || !stageEl) return;

  function sync() {
    $$('[data-bb-qty]', form).forEach((b) => {
      b.setAttribute('aria-pressed', Number(b.dataset.bbQty) === state.qty);
    });
    $$('input[name="bb-cheese"]', form).forEach((i) => {
      i.checked = (i.value === 'yes') === state.cheese;
    });
    $('input[name="bb-cilantro"]', form).checked = state.cilantro;
    $('input[name="bb-onions"]', form).checked = state.onions;
    $('input[name="bb-lime"]', form).checked = state.lime;
    $('input[name="bb-consomme"]', form).checked = state.consomme;

    const tags = [
      `${state.qty} ${state.qty === 1 ? 'taco' : 'tacos'}`,
      'Corn tortillas',
      state.cheese ? '+ Cheese (Extra)' : 'No cheese',
    ];
    $('#bb-pills').innerHTML = tags.map((t) => `<span>${t}</span>`).join('');

    const item = describe();
    $('#bb-summary').innerHTML = `<b></b><span></span>`;
    $('#bb-summary b').textContent = item.name;
    $('#bb-summary span').textContent = item.detail;
    const canvas = $('#birria-stage-canvas');
    if (canvas) canvas.setAttribute('aria-label', `3D preview: ${item.name}. ${item.detail}`);
    stage?.set(state);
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
    if (e.target.name === 'bb-lime') state.lime = e.target.checked;
    if (e.target.name === 'bb-consomme') state.consomme = e.target.checked;
    sync();
  });

  $('#bb-lime-btn').addEventListener('click', () => {
    if (!state.lime) {
      state.lime = true;
      sync();
    } else if (stage) {
      stage.squeezeLime();
    } else {
      toast('Fresh lime squeezed!');
    }
  });

  $('#bb-dip-btn').addEventListener('click', () => {
    if (!state.consomme) {
      state.consomme = true;
      sync();
      setTimeout(() => stage?.dipTaco(), 60);
    } else if (stage) {
      stage.dipTaco();
    } else {
      toast('Dipped in hot consommé!');
    }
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

  const io = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    try {
      const { createBirriaStage } = await import('./birria-stage.js');
      stage = createBirriaStage($('#birria-stage-canvas'), {
        reduced,
        state,
        onInteract: () => $('#bb-stage-hint')?.classList.add('is-gone'),
        onSqueeze: () => {
          if (!state.lime) { state.lime = true; sync(); }
          toast('Fresh lime squeezed!');
        },
        onDip: () => {
          if (!state.consomme) { state.consomme = true; sync(); }
          toast('Dipped in hot consommé!');
        },
      });
    } catch (err) {
      console.warn('3D birria preview unavailable, showing a photo instead.', err);
      const img = new Image();
      img.src = './assets/images/photos-vibrant/menu-quesabirria.jpg';
      img.alt = 'Slow-braised Halal beef birria tacos with melted cheese, onion, cilantro and lime';
      img.className = 'stage-fallback';
      $('#birria-stage-canvas').replaceWith(img);
      $('#bb-stage-hint')?.remove();
      const stub = document.createElement('span');
      stub.id = 'birria-stage-canvas';
      stub.hidden = true;
      stageEl.append(stub);
    }
  }, { rootMargin: '900px' });
  io.observe(stageEl);
}
