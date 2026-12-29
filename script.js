const $ = s => document.querySelector(s);
const money = n => '₹' + n.toFixed(2);
const round = n => Math.round(n * 100) / 100;
const esc = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

const CATS = ['ALL', 'COFFEE', 'TEA & MATCHA', 'COLD BREWS', 'BAKERY & BITES'];
// name, category index, price, ingredients, Unsplash photo id, emoji fallback
const ITEMS = [
  ['Classic Espresso', 1, 120, 'Double shot of dark-roast arabica', '1510707577719-ae7c14805e3a', '☕'],
  ['Cappuccino', 1, 180, 'Espresso, steamed milk, thick foam', '1572442388796-11668a67e53d', '☕'],
  ['Cafe Latte', 1, 190, 'Espresso, silky steamed milk', '1561882468-9110e03e0f78', '☕'],
  ['Matcha Latte', 2, 230, 'Stone-ground matcha, milk', '1515823064-d6e0c04616a7', '🍵'],
  ['Masala Chai', 2, 110, 'Assam tea, ginger, cardamom, milk', '1544787219-7f47ccb76574', '🍵'],
  ['Lemon Iced Tea', 2, 150, 'Black tea, lemon, mint', '1556679343-c7306c1976bc', '🍋'],
  ['Slow Cold Brew', 3, 220, 'Coffee steeped for 18 hours', '1461023058943-07fcbe16d735', '🧊'],
  ['Iced Mocha', 3, 240, 'Cold brew, chocolate, milk, ice', '1517701550927-30cf4ba1dba5', '🧊'],
  ['Butter Croissant', 4, 160, 'Laminated dough, cultured butter', '1555507036-ab1f4038808a', '🥐'],
  ['Cinnamon Roll', 4, 180, 'Soft dough, cinnamon, cream cheese icing', '1509365465985-25d11c17e812', '🍥'],
  ['Blueberry Muffin', 4, 140, 'Blueberries, vanilla, crumb topping', '1607958996333-41aef7caefaa', '🧁'],
  ['Walnut Brownie', 4, 170, 'Dark chocolate, roasted walnuts', '1564355808539-22fda35bed7e', '🍫']
].map(([name, cat, price, info, img, icon], id) => ({ id, name, cat, price, info, img, icon }));

const SIZES = { Regular: 0, Medium: 40, Large: 80 };
const MILKS = { 'Whole Milk': 0, 'Oat Milk': 30, 'Almond Milk': 30, 'Skim Milk': 0 };
const ADDONS = { 'Extra Espresso Shot': 50, 'Whipped Cream': 35, 'Vanilla Syrup': 30, 'Caramel Drizzle': 30, 'Cinnamon Dusting': 15 };
const TIPS = { 'No Tip': 0, '5%': 5, '10%': 10, '15%': 15 };

// Change these names to match your real best sellers
const BEST = ['Cappuccino', 'Masala Chai', 'Slow Cold Brew', 'Cinnamon Roll'];

let fresh = null; // cart line to animate
let cart = [], cat = 0, promo = '', tipPct = 0, current;

/* Menu */
$('#tabs').innerHTML = CATS.map((c, i) => `<button data-cat="${i}" aria-pressed="${!i}">${c}</button>`).join('');

function renderMenu() {
  const q = $('#search').value.trim().toLowerCase();
  const list = ITEMS.filter(i => (!cat || i.cat === cat) && (i.name + ' ' + i.info).toLowerCase().includes(q));
  $('#menu').innerHTML = list.map(i => `<article class="card">
    <div class="photo">${BEST.includes(i.name) ? '<span class="badge">★ Best seller</span>' : ''}${i.icon}<img src="https://images.unsplash.com/photo-${i.img}?w=500&q=70" alt="${i.name}" loading="lazy" onerror="this.remove()"></div>
    <div class="body"><h3>${i.name}</h3><p>${i.info}</p>
    <div class="row"><strong>₹${i.price}</strong><button class="btn" data-item="${i.id}">Customize</button></div></div></article>`).join('')
    || '<p>No items match. Try another word or choose ALL.</p>';
}
$('#search').oninput = renderMenu;
$('#tabs').onclick = e => {
  if (!e.target.dataset.cat) return;
  cat = +e.target.dataset.cat;
  [...$('#tabs').children].forEach((b, i) => b.setAttribute('aria-pressed', i === cat));
  renderMenu();
  // replay the fade when the category changes
  $('#menu').classList.remove('fade');
  void $('#menu').offsetWidth;
  $('#menu').classList.add('fade');
};

/* Customization */
function group(title, name, options, type = 'radio') {
  return `<fieldset><legend>${title}</legend><div class="chips">${Object.entries(options).map(([label, cost], i) =>
    `<label><input type="${type}" name="${name}" value="${label}" ${type === 'radio' && !i ? 'checked' : ''}><span>${label}${cost ? ` +₹${cost}` : ''}</span></label>`).join('')}</div></fieldset>`;
}
const zero = (...names) => Object.fromEntries(names.map(n => [n, 0]));

