import { FILLINGS, MAYOS, TOPPINGS, SIZES, DIPS, DRINKS, DRINK_SIZES, PRESETS } from './data.js';
import { $, $$, reduced, toast, scrollToEl } from './ui.js';
import { bag, quote } from './store.js';
import { openBag } from './bag.js';
import { paintInside } from './inside.js';

const state = {
  filling: 'original',
  mayo: 'classic',
  toppings: ['bonito', 'aonori'],
  size: 6,
  qty: 1,
  dips: {},
  drink: 'none',
  drinkSize: '16 oz',
  note: '',
};
let stage = null;
let cutaway = false;

const byId = (list, id) => list.find((x) => x.id === id);

function sauceBottleSvg(color, id) {
  const isLight = color.toUpperCase() === '#FFF4D2';
  const stroke = isLight ? '#5A3D1C' : 'rgba(30,23,24,.72)';
  const labelBg = isLight ? '#D61F3A' : '#FFF4D2';
  const capColor = id === 'spicy' ? '#9B1418' : id === 'sesame' ? '#4A2C16' : id === 'garlic' ? '#7E5710' : id === 'mild' ? '#A44820' : '#D61F3A';
  return `<svg class="bottle-svg" viewBox="0 0 48 76" width="44" height="70" aria-hidden="true">
    <path d="M21 5 L27 5 L26 17 L22 17 Z" fill="${capColor}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="17" y="16" width="14" height="7" rx="2.5" fill="${capColor}" stroke="${stroke}" stroke-width="1.6"/>
    <path d="M16 23 L32 23 Q37 26 37 33 L37 64 Q37 71 30 71 L18 71 Q11 71 11 64 L11 33 Q11 26 16 23 Z" fill="${color}" stroke="${stroke}" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="13" y="42" width="22" height="12" rx="3" fill="${labelBg}" opacity=".9"/>
    <rect x="17" y="46" width="14" height="4" rx="2" fill="${isLight ? '#FFF4D2' : '#1E1718'}" opacity=".65"/>
    <path d="M16 29 Q14.5 34 15 40" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".55" fill="none"/>
    <path d="M15.5 58 L15.5 64" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".4" fill="none"/>
  </svg>`;
}

function describe() {
  const filling = byId(FILLINGS, state.filling);
  const tops = state.toppings.map((t) => byId(TOPPINGS, t).name.replace('+ ', ''));
  const dips = DIPS.filter((d) => state.dips[d.id]).map((d) => `${state.dips[d.id]} ${d.name}`);
  const detail = [
    byId(MAYOS, state.mayo).name,
    tops.length ? tops.join(', ') : 'No extra toppings',
    dips.length && `Dipping cups: ${dips.join(', ')}`,
    state.drink !== 'none' && `Drink: ${byId(DRINKS, state.drink).name} (${state.drinkSize})`,
    state.note.trim() && `Note: ${state.note.trim()}`,
  ].filter(Boolean).join('. ');
  return { name: `${filling.name}, ${state.size} pcs`, detail, key: `box:${filling.id}:${state.size}:${detail}`, qty: state.qty };
}

const radio = (name, value, id, body, cls) => `
  <label class="${cls}" id="${id}-label"><input type="radio" name="${name}" value="${value}">${body}</label>`;

