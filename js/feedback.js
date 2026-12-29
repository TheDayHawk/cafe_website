// Feedback modal with a 5-star rating
(function (app) {
  const { find } = app.utils;
  let rating = 0;

  function renderStars() {
    [...find('#stars').children].forEach((star, index) => {
      star.classList.toggle('on', index < rating);
      star.setAttribute('aria-pressed', index + 1 === rating);
    });
  }

  function open() {
    rating = 0;
    renderStars();
    find('#fbForm').reset();
    find('#fbForm').hidden = false;
    find('#fbThanks').hidden = true;
    find('#fbError').textContent = '';
    find('#fbDlg').showModal();
  }

  function submit(event) {
    event.preventDefault();
    if (!rating) {
      find('#fbError').textContent = 'Choose a star rating first.';
      return;
    }
    const name = new FormData(event.target).get('who').trim();
    find('#fbThanksText').textContent =
      `${name ? name + ', your' : 'Your'} ${rating}-star rating has been noted.`;
    find('#fbForm').hidden = true;
    find('#fbThanks').hidden = false;
  }

  function init() {
    find('#stars').innerHTML = [1, 2, 3, 4, 5]
      .map(
        (value) =>
          `<button type="button" data-star="${value}" aria-label="${value} of 5 stars">★</button>`,
      )
      .join('');
    find('#stars').addEventListener('click', (event) => {
      if (!event.target.dataset.star) return;
      rating = Number(event.target.dataset.star);
      find('#fbError').textContent = '';
      renderStars();
    });
    find('#fbOpen').addEventListener('click', open);
    find('#fbForm').addEventListener('submit', submit);
  }

  app.feedback = { init };
})(window.CafeApp);
