// Tarif narxlarini GET /api/plans dan olib kartalarni yangilaydi.
// API ishlamasa (yoki lokal fayl sifatida ochilganda) HTML'dagi qiymatlar qoladi.
(function () {
  'use strict';

  if (location.protocol === 'file:') return; // lokal faylda API yo'q

  function formatPrice(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
  }

  function limitsList(plan) {
    var items = [
      plan.limits.branches + ' filial',
      plan.limits.users + ' xodim',
      plan.limits.products + ' tovar',
      plan.features.onlineOrders ? 'Onlayn vitrina va Telegram buyurtma' : 'Onlayn vitrina — yo\'q',
      plan.features.import ? 'Excel import' : 'Excel import — yo\'q'
    ];
    return items;
  }

  function render(plans) {
    plans.forEach(function (plan) {
      var card = document.querySelector('#plans [data-code="' + plan.code + '"]');
      if (!card) return;
      var price = card.querySelector('.price');
      if (price) price.innerHTML = formatPrice(plan.monthlyPrice) + '<small>/oy</small>';
      var list = card.querySelector('.limits');
      if (list) {
        list.innerHTML = '';
        limitsList(plan).forEach(function (text) {
          var li = document.createElement('li');
          li.textContent = text;
          list.appendChild(li);
        });
      }
    });
  }

  fetch('/api/plans')
    .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
    .then(function (plans) { if (Array.isArray(plans)) render(plans); })
    .catch(function () { /* HTML'dagi qiymatlar qoladi */ });
})();