function template() {
  return `
  <fieldset><legend>Start from a favorite</legend>
    <div class="chips">${PRESETS.map((p) => `<button class="chip" type="button" id="preset-${p.id}" data-preset="${p.id}" aria-pressed="false">${p.name}</button>`).join('')}</div>
  </fieldset>
  <fieldset><legend>Filling</legend>
    <div class="fills">${FILLINGS.map((f) => radio('filling', f.id, `fill-${f.id}`, `<canvas class="fill-art" data-fill="${f.id}" width="128" height="128" aria-hidden="true"></canvas><span><b>${f.name}</b><small>${f.tag}</small></span>`, 'fill')).join('')}</div>
  </fieldset>
  <fieldset><legend>Sauce</legend>
    <div class="mayos">${MAYOS.map((m) => radio('mayo', m.id, `mayo-${m.id}`, `${sauceBottleSvg(m.color, m.id)}<span>${m.short}</span>`, 'mayo')).join('')}</div>
    <p class="hint">All sauces are made in-house from scratch — drizzled over our dark, sweet-savory Osaka glaze.</p>
  </fieldset>
  <fieldset><legend>On top</legend>
    <div class="chips">${TOPPINGS.map((t) => `<label class="chip" id="top-${t.id}-label"><input type="checkbox" name="topping" value="${t.id}">${t.name}</label>`).join('')}</div>
    <p class="hint" id="top-note" aria-live="polite"></p>
  </fieldset>
  <fieldset><legend>Box size</legend>
    <div class="sizes">${SIZES.map((s) => radio('size', s, `size-${s}`, `<b>${s}</b><span>${s === 32 ? 'Party Pack' : 'pcs'}</span>`, 'size')).join('')}</div>
  </fieldset>
  <fieldset><legend>Extra dipping cups</legend>
    <div class="dips">${DIPS.map((d) => `
      <div class="dip"><i style="--c:${d.color}"></i><span>${d.name}</span>
        <div class="step"><button type="button" data-dip="${d.id}" data-by="-1" aria-label="One less ${d.name} cup">−</button><output id="dip-${d.id}">0</output><button type="button" data-dip="${d.id}" data-by="1" aria-label="One more ${d.name} cup">+</button></div>
      </div>`).join('')}</div>
  </fieldset>
  <fieldset><legend>Add a drink</legend>
    <div class="chips">
      ${radio('drink', 'none', 'drink-none', 'No Drink', 'chip')}
      ${DRINKS.map((d) => radio('drink', d.id, `drink-${d.id}`, d.name, 'chip')).join('')}
    </div>
    <div class="drink-sizes" id="drink-size-row" hidden>
      <span class="ds-label">Size:</span>
      <div class="chips">${DRINK_SIZES.map((sz) => radio('drinkSize', sz, `ds-${sz.replace(/\s+/g, '')}`, sz, 'chip chip-sm')).join('')}</div>
    </div>
  </fieldset>
  <div class="note-wrap">
    <label class="field"><span>Kitchen note (or Half &amp; Half request)</span>
      <input type="text" id="box-note" maxlength="140" placeholder="Allergies, extra ginger, or Half Original / Half Chizuyaki"></label>
    <p class="hint">Half &amp; half pricing varies depending on which two fillings you mix — Chef Lineth will confirm your exact price when you order.</p>
  </div>
  <div class="deck">
    <div class="deck-sum"><p id="box-summary" aria-live="polite"></p>
      <div class="step"><button type="button" data-qty="-1" aria-label="One less box">−</button><output id="box-qty">1</output><button type="button" data-qty="1" aria-label="One more box">+</button></div>
    </div>
    <div class="deck-act">
      <button class="btn btn-main" type="submit" id="add-box">Add to order bag</button>
      <button class="btn btn-line" type="button" id="add-box-quote">Add to catering quote</button>
    </div>
  </div>`;
}

function presetMatches({ set }) {
  return set.filling === state.filling && set.mayo === state.mayo && set.size === state.size
    && set.toppings.length === state.toppings.length && set.toppings.every((t) => state.toppings.includes(t));
}

