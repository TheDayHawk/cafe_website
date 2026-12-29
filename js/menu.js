// Category tabs, search, menu grid and the customization modal
(function (app) {
  const { data } = app;
  const { find, money } = app.utils;
  let activeCategory = data.categories[0];
  let currentItem;

  function renderTabs() {
    find('#tabs').innerHTML = data.categories
      .map(
        (name) =>
          `<button data-category="${name}" aria-pressed="${name === activeCategory}">${name}</button>`,
      )
      .join('');
  }

  function renderMenu() {
    const query = find('#search').value.trim().toLowerCase();
    const cards = data.items.map((item, index) => {
      const inCategory =
        activeCategory === data.categories[0] || item.category === activeCategory;
      const matches = `${item.name} ${item.ingredients}`.toLowerCase().includes(query);
      if (!inCategory || !matches) return '';
      const badge = data.bestSellers.includes(item.name)
        ? '<span class="badge">★ Best seller</span>'
        : '';
      return `<article class="card">
        <div class="photo">${badge}${item.icon}<img src="https://images.unsplash.com/photo-${item.image}?w=500&q=70" alt="${item.name}" loading="lazy" onerror="this.remove()"></div>
        <div class="body">
          <h3>${item.name}</h3>
          <p>${item.ingredients}</p>
          <div class="row"><strong>₹${item.price}</strong><button class="btn" data-item="${index}">Customize</button></div>
        </div>
      </article>`;
    });
    find('#menu').innerHTML =
      cards.join('') || '<p>No items match. Try another word or choose ALL.</p>';
  }

  function selectCategory(name) {
    activeCategory = name;
    renderTabs();
    renderMenu();
    // Restart the fade animation
    const menu = find('#menu');
    menu.classList.remove('fade');
    void menu.offsetWidth;
    menu.classList.add('fade');
  }

  // A set of radio buttons or checkboxes. choices = { label: extraCost }
  function optionGroup(title, name, choices, type = 'radio') {
    const chips = Object.entries(choices).map(([label, cost], index) => {
      const checked = type === 'radio' && index === 0 ? 'checked' : '';
      const extra = cost ? ` +₹${cost}` : '';
      return `<label><input type="${type}" name="${name}" value="${label}" ${checked}><span>${label}${extra}</span></label>`;
    });
    return `<fieldset><legend>${title}</legend><div class="chips">${chips.join('')}</div></fieldset>`;
  }

  const free = (labels) => Object.fromEntries(labels.map((label) => [label, 0]));

  function openCustomizer(item) {
    currentItem = item;
    const isBakery = item.category === data.bakeryCategory;
    const addons = isBakery
      ? Object.fromEntries(data.bakeryAddons.map((name) => [name, data.addons[name]]))
      : data.addons;
    const preparation = isBakery
      ? optionGroup('Preparation', 'temperature', free(['Warmed Up', 'Room Temperature']))
      : optionGroup(
          'Serving style',
          'temperature',
          free(item.icedOnly ? ['Iced'] : ['Hot', 'Iced']),
        ) +
        optionGroup('Milk', 'milk', data.milks) +
        optionGroup('Sweetness', 'sweetness', free(data.sweetness));

    find('#itemForm').innerHTML =
      `<button type="button" class="x" data-close aria-label="Close">×</button>
      <h2>${item.name}</h2>
      <p>${item.ingredients}. Base price ₹${item.price}</p>
      ${optionGroup('Size', 'size', data.sizes)}
      ${preparation}
      ${optionGroup('Add-ons', 'addon', addons, 'checkbox')}
      <button class="btn wide" id="addButton"></button>`;
    updatePrice();
    find('#itemDlg').showModal();
  }

  function readSelection() {
    const form = new FormData(find('#itemForm'));
    const size = form.get('size');
    const milk = form.get('milk');
    const sweetness = form.get('sweetness');
    const addons = form.getAll('addon');
    const addonTotal = addons.reduce((sum, name) => sum + data.addons[name], 0);
    const price =
      currentItem.price + data.sizes[size] + (data.milks[milk] || 0) + addonTotal;
    const details = [
      size,
      form.get('temperature'),
      milk,
      sweetness && `Sweetness: ${sweetness}`,
      ...addons,
    ]
      .filter(Boolean)
      .join(', ');
    return { name: currentItem.name, details, price };
  }

  function updatePrice() {
    find('#addButton').textContent = `Add to Cart · ${money(readSelection().price)}`;
  }

  function init() {
    find('#search').addEventListener('input', renderMenu);
    find('#tabs').addEventListener('click', (event) => {
      const { category } = event.target.dataset;
      if (category) selectCategory(category);
    });
    find('#menu').addEventListener('click', (event) => {
      const { item } = event.target.dataset;
      if (item) openCustomizer(data.items[item]);
    });
    find('#itemForm').addEventListener('change', updatePrice);
    find('#itemForm').addEventListener('submit', (event) => {
      event.preventDefault();
      app.cart.add(readSelection());
      find('#itemDlg').close();
    });
    renderTabs();
    renderMenu();
  }

  function reset() {
    find('#search').value = '';
    selectCategory(data.categories[0]);
  }

  app.menu = { init, reset };
})(window.CafeApp);
