// Receipts, demo QR, printing and the Previous Bills history
(function (app) {
  const { data, storage, cart } = app;
  const { find, money, escape } = app.utils;
  let lastBill = null; // stops the same order being saved twice
  let lastKey = '';

  // Decorative random pattern that looks like a QR code. It cannot be scanned.
  function sampleQR() {
    const size = 25;
    let cells = '';
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        // Distance from the centre of a corner square, if inside its area
        const cx = x < 8 ? 3 : x >= size - 8 ? size - 4 : null;
        const cy = y < 8 ? 3 : y >= size - 8 && x < 8 ? size - 4 : null;
        const ring =
          cx !== null && cy !== null
            ? Math.max(Math.abs(x - cx), Math.abs(y - cy))
            : null;
        const dark = ring === null ? Math.random() < 0.5 : ring !== 2 && ring < 4;
        if (dark) cells += `M${x} ${y}h1v1h-1z`;
      }
    }
    return `<svg viewBox="-2 -2 29 29" role="img" aria-label="Sample QR code" shape-rendering="crispEdges"><rect x="-2" y="-2" width="29" height="29" fill="#fff"/><path d="${cells}"/></svg>`;
  }

  function receiptHTML(bill) {
    const lines = bill.items.map(
      (line) => `<div class="line">
      <div class="row"><strong>${escape(line.name)} × ${line.quantity}</strong><span>${money(line.price * line.quantity)}</span></div>
      <small>${escape(line.details)} (${money(line.price)} each)</small>
    </div>`,
    );
    const qr = bill.qr
      ? `<figure class="qr">${bill.qr}<figcaption>Sample QR for demo only. It cannot take payment.</figcaption></figure>`
      : '';
    return `<div class="ticket">
      <h2>Brew & Hearth Cafe</h2>
      <p>Order ID: ${escape(bill.id)}<br>${escape(bill.date)}<br>Customer: <strong>${escape(bill.customer)}</strong></p>
      ${lines.join('')}
      <dl>${cart.totalsHTML(bill.totals, bill.promoCode, bill.gstRate)}</dl>
      <p>Payment Mode: <strong>${data.paymentIcons[bill.payment] || ''} ${escape(bill.payment)}</strong></p>
      ${qr}
      <p>Thank you. See you again soon!</p>
    </div>`;
  }

  function showReceipt(bill, fromHistory, warning = '') {
    const html = receiptHTML(bill);
    find('#receipt').innerHTML = (warning && `<p class="error">${warning}</p>`) + html;
    find('#printArea').innerHTML = html;
    find('#newOrder').hidden = fromHistory;
    find('#backToBills').hidden = !fromHistory;
    find('#billDlg').showModal();
  }

  function generateBill() {
    const items = cart.getItems();
    const payment = cart.getPaymentMode();
    const error = !items.length
      ? 'Add at least one item to your order.'
      : !payment
        ? 'Choose a payment mode.'
        : '';
    find('#billError').textContent = error;
    if (error) return;

    const order = {
      customer: find('#custName').value.trim() || 'Guest',
      payment,
      items,
      totals: cart.getTotals(),
      gstRate: data.gstRate,
    };
    order.promoCode = order.totals.discount ? cart.getPromoCode() : '';

    const key = JSON.stringify(order);
    let warning = '';
    if (key !== lastKey || !storage.getBills().some((bill) => bill.id === lastBill.id)) {
      lastKey = key;
      lastBill = {
        id: 'BH-' + Date.now().toString(36).toUpperCase(),
        date: new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
        }),
        ...order,
        qr: payment === 'UPI' ? sampleQR() : '',
      };
      if (!storage.saveBill(lastBill))
        warning = 'This bill could not be saved to history.';
      updateCount();
    }
    showReceipt(lastBill, false, warning);
  }

  function updateCount() {
    const count = storage.getBills().length;
    find('#billsOpen').textContent = count ? `Bills (${count})` : 'Bills';
  }

  function renderHistory() {
    const all = storage.getBills();
    const query = find('#billSearch').value.trim().toLowerCase();
    const matches = all.filter((bill) =>
      `${bill.customer} ${bill.id}`.toLowerCase().includes(query),
    );
    const rows = matches.map(
      (bill) => `<div class="bill-row">
      <div class="row"><strong>${escape(bill.id)}</strong><strong>${money(bill.totals.total)}</strong></div>
      <small>${escape(bill.date)}</small>
      <div class="row">
        <span>${escape(bill.customer)}, ${data.paymentIcons[bill.payment] || ''} ${escape(bill.payment)}</span>
        <button class="btn" data-bill="${escape(bill.id)}">View / Print</button>
      </div>
    </div>`,
    );
    const emptyText = all.length
      ? 'No bills match your search.'
      : 'No bills saved yet. Your first bill will appear here.';
    find('#billList').innerHTML = rows.join('') || `<p class="empty">${emptyText}</p>`;
    find('#clearBills').hidden = !all.length;
  }

  function openHistory() {
    renderHistory();
    find('#billsDlg').showModal();
  }

  function init() {
    find('#getBill').addEventListener('click', generateBill);
    find('#print').addEventListener('click', () => window.print());
    find('#newOrder').addEventListener('click', () => {
      lastKey = '';
      cart.reset();
      app.menu.reset();
      find('#billDlg').close();
    });
    find('#billsOpen').addEventListener('click', () => {
      find('#billSearch').value = '';
      openHistory();
    });
    find('#billSearch').addEventListener('input', renderHistory);
    find('#billList').addEventListener('click', (event) => {
      const bill = storage
        .getBills()
        .find((saved) => saved.id === event.target.dataset.bill);
      if (!bill) return;
      find('#billsDlg').close();
      showReceipt(bill, true);
    });
    find('#backToBills').addEventListener('click', () => {
      find('#billDlg').close();
      openHistory();
    });
    find('#clearBills').addEventListener('click', () => {
      if (!window.confirm('Delete all saved bills? This cannot be undone.')) return;
      storage.clearBills();
      updateCount();
      renderHistory();
    });
    // Keep the count right if bills change in another tab
    window.addEventListener('storage', updateCount);
    updateCount();
  }

  app.billing = { init };
})(window.CafeApp);