function sync() {
  const panel = $('#panel');
  const check = (name, value) => { $$(`input[name="${name}"]`, panel).forEach((i) => { i.checked = i.value === String(value); }); };
  check('filling', state.filling);
  check('mayo', state.mayo);
  check('size', state.size);
  check('drink', state.drink);
  check('drinkSize', state.drinkSize);
  $$('input[name="topping"]', panel).forEach((i) => { i.checked = state.toppings.includes(i.value); });
  DIPS.forEach((d) => { $(`#dip-${d.id}`).textContent = state.dips[d.id] || 0; });
  $('#box-qty').textContent = state.qty;
  $('#drink-size-row').hidden = state.drink === 'none';
  PRESETS.forEach((p) => $(`#preset-${p.id}`).setAttribute('aria-pressed', presetMatches(p)));

  const filling = byId(FILLINGS, state.filling);
  const bonito = state.toppings.includes('bonito');
  $('#top-note').textContent = state.filling === 'veggieyaki'
    ? `${bonito ? 'Bonito is fish, so take it off for vegetarian. ' : ''}Strictly vegetarian? Confirm the dashi batter and glaze with the kitchen.`
    : !filling.seafood && bonito ? 'Bonito is fish. Take it off if you want no seafood.' : '';
  $('#stage-hint')?.toggleAttribute('hidden', cutaway);
  $('#inside-note').textContent = cutaway ? `Inside: ${filling.inside.charAt(0).toLowerCase()}${filling.inside.slice(1)}.` : '';

  const box = describe();
  $('#box-summary').innerHTML = `<b></b><span></span>`;
  $('#box-summary b').textContent = box.name;
  $('#box-summary span').textContent = box.detail;
  $('#stage-canvas').setAttribute('aria-label', `3D preview: ${box.name}. ${box.detail}`);
  stage?.set(state);
}

export function customize(filling) {
  state.filling = filling;
  sync();
  scrollToEl($('#builder'));
}

export function initBuilder() {
  const panel = $('#panel');
  panel.innerHTML = template();
  $$('.fill-art', panel).forEach((c) => paintInside(c, c.dataset.fill));

  panel.addEventListener('change', (e) => {
    const { name, value } = e.target;
    if (name === 'topping') state.toppings = $$('input[name="topping"]:checked', panel).map((i) => i.value);
    else if (name === 'size') state.size = Number(value);
    else if (['filling', 'mayo', 'drink', 'drinkSize'].includes(name)) state[name] = value;
    else return;
    sync();
  });
  $('#box-note').addEventListener('input', (e) => { state.note = e.target.value; sync(); });

  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.preset) Object.assign(state, structuredClone(byId(PRESETS, b.dataset.preset).set));
    else if (b.dataset.dip) state.dips[b.dataset.dip] = Math.min(12, Math.max(0, (state.dips[b.dataset.dip] || 0) + Number(b.dataset.by)));
    else if (b.dataset.qty) state.qty = Math.min(20, Math.max(1, state.qty + Number(b.dataset.qty)));
    else return;
    sync();
  });

  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    bag.add(describe());
    openBag();
    toast(state.qty > 1 ? `${state.qty} boxes added to your bag` : 'Box added to your bag');
  });
  $('#add-box-quote').addEventListener('click', () => {
    quote.add(describe());
    toast('Box added to your catering quote');
  });
  $('#cutaway').addEventListener('click', (e) => {
    cutaway = !cutaway;
    e.currentTarget.setAttribute('aria-pressed', cutaway);
    e.currentTarget.textContent = cutaway ? 'Close it up' : 'Look inside';
    stage?.setCut(cutaway);
    sync();
  });
  sync();

  const io = new IntersectionObserver(async ([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    try {
      const { createStage } = await import('./stage.js');
      stage = createStage($('#stage-canvas'), {
        reduced, state, onInteract: () => $('#stage-hint').classList.add('is-gone'),
      });
      stage.setCut(cutaway);
    } catch (err) {
      console.warn('3D preview unavailable, showing a photo instead.', err);
      const img = new Image();
      img.src = './assets/images/photos-v3/takoyaki-boat-clean.jpg';
      img.alt = 'A paper boat of takoyaki, half classic sauce and half spicy sauce';
      img.className = 'stage-fallback';
      $('#stage-canvas').replaceWith(img);
      $('#cutaway').hidden = true;
      $('#stage-hint').remove();
      const stub = document.createElement('span');
      stub.id = 'stage-canvas';
      stub.hidden = true;
      $('#stage').append(stub);
    }
  }, { rootMargin: '900px' });
  io.observe($('#stage'));
}
