// App start-up. Loaded last.
(function (app) {
  // Any element with data-close shuts the dialog it sits in
  document.addEventListener('click', (event) => {
    if (event.target.matches('[data-close]')) event.target.closest('dialog').close();
  });

  app.menu.init();
  app.cart.init();
  app.billing.init();
  app.feedback.init();
})(window.CafeApp);