$('#menu').onclick = e => {
  if (!e.target.dataset.item) return;
  current = ITEMS[e.target.dataset.item];
  const bakery = current.cat === 4;
  const serving = current.cat === 3 ? zero('Iced') : current.name.includes('Iced') ? zero('Iced') : zero('Hot', 'Iced');
  const extras = bakery
    ? Object.fromEntries(['Whipped Cream', 'Caramel Drizzle', 'Cinnamon Dusting'].map(n => [n, ADDONS[n]]))
    : ADDONS;
  $('#itemForm').innerHTML = `<button type="button" class="x" data-close aria-label="Close">×</button>
    <h2>${current.name}</h2><p>${current.info}. Base price ₹${current.price}</p>
    ${group('Size', 'size', SIZES)}
    ${bakery ? group('Preparation', 'temp', zero('Warmed Up', 'Room Temperature'))
      : group('Serving style', 'temp', serving) + group('Milk', 'milk', MILKS) + group('Sweetness', 'sweet', zero('Regular', 'Less Sugar', 'No Sugar'))}
    ${group('Add-ons', 'addon', extras, 'checkbox')}
    <button class="btn wide" id="addBtn"></button>`;
  preview();
  $('#itemDlg').showModal();
};

function selection() {
  const f = new FormData($('#itemForm'));
  const size = f.get('size'), milk = f.get('milk'), addons = f.getAll('addon');
  const price = current.price + SIZES[size] + (MILKS[milk] || 0) + addons.reduce((s, a) => s + ADDONS[a], 0);
  const details = [size, f.get('temp'), milk, f.get('sweet') && 'Sweetness: ' + f.get('sweet'), ...addons].filter(Boolean).join(', ');
  return { name: current.name, details, price };
}
function preview() { $('#addBtn').textContent = 'Add to Cart · ' + money(selection().price); }
$('#itemForm').onchange = preview;
$('#itemForm').onsubmit = e => {
  e.preventDefault();
  const s = selection();
  const same = cart.find(c => c.name === s.name && c.details === s.details);
  same ? same.qty++ : cart.push({ ...s, qty: 1 });
  fresh = same ? cart.indexOf(same) : cart.length - 1;
  $('#itemDlg').close();
  renderCart();
};

/* Cart and totals */
function totals() {
  const sub = cart.reduce((s, c) => s + c.price * c.qty, 0);
  let discount = 0;
  if (promo === 'BREW10') discount = round(sub * 0.10);
  if (promo === 'HEARTH50' && sub > 250) discount = 50;
  const taxable = sub - discount;
  const gst = round(taxable * 0.05);
  const custom = $('#customTip').value;
  const tip = !cart.length ? 0 : custom !== '' ? round(Math.max(0, +custom || 0)) : round(taxable * tipPct / 100);
  return { sub, discount, gst, tip, total: round(taxable + gst + tip) };
}
function totalsHTML(t) {
  return `<dt>Subtotal</dt><dd>${money(t.sub)}</dd>
    ${t.discount ? `<dt>Promo (${promo})</dt><dd>−${money(t.discount)}</dd>` : ''}
    <dt>GST (5%)</dt><dd>${money(t.gst)}</dd><dt>Tip</dt><dd>${money(t.tip)}</dd>
    <dt class="grand">Grand Total</dt><dd class="grand">${money(t.total)}</dd>`;
}
function renderTotals() {
  const t = totals(), msg = $('#promoMsg');
  $('#totals').innerHTML = totalsHTML(t);
  if (promo) {
    msg.className = t.discount ? 'good' : 'bad';
    msg.textContent = t.discount ? `${promo} applied. You save ${money(t.discount)}.`
      : promo === 'HEARTH50' ? 'HEARTH50 needs a subtotal above ₹250.' : 'Add an item to use BREW10.';
  }
}
function renderCart() {
  $('#cart').innerHTML = cart.map((c, i) => `<div class="line${i === fresh ? ' new' : ''}">
    <div class="row"><strong>${c.name}</strong><strong>${money(c.price * c.qty)}</strong></div>
    <small>${c.details}</small>
    <div class="row"><span class="qty"><button data-i="${i}" data-d="-1" aria-label="Decrease quantity">−</button> ${c.qty} <button data-i="${i}" data-d="1" aria-label="Increase quantity">+</button></span>
    <button class="link" data-i="${i}" data-d="0">Remove</button></div></div>`).join('')
    || '<p class="empty">Your cup is empty.<br>Pick something from the menu.</p>';
  fresh = null;
  $('#billError').textContent = '';
  renderTotals();
}
$('#cart').onclick = e => {
  const { i, d } = e.target.dataset;
  if (i === undefined) return;
  cart[i].qty = +d ? cart[i].qty + +d : 0;
  cart = cart.filter(c => c.qty > 0);
  renderCart();
};

