import { FILTERS, DISHES, BAG_ITEMS, DRINK_SIZES, VAULT } from './data.js';
import { bag, quote } from './store.js';
import { $, $$, toast, scrollToEl } from './ui.js';
import { openBag } from './bag.js';
import { renderBirriaBuilderCard, initBirriaBuilder } from './birria-builder.js';

const drinkChoices = {};

const dishCard = (d) => {
  if (d.type === 'birria-builder') return renderBirriaBuilderCard();
  if (d.buildLink) {
    return `
    <article class="dish dish-${d.span || 'lead-tako'}" id="dish-${d.id}">
      <div class="ph"><img src="${d.img}" alt="${d.alt}" loading="lazy" width="1080" height="1080"></div>
      <div class="dish-text">
        <p class="meta">${d.meta}</p>
        <h3>${d.name}</h3>
        <p>${d.desc}</p>
        <a class="btn btn-dark" href="${d.buildLink}">Build your box ↑</a>
      </div>
    </article>`;
  }
  const sz = drinkChoices[d.id] || '16 oz';
  return `
  <article class="dish ${d.span ? `dish-${d.span}` : ''}" id="dish-${d.id}">
    <div class="ph"><img class="${d.tight ? 'tight' : ''}" src="${d.img}" alt="${d.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="dish-text">
      <h3>${d.name}</h3>
      <p>${d.desc}</p>
      <p class="meta" data-meta="${d.id}">${d.drink ? `Iced · ${sz}` : d.meta}</p>
      ${d.drink ? `
        <div class="card-sizes" role="group" aria-label="${d.name} size">
          ${DRINK_SIZES.map((s) => `<button type="button" class="sz-pill" data-drink-id="${d.id}" data-size="${s}" aria-pressed="${s === sz}">${s}</button>`).join('')}
        </div>
      ` : ''}
      <button class="btn btn-dark btn-sm" type="button" data-bag="${d.bag}" ${d.drink ? `data-drink-card="${d.id}"` : ''} aria-label="Add ${d.name} to bag">Add to bag</button>
    </div>
  </article>`;
};

const vaultCard = (v) => `
  <article class="vcard" id="vault-${v.id}">
    <div class="ph"><img class="${v.tight ? 'tight' : ''}" src="${v.img}" alt="${v.alt}" loading="lazy" width="1080" height="1080"></div>
    <div class="vcard-text">
      <h3>${v.name}</h3>
      <p>${v.desc}</p>
      <button class="btn btn-dark btn-sm" type="button" data-vault="${v.id}" aria-label="Add ${v.name} to quote">Add to quote</button>
    </div>
  </article>`;

function applyFilter(id) {
  let shown = 0;
  DISHES.forEach((d) => {
    const el = d.type === 'birria-builder' ? $('#birria-builder') : $(`#dish-${d.id}`);
    if (!el) return;
    const on = id === 'all' || d.diet.includes(id);
    el.hidden = !on;
    if (on) shown++;
  });
  $('#dishes').classList.toggle('is-filtered', id !== 'all');
  $$('#filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === id));
  $('#dish-count').textContent = id === 'all' ? `All ${shown} menu highlights` : `${shown} of ${DISHES.length} menu highlights`;
  $('#diet-note').textContent = {
    halalgf: 'Our Halal and gluten-free dish is the Birria & Quesabirria tacos on corn tortillas. Takoyaki batter contains wheat.',
    veg: 'Order Veggieyaki with no bonito. The batter and glaze may contain dashi, so confirm with the kitchen if you are strictly vegetarian.',
    noseafood: 'Chizuyaki and Veggieyaki have no seafood filling. Skip the bonito, and ask us about dashi and shared pans if you have an allergy.',
  }[id] || 'Allergies or a strict diet? Tell us when you order. Takoyaki is cooked on shared cast-iron pans.';
}

export function initMenu() {
  $('#filters').innerHTML = FILTERS.map((f) => `<button class="chip" type="button" id="filter-${f.id}" data-filter="${f.id}">${f.name}</button>`).join('');
  $('#dishes').innerHTML = DISHES.map(dishCard).join('');
  $('#vault-grid').innerHTML = VAULT.map(vaultCard).join('');
  initBirriaBuilder();
  applyFilter('all');

  $('#filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) applyFilter(b.dataset.filter);
  });

  $('#dishes').addEventListener('click', (e) => {
    const szBtn = e.target.closest('[data-drink-id]');
    if (szBtn) {
      const id = szBtn.dataset.drinkId;
      const size = szBtn.dataset.size;
      drinkChoices[id] = size;
      $$(`[data-drink-id="${id}"]`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.size === size));
      const meta = $(`[data-meta="${id}"]`);
      if (meta) meta.textContent = `Iced · ${size}`;
      return;
    }

    const link = e.target.closest('a[href="#builder"]');
    if (link) {
      e.preventDefault();
      scrollToEl($('#builder'));
      return;
    }

    const b = e.target.closest('button[data-bag]');
    if (!b) return;
    const base = BAG_ITEMS[b.dataset.bag];
    if (!base) return;
    if (b.dataset.drinkCard) {
      const size = drinkChoices[b.dataset.drinkCard] || '16 oz';
      const item = { key: `${base.key}:${size}`, name: `${base.name} (${size})`, detail: `Iced · ${size}` };
      bag.add(item);
      openBag();
      toast(`${item.name} added to your bag`);
      return;
    }
    bag.add(base);
    openBag();
    toast(`${base.name} added to your bag`);
  });

  $('#vault-grid').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const v = VAULT.find((x) => x.id === b.dataset.vault);
    quote.add({ key: `vault:${v.id}`, name: v.name });
    toast(`${v.name} added to your catering quote`);
  });

  quote.subscribe((items) => {
    $$('[data-vault]').forEach((b) => {
      const n = items.find((i) => i.key === `vault:${b.dataset.vault}`)?.qty;
      b.textContent = n ? `On your quote (${n})` : 'Add to quote';
    });
  });
}
