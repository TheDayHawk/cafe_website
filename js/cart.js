// Cart, promo codes, tip, GST and the order sidebar
(function (app) {
  const { data } = app;
  const { find, money, round } = app.utils;
  let items = [];
  let promoCode = '';
  let tipPercent = 0;
  let newLine = null; // index of the line to animate

  function getTotals() {
    const subtotal = items.reduce((sum, line) => sum + line.price * line.quantity, 0);
    const promo = data.promoCodes[promoCode];
    let discount = 0;
    if (promo && subtotal > promo.above) {
      discount =
        promo.type === 'percent'
          ? round((subtotal * promo.value) / 100)
          : Math.min(promo.value, subtotal);
    }
    const taxable = subtotal - discount;
    const gst = round(taxable * data.gstRate);
    const customTip = find('#customTip').value;
    let tip = 0;
    if (items.length) {
      tip =
        customTip !== ''
          ? round(Math.max(0, Number(customTip) || 0))
          : round((taxable * tipPercent) / 100);
    }
    return { subtotal, discount, gst, tip, total: round(taxable + gst + tip) };
  }

  // Used by both the sidebar and the receipt
  function totalsHTML(totals, code, gstRate = data.gstRate) {
    const discountRow = totals.discount
      ? `<dt>Promo (${code})</dt><dd>−${money(totals.discount)}</dd>`
      : '';
    return `<dt>Subtotal</dt><dd>${money(totals.subtotal)}</dd>
      ${discountRow}
      <dt>GST (${round(gstRate * 100)}%)</dt><dd>${money(totals.gst)}</dd>
      <dt>Tip</dt><dd>${money(totals.tip)}</dd>
      <dt class="grand">Grand Total</dt><dd class="grand">${money(totals.total)}</dd>`;
  }

  function showPromoMessage(text, isSuccess) {
    find('#promoMsg').textContent = text;
    find('#promoMsg').className = isSuccess ? 'good' : 'bad';
  }

  function renderTotals() {
    const totals = getTotals();
    find('#totals').innerHTML = totalsHTML(totals, promoCode);
    if (!promoCode) return;
    const { above } = data.promoCodes[promoCode];
    if (totals.discount)
      showPromoMessage(`${promoCode} applied. You save ${money(totals.discount)}.`, true);
    else if (above)
      showPromoMessage(`${promoCode} needs a subtotal above ₹${above}.`, false);
    else showPromoMessage(`Add an item to use ${promoCode}.`, false);
  }

  function render() {
    const lines = items.map(
      (line, index) => `<div class="line ${index === newLine ? 'new' : ''}">
      <div class="row"><strong>${line.name}</strong><strong>${money(line.price * line.quantity)}</strong></div>
      <small>${line.details}</small>
      <div class="row">
        <span class="qty">
          <button data-index="${index}" data-change="-1" aria-label="Decrease quantity">−</button>
          ${line.quantity}
          <button data-index="${index}" data-change="1" aria-label="Increase quantity">+</button>
        </span>
        <button class="link" data-index="${index}" data-change="0">Remove</button>
      </div>
    </div>`,
    );
    find('#cart').innerHTML =
      lines.join('') ||
      '<p class="empty">Your cup is empty.<br>Pick something from the menu.</p>';
    find('#billError').textContent = '';
    newLine = null;
    renderTotals();
  }

  function add(selection) {
    let index = items.findIndex(
      (line) => line.name === selection.name && line.details === selection.details,
    );
    if (index < 0) index = items.push({ ...selection, quantity: 0 }) - 1;
    items[index].quantity += 1;
    newLine = index;
    render();
  }

  function changeQuantity(event) {
    const { index, change } = event.target.dataset;
    if (index === undefined) return;
    items[index].quantity = Number(change) ? items[index].quantity + Number(change) : 0;
    items = items.filter((line) => line.quantity > 0);
    render();
  }

  function applyPromo(event) {
    event.preventDefault();
    const code = find('#promo').value.trim().toUpperCase();
    promoCode = Object.hasOwn(data.promoCodes, code) ? code : '';
    renderTotals();
    if (!promoCode)
      showPromoMessage(
        code ? 'That code is not valid.' : 'Enter a promo code first.',
        false,
      );
  }

  function renderTips() {
    find('#tips').innerHTML = Object.entries(data.tips)
      .map(
        ([label, value]) =>
          `<label><input type="radio" name="tip" value="${value}" ${value === tipPercent ? 'checked' : ''}><span>${label}</span></label>`,
      )
      .join('');
  }

  function renderPayments() {
    find('#payments').innerHTML = Object.entries(data.paymentIcons)
      .map(
        ([mode, icon]) =>
          `<label><input type="radio" name="pay" value="${mode}"><span>${icon} ${mode}</span></label>`,
      )
      .join('');
  }

  const getPaymentMode = () => find('input[name=pay]:checked')?.value;

  function reset() {
    items = [];
    promoCode = '';
    tipPercent = 0;
    ['#custName', '#promo', '#customTip'].forEach(
      (selector) => (find(selector).value = ''),
    );
    find('#promoMsg').textContent = '';
    renderPayments();
    renderTips();
    render();
  }

  function init() {
    find('#cart').addEventListener('click', changeQuantity);
    find('#promoForm').addEventListener('submit', applyPromo);
    find('#payments').addEventListener(
      'change',
      () => (find('#billError').textContent = ''),
    );
    find('#tips').addEventListener('change', (event) => {
      tipPercent = Number(event.target.value);
      find('#customTip').value = '';
      renderTotals();
    });
    find('#customTip').addEventListener('input', () => {
      tipPercent = find('#customTip').value === '' ? 0 : -1; // -1 unticks every chip
      renderTips();
      renderTotals();
    });
    reset();
  }

  app.cart = {
    init,
    add,
    reset,
    getTotals,
    totalsHTML,
    getPaymentMode,
    getItems: () => items.map((line) => ({ ...line })),
    getPromoCode: () => promoCode,
  };
})(window.CafeApp);