$('#promoForm').onsubmit = e => {
  e.preventDefault();
  const code = $('#promo').value.trim().toUpperCase();
  promo = ['BREW10', 'HEARTH50'].includes(code) ? code : '';
  renderTotals();
  if (!promo) {
    $('#promoMsg').className = 'bad';
    $('#promoMsg').textContent = code ? 'That code is not valid.' : 'Enter a promo code first.';
  }
};

function renderTips() {
  $('#tips').innerHTML = Object.entries(TIPS).map(([label, v]) =>
    `<label><input type="radio" name="tip" value="${v}" ${v === tipPct ? 'checked' : ''}><span>${label}</span></label>`).join('');
}
$('#tips').onchange = e => { tipPct = +e.target.value; $('#customTip').value = ''; renderTotals(); };
$('#customTip').oninput = () => {
  tipPct = $('#customTip').value === '' ? 0 : -1;
  renderTips();
  renderTotals();
};

/* Bill */
const PAY_ICONS = { UPI: '📱', Card: '💳', Cash: '💵' };

// Decorative random pattern that looks like a QR code. It cannot be scanned.
function sampleQR() {
  const n = 25;
  let cells = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    // distance from the centre of the nearest corner square, if inside its area
    const cx = x < 8 ? 3 : x >= n - 8 ? n - 4 : null;
    const cy = y < 8 ? 3 : y >= n - 8 && x < 8 ? n - 4 : null;
    const d = cx !== null && cy !== null ? Math.max(Math.abs(x - cx), Math.abs(y - cy)) : null;
    const dark = d === null ? Math.random() < 0.5 : d !== 2 && d < 4;
    if (dark) cells += `M${x} ${y}h1v1h-1z`;
  }
  return `<figure class="qr"><svg viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="Sample QR code" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${cells}" fill="#000"/></svg><figcaption>Sample QR for demo only. It cannot take payment.</figcaption></figure>`;
}
const payment = () => $('input[name=pay]:checked');
document.querySelectorAll('input[name=pay]').forEach(r => r.onchange = () => $('#billError').textContent = '');

$('#getBill').onclick = () => {
  const error = !cart.length ? 'Add at least one item to your order.' : !payment() ? 'Choose a payment mode.' : '';
  $('#billError').textContent = error;
  if (error) return;
  const id = 'BH-' + Date.now().toString(36).toUpperCase();
  const html = `<div class="ticket"><h2>Brew & Hearth Cafe</h2>
    <p>Order ID: ${id}<br>${new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}<br>
    Customer: <strong>${esc($('#custName').value.trim() || 'Guest')}</strong></p>
    ${cart.map(c => `<div class="line"><div class="row"><strong>${c.name} × ${c.qty}</strong><span>${money(c.price * c.qty)}</span></div>
      <small>${c.details} (${money(c.price)} each)</small></div>`).join('')}
    <dl>${totalsHTML(totals())}</dl>
    <p>Payment Mode: <strong>${PAY_ICONS[payment().value]} ${payment().value}</strong></p>
    ${payment().value === 'UPI' ? sampleQR() : ''}<p>Thank you. See you again soon!</p></div>`;
  $('#receipt').innerHTML = $('#printArea').innerHTML = html;
  $('#billDlg').showModal();
};
$('#print').onclick = () => window.print();
$('#newOrder').onclick = () => {
  cart = []; promo = ''; tipPct = 0; cat = 0;
  ['#custName', '#promo', '#customTip', '#search'].forEach(s => $(s).value = '');
  if (payment()) payment().checked = false;
  $('#promoMsg').textContent = $('#receipt').innerHTML = $('#printArea').innerHTML = '';
  $('#billDlg').close();
  $('#tabs').firstElementChild.click();
  renderTips();
  renderCart();
};

/* Feedback */
let rating = 0;
function renderStars() {
  [...$('#stars').children].forEach((b, i) => {
    b.classList.toggle('on', i < rating);
    b.setAttribute('aria-pressed', i + 1 === rating);
  });
}
$('#stars').innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('');
$('#stars').onclick = e => {
  if (!e.target.dataset.star) return;
  rating = +e.target.dataset.star;
  $('#fbError').textContent = '';
  renderStars();
};
$('#fbOpen').onclick = () => {
  rating = 0;
  renderStars();
  $('#fbForm').reset();
  $('#fbForm').hidden = false;
  $('#fbThanks').hidden = true;
  $('#fbError').textContent = '';
  $('#fbDlg').showModal();
};
$('#fbForm').onsubmit = e => {
  e.preventDefault();
  if (!rating) return $('#fbError').textContent = 'Choose a star rating first.';
  const who = new FormData(e.target).get('who').trim();
  $('#fbThanksText').textContent = `${who ? who + ', your' : 'Your'} ${rating}-star rating has been noted.`;
  $('#fbForm').hidden = true;
  $('#fbThanks').hidden = false;
};

document.addEventListener('click', e => {
  if (e.target.matches('[data-close]')) e.target.closest('dialog').close();
});

renderMenu();
renderTips();
renderCart();