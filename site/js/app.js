(function () {
  'use strict';
  var KEY = 'draftbanket_cart_v2';
  // Root-relative image paths so the cart and search also work on inner pages.
  ITEMS.forEach(function (item) { if (item.img && item.img.indexOf('assets/') === 0) item.img = '/' + item.img; });
  var hiddenCategories = new Set(['profiteroles', 'sandwiches', 'burgers', 'quiches', 'cheesecakes', 'kimchi']);
  var products = ITEMS.filter(function (item) {
    return item.type === 'ready-box' || item.type === 'set' || (item.type === 'snack' && !hiddenCategories.has(item.category));
  });
  var byId = Object.fromEntries(products.map(function (item) { return [item.id, item]; }));
  var cart = loadCart();
  var $ = function (id) { return document.getElementById(id); };
  var money = function (n) { return n.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' BYN'; };
  var shortMoney = function (n) { return n.toLocaleString('ru-RU', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }) + ' BYN'; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  function validQty(item, qty) { return item.available !== false && Number.isInteger(qty) && qty >= item.minQty && (qty - item.minQty) % item.qtyStep === 0; }
  function loadCart() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!saved.savedAt || Date.now() - saved.savedAt > 48 * 3600000) return {};
      var clean = {};
      Object.keys(saved.items || {}).forEach(function (id) {
        if (byId[id] && validQty(byId[id], saved.items[id])) clean[id] = saved.items[id];
      });
      return clean;
    } catch (_) { return {}; }
  }
  function saveCart() { try { localStorage.setItem(KEY, JSON.stringify({ savedAt: Date.now(), items: cart })); } catch (_) {} }
  function lineTotal(item, qty) { return item.bundlePrice ? item.bundlePrice * qty / item.minQty : item.price * qty; }
  function subtotal() { return Object.keys(cart).reduce(function (sum, id) { return sum + lineTotal(byId[id], cart[id]); }, 0); }
  function lineCount() { return Object.keys(cart).length; }
  var GIFT_THRESHOLD = 200;
  var BIRTHDAY_DISCOUNT_RATE = 0.10;
  var GIFT_ITEM_ID = 'br1'; // шпинатный рулет (с 10.11.2026; до этого — малый бокс профитролей от 300 BYN)
  function giftItem() { return byId[GIFT_ITEM_ID]; }
  // Promos don't stack. Everyone gets the gift (spinach roll) from 200 BYN; a birthday customer
  // chooses between that gift and the 10% discount (below 200 BYN only the discount applies).
  // Fixed-price sets are excluded from both promotions.
  function giftSubtotal() { return Object.keys(cart).reduce(function (sum, id) { return byId[id].type === 'set' ? sum : sum + lineTotal(byId[id], cart[id]); }, 0); }
  function giftAvailable() { return giftSubtotal() >= GIFT_THRESHOLD && !!giftItem(); }
  function birthdayChecked() { var box = $('birthdayDiscount'); return !!(box && box.checked && discountBase() > 0); }
  function birthdayPerk() { var picked = document.querySelector('input[name="birthdayPerk"]:checked'); return picked ? picked.value : 'discount'; }
  function discountApplied() { return !promoReady() && birthdayChecked() && (!giftAvailable() || birthdayPerk() === 'discount'); }
  function giftEligible() { return giftAvailable() && !discountApplied() && !promoApplied(); }
  function discountBase() { return Object.keys(cart).reduce(function (sum, id) { return byId[id].type === 'set' || byId[id].noDiscount ? sum : sum + lineTotal(byId[id], cart[id]); }, 0); }
  function promoBase() {
    return Object.keys(cart).reduce(function (sum, id) {
      return NY27.eligible(byId[id]) ? sum + lineTotal(byId[id], cart[id]) : sum;
    }, 0);
  }
  function promoInput() { return $('orderPromo').value.trim().toUpperCase(); }
  var promoKey = 'draftCateringOrderPromo';
  var promoBanner = $('giveawayPromo');
  var promoParams = new URLSearchParams(location.search);
  var promoLink = promoBanner && promoParams.get('promo') === NY27.code &&
    promoParams.get('utm_source') === 'instagram' && promoParams.get('utm_medium') === 'direct' &&
    promoParams.get('utm_campaign') === 'new_year_giveaway_2027';
  var selectedPromo = promoLink && NY27.isActive() ? NY27.code : '';
  var promoFeedback = '';
  var promoGift = false;
  var displayedPromoDiscount = 0;
  try {
    var savedPromo = sessionStorage.getItem(promoKey);
    if (savedPromo === 'removed') selectedPromo = '';
    else if (savedPromo === NY27.code || savedPromo === NY27.code + ':gift' || selectedPromo) {
      selectedPromo = NY27.code;
      promoGift = savedPromo === NY27.code + ':gift';
      sessionStorage.setItem(promoKey, promoGift ? selectedPromo + ':gift' : selectedPromo);
    }
  } catch (_) {}

  function selectPromo(value, removed) {
    selectedPromo = value;
    promoGift = false;
    promoFeedback = '';
    $('orderPromo').value = value;
    try {
      if (value || removed) sessionStorage.setItem(promoKey, value || 'removed');
      else sessionStorage.removeItem(promoKey);
    } catch (_) {}
    render();
  }

  function promoReady() { return selectedPromo === NY27.code && NY27.isActive() && promoBase() > 0; }
  function promoGiftChosen() { return promoReady() && giftAvailable() && promoGift; }
  function promoApplied() { return promoReady() && !promoGiftChosen(); }
  function promoSavings() { return Math.round(promoBase() * NY27.rate * 100) / 100; }
  function discountAmount() {
    if (promoApplied()) return promoSavings();
    return discountApplied() ? Math.round(discountBase() * BIRTHDAY_DISCOUNT_RATE * 100) / 100 : 0;
  }
  function delivery() {
    var method = $('fulfillment').value;
    if (method === 'pickup') return 0;
    if (method === 'minsk') return subtotal() >= 500 ? 0 : 20;
    return null;
  }
  function ecommerceProduct(item, qty) {
    return { id: item.id, name: item.name, price: item.price, category: item.category || item.type, quantity: qty };
  }
  function pushEcommerce(action, products, actionField) {
    if (!window.dataLayer) return;
    var payload = {}; payload[action] = { products: products };
    if (actionField) payload[action].actionField = actionField;
    window.dataLayer.push({ ecommerce: Object.assign({ currencyCode: 'BYN' }, payload) });
  }
  function changeQty(id, direction) {
    var item = byId[id]; if (!item) return;
    var current = cart[id] || 0;
    var next = direction === 'remove' ? 0 : current === 0 ? item.minQty : current + (direction === 'plus' ? item.qtyStep : -item.qtyStep);
    var delta = next - current;
    if (delta > 0) pushEcommerce('add', [ecommerceProduct(item, delta)]);
    else if (delta < 0) pushEcommerce('remove', [ecommerceProduct(item, -delta)]);
    if (next < item.minQty) delete cart[id]; else cart[id] = next;
    saveCart(); render();
  }
  function control(id, label) {
    var item = byId[id], qty = cart[id] || 0;
    if (!item) return '';
    if (item.available === false) return '<button class="add-btn" type="button" disabled>Цена уточняется</button>';
    if (!qty) return '<button class="add-btn" data-action="plus" data-id="' + id + '">' + esc(label || 'Добавить') + '</button>';
    return '<div class="qty-stepper"><button data-action="minus" data-id="' + id + '" aria-label="Уменьшить">−</button><span>' + qty + '</span><button data-action="plus" data-id="' + id + '" aria-label="Увеличить">+</button></div>';
  }
  function itemUnit(item, qty) {
    if (item.priceUnit === 'кг') return 'кг';
    if (item.priceUnit === 'чизкейк') {
      var cakeMod10 = qty % 10, cakeMod100 = qty % 100;
      if (cakeMod10 === 1 && cakeMod100 !== 11) return 'чизкейк';
      if (cakeMod10 >= 2 && cakeMod10 <= 4 && (cakeMod100 < 12 || cakeMod100 > 14)) return 'чизкейка';
      return 'чизкейков';
    }
    if (item.priceUnit === 'пирог') {
      var pieMod10 = qty % 10, pieMod100 = qty % 100;
      if (pieMod10 === 1 && pieMod100 !== 11) return 'пирог';
      if (pieMod10 >= 2 && pieMod10 <= 4 && (pieMod100 < 12 || pieMod100 > 14)) return 'пирога';
      return 'пирогов';
    }
    if (item.priceUnit === 'торт') {
      var cakeTen = qty % 10, cakeHundred = qty % 100;
      if (cakeTen === 1 && cakeHundred !== 11) return 'торт';
      if (cakeTen >= 2 && cakeTen <= 4 && (cakeHundred < 12 || cakeHundred > 14)) return 'торта';
      return 'тортов';
    }
    if (item.priceUnit !== 'рулет') return 'шт.';
    var mod10 = qty % 10, mod100 = qty % 100;
    if (mod10 === 1 && mod100 !== 11) return 'рулет';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'рулета';
    return 'рулетов';
  }
  function priceSummary(item) {
    if (item.available === false) return '<div class="card-price">Цена уточняется</div>';
    var qty = cart[item.id] || item.minQty;
    var singleUnit = item.priceUnit || 'шт.';
    return '<div class="card-price">' + shortMoney(lineTotal(item, qty)) + ' / ' + qty + ' ' + itemUnit(item, qty) + '</div><small>' + shortMoney(item.price) + ' за 1 ' + singleUnit + '</small>';
  }
  // Фото карточки меню: одно фото или галерея, если у позиции несколько фото (item.images).
  // Пути к фото в data.js относительные (assets/...) — на внутренних страницах делаем их от корня сайта.
  function assetUrl(src) { return /^(\/|https?:|data:)/.test(src) ? src : '/' + src; }
  function cardPhoto(item) {
    var images = item.images && item.images.length > 1 ? item.images : null;
    var badge = item.badge ? '<span class="card-badge">' + esc(item.badge) + '</span>' : '';
    if (!images) return '<div class="card-photo">' + badge + '<img src="' + assetUrl(item.img) + '" alt="' + esc(item.name) + '" loading="lazy"></div>';
    return '<div class="card-photo ready-box-gallery ready-box-gallery-cover" data-gallery aria-label="Фотографии: ' + esc(item.name) + '">' + badge + '<div class="ready-box-gallery-track">' +
      images.map(function (src, i) { return '<picture><img src="' + assetUrl(src) + '" alt="' + esc(item.name) + (i ? ', фото ' + (i + 1) : '') + '" loading="lazy"></picture>'; }).join('') +
      '</div><button class="gallery-arrow gallery-arrow-prev" type="button" data-gallery-prev aria-label="Предыдущее фото">←</button><button class="gallery-arrow gallery-arrow-next" type="button" data-gallery-next aria-label="Следующее фото">→</button>' +
      '<div class="gallery-dots" aria-hidden="true">' + images.map(function (_, i) { return '<span' + (i ? '' : ' class="active"') + '></span>'; }).join('') + '</div></div>';
  }
  function initGalleryDots(root) {
    root.querySelectorAll('[data-gallery], #new-year-items .ready-box-gallery').forEach(function (gallery) {
      if (gallery.dataset.dotsReady) return;
      gallery.dataset.dotsReady = '1';
      var track = gallery.querySelector('.ready-box-gallery-track');
      var dots = gallery.querySelectorAll('.gallery-dots span');
      var photos = gallery.closest('#new-year-items') ? track.querySelectorAll('img') : [];
      function updateSlide() {
        var active = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
        dots.forEach(function (dot, index) { dot.classList.toggle('active', index === active); });
        var photo = photos[active];
        if (photo && photo.naturalWidth && photo.naturalHeight) {
          gallery.style.aspectRatio = photo.naturalWidth + ' / ' + photo.naturalHeight;
        }
      }
      track.addEventListener('scroll', updateSlide, { passive: true });
      if (photos.length) {
        track.addEventListener('load', updateSlide, true);
        updateSlide();
      }
    });
  }

  function simpleCard(item) {
      var note = item.note ? '<div class="card-weight">' + esc(item.note) + '</div>' : '';
      var orderText = item.orderLabel || (item.qtyStep === item.minQty
        ? 'Заказ кратно ' + item.minQty + ' шт.'
        : 'Минимум ' + item.minQty + ' шт., далее по ' + item.qtyStep + ' шт.');
      var orderNote = item.hideOrderLabel ? '' : '<div class="quantity-rule">' + esc(orderText) + '</div>';
      var weight = item.weight ? '<div class="card-weight">Вес: ' + esc(item.weight) + '</div>' : '';
      return '<article class="card card-simple">' + cardPhoto(item) + '<div class="card-body"><div class="card-name">' + esc(item.name) + '</div>' + weight + note + orderNote + '<div class="card-footer"><div class="card-price-block" data-price-summary="' + item.id + '">' + priceSummary(item) + '</div><div class="card-action" data-control="' + item.id + '"></div></div></div></article>';
  }
  // Горячее — большие карточки в стиле готовых боксов (фото слева / сверху на телефоне, крупное название и цена).
  function featuredItemCard(item) {
    var images = item.images && item.images.length ? item.images : [item.img];
    var badge = item.badge ? '<span class="card-badge">' + esc(item.badge) + '</span>' : '';
    var gallery = '<div class="ready-box-gallery ready-box-gallery-cover"' + (images.length > 1 ? ' data-gallery' : '') + ' aria-label="Фотографии: ' + esc(item.name) + '">' + badge + '<div class="ready-box-gallery-track">' +
      images.map(function (src, i) { return '<picture><img src="' + assetUrl(src) + '" alt="' + esc(item.name) + (i ? ', фото ' + (i + 1) : '') + '" loading="lazy"></picture>'; }).join('') + '</div>' +
      (images.length > 1 ? '<button class="gallery-arrow gallery-arrow-prev" type="button" data-gallery-prev aria-label="Предыдущее фото">←</button><button class="gallery-arrow gallery-arrow-next" type="button" data-gallery-next aria-label="Следующее фото">→</button><div class="gallery-dots" aria-hidden="true">' + images.map(function (_, i) { return '<span' + (i ? '' : ' class="active"') + '></span>'; }).join('') + '</div>' : '') + '</div>';
    var isNewYear = item.category === 'new-year';
    var priceUnit = isNewYear ? '' : '<span>за 1 ' + esc(item.priceUnit || 'шт.') + '</span>';
    var description = item.description ? '<p>' + esc(item.description) + '</p>' : '';
    var composition = item.composition ? '<p class="ready-box-note">Состав: ' + esc(item.composition) + '</p>' : '';
    var order = item.orderLabel ? '<p class="ready-box-note">' + esc(item.orderLabel) + '</p>' : '';
    return '<article id="' + item.id + '" class="ready-box hot-box">' + gallery + '<div class="ready-box-content"><span class="ready-box-kicker">' + (isNewYear ? '' : 'Горячее · ') + '<span class="ready-box-weight">' + esc(item.weight || '') + '</span></span>' +
      '<h3><span>' + esc(item.name) + '</span></h3>' + description + composition + order +
      '<div class="ready-box-order"><div class="ready-box-price"><strong>' + shortMoney(item.price) + '</strong>' + priceUnit + '</div><div class="ready-box-action" data-control="' + item.id + '"></div></div></div></article>';
  }
  function renderCatalog() {
    if (!$('catalog')) return;
    var categories = CATEGORIES.filter(function (category) { return category.id !== 'sets' && !hiddenCategories.has(category.id); });
    $('categoryNav').innerHTML = '<a class="chip" href="#ready-boxes">Готовые боксы</a>' + categories.map(function (c) { return '<a class="chip' + (c.chip ? ' chip-new' : '') + '" href="#cat-' + c.id + '">' + esc(c.chip || c.title) + '</a>'; }).join('');
    $('catalog').innerHTML = categories.map(function (category) {
      if (category.id === 'hot') {
        return '<section class="category-section" id="cat-hot"><h2>' + esc(category.title) + '</h2><div class="ready-grid hot-grid">' +
          products.filter(function (item) { return item.type === 'snack' && item.category === 'hot'; }).map(featuredItemCard).join('') + '</div></section>';
      }
      return '<section class="category-section" id="cat-' + category.id + '"><h2>' + esc(category.title) + '</h2><div class="grid">' + products.filter(function (item) { return item.type === 'snack' && item.category === category.id; }).map(function (item) {
        if (['bruschette', 'rolls', 'croissants', 'crostini', 'biscuit-rolls', 'salads', 'tartlets', 'desserts', 'pies', 'napoleons', 'hot'].indexOf(item.category) !== -1) return simpleCard(item);
        return '<article class="card"><div class="card-photo"><img src="' + item.img + '" alt="' + esc(item.name) + '" loading="lazy"></div><div class="card-body"><div class="card-name">' + esc(item.name) + '</div><div class="card-weight">' + esc(item.weight) + '</div><div class="card-desc">' + esc(item.description) + '</div><div class="card-composition">' + esc(item.composition) + '</div><div class="quantity-rule">От ' + item.minQty + ' шт., далее + ' + item.qtyStep + ' шт.</div><div class="card-footer"><div><div class="card-price">' + money(item.price) + ' / шт.</div><small>Минимум ' + money(item.price * item.minQty) + '</small></div><div class="card-action" data-control="' + item.id + '"></div></div></div></article>';
      }).join('') + '</div></section>';
    }).join('');
    initGalleryDots($('catalog'));
  }
  // Карточки раздела меню на отдельной странице (например, /goryachee-na-prazdnichnyy-stol/): <div data-menu-category="hot">
  function renderMenuBlocks() {
    document.querySelectorAll('[data-menu-category]').forEach(function (box) {
      var id = box.getAttribute('data-menu-category');
      if (id !== 'new-year' && !CATEGORIES.some(function (category) { return category.id === id; })) return;
      var html = products.filter(function (item) { return item.type === 'snack' && item.category === id; }).map(id === 'hot' || id === 'new-year' ? featuredItemCard : simpleCard).join('');
      if (html) { box.innerHTML = html; initGalleryDots(box); }
    });
  }
  function renderCart() {
    var ids = Object.keys(cart);
    $('cartCount').hidden = ids.length === 0;
    $('cartCount').textContent = String(ids.length);
    $('cartFooter').hidden = ids.length === 0;
    var giftBanner = giftEligible() ? '<div class="cart-line cart-line-gift"><img src="' + giftItem().img + '" alt=""><div class="cart-line-info"><div class="cart-gift-row"><div class="cart-line-name">' + esc(giftItem().name) + '</div><span class="cart-gift-tag">В подарок</span></div><div class="cart-line-price"><span class="cart-gift-strike">' + money(giftItem().price) + '</span>Бесплатно</div><div class="cart-gift-note">Подарок не суммируется со скидкой именинника и промокодами</div></div></div>' : '';
    $('cartPromo').hidden = !ids.length;
    $('cartItems').innerHTML = (ids.length ? ids.map(function (id) {
      var item = byId[id], qty = cart[id];
      return '<div class="cart-line"><img src="' + item.img + '" alt=""><div class="cart-line-info"><div class="cart-line-name">' + esc(item.name) + '</div><div class="cart-line-price">' + money(item.price) + ' × ' + qty + ' = ' + money(lineTotal(item, qty)) + '</div><div class="cart-line-controls">' + control(id) + '<button class="remove-btn" data-action="remove" data-id="' + id + '">Удалить</button></div></div></div>';
    }).join('') : '<div class="cart-empty">Корзина пока пуста.<br>Добавьте готовый бокс или закуски из конструктора.</div>') + giftBanner;
    var discount = discountAmount();
    $('cartTotal').textContent = money(subtotal() - discount);
    var birthdayLine = $('cartBirthdayDiscount');
    birthdayLine.hidden = !discountApplied();
    birthdayLine.textContent = 'Скидка именинника: −' + money(discount);
    renderSummary();
  }
  function renderSummary() {
    var fee = delivery();
    var sub = subtotal();
    var discount = discountAmount();
    var afterDiscount = sub - discount;
    var choice = $('birthdayChoice'), hint = $('birthdayHint');
    var applied = promoApplied();
    var offerChoice = promoReady() && giftAvailable();
    $('promoPerkChoice').hidden = !offerChoice;
    $('promoPerkDiscount').checked = !promoGiftChosen();
    $('promoPerkGift').checked = promoGiftChosen();
    $('promoPerkSavings').textContent = 'Экономия ' + money(offerChoice ? promoSavings() : 0);
    displayedPromoDiscount = applied ? discount : 0;
    var eligibleTotal = applied ? promoBase() : 0;
    var status = promoFeedback;
    if (!status && selectedPromo) {
      if (!NY27.isActive()) status = 'Срок промокода истёк. Заказ можно оформить по текущему итогу.';
      else if (promoGiftChosen()) status = 'Шпинатный рулет добавлен в подарок. Можно снова выбрать скидку NY27.';
      else if (!applied) status = 'Код сохранён. Скидка появится, когда в корзине будут подходящие товары.';
      else {
        status = 'Промокод ' + selectedPromo + ': −' + money(discount) + '.';
        if (eligibleTotal < sub) status += ' Скидка рассчитана на подходящие товары на сумму ' + money(eligibleTotal) + '.';
        if (!offerChoice) status += ' Не суммируется с другими скидками и предложениями.';
      }
    }
    $('orderPromoStatus').textContent = status;
    $('removeOrderPromo').hidden = !selectedPromo;
    $('applyOrderPromo').hidden = Boolean(selectedPromo && promoInput() === selectedPromo);
    if (choice) {
      $('birthdayDiscount').closest('label').hidden = promoReady() || discountBase() <= 0;
      choice.hidden = promoReady() || !birthdayChecked() || !giftAvailable();
      hint.hidden = promoReady() || !birthdayChecked() || giftAvailable();
      $('birthdayDiscountValue').textContent = 'Экономия ' + money(Math.round(discountBase() * BIRTHDAY_DISCOUNT_RATE * 100) / 100);
      $('birthdayGiftValue').textContent = (giftItem() ? giftItem().weight + ' · ' : '') + 'стоимость ' + money(giftItem() ? giftItem().price : 0);
    }
    var html = '<div>Закуски: <strong>' + money(sub) + '</strong></div>';
    if (discount > 0) html += '<div class="summary-discount">Скидка ' + (promoApplied() ? 'по промокоду' : 'ко дню рождения') + ' (−10%): <strong>−' + money(discount) + '</strong></div>';
    html += '<div>Доставка: <strong>' + (fee === null ? 'уточнит администратор' : money(fee)) + '</strong></div>';
    if (giftEligible()) html += '<div class="summary-gift"><img src="' + giftItem().img + '" alt=""><div class="summary-gift-text"><div class="cart-gift-row"><strong>' + esc(giftItem().name) + '</strong><span class="cart-gift-tag">В подарок</span></div><span><span class="cart-gift-strike">' + money(giftItem().price) + '</span>Бесплатно</span><div class="cart-gift-note">Подарок не суммируется со скидкой именинника и промокодами</div></div></div>';
    html += '<div>Предварительный итог: <strong>' + (fee === null ? money(afterDiscount) + ' + доставка' : money(afterDiscount + fee)) + '</strong></div>';
    $('checkoutSummary').innerHTML = html;
  }
  function render() {
    document.querySelectorAll('[data-control]').forEach(function (el) { el.innerHTML = control(el.dataset.control, el.dataset.addLabel); });
    document.querySelectorAll('[data-price-summary]').forEach(function (el) {
      var item = byId[el.dataset.priceSummary];
      if (item) el.innerHTML = priceSummary(item);
    });
    renderCart();
  }
  function show(view) { ['viewCart', 'viewCheckout', 'viewSuccess'].forEach(function (id) { $(id).hidden = id !== view; }); }
  function open() { $('cartOverlay').classList.add('open'); document.body.style.overflow = 'hidden'; }
  function close() { $('cartOverlay').classList.remove('open'); document.body.style.overflow = ''; }
  function closeMenu() {
    $('mobileMenu').hidden = true;
    $('menuToggle').setAttribute('aria-expanded', 'false');
    $('menuToggle').setAttribute('aria-label', 'Открыть меню');
  }
  function toggleMenu() {
    var willOpen = $('mobileMenu').hidden;
    $('mobileMenu').hidden = !willOpen;
    $('menuToggle').setAttribute('aria-expanded', String(willOpen));
    $('menuToggle').setAttribute('aria-label', willOpen ? 'Закрыть меню' : 'Открыть меню');
  }
  function normalizeSearch(value) {
    return String(value || '').toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').replace(/[ьъ]/g, '').trim();
  }
  function searchCategory(item) {
    if (item.type === 'ready-box') return 'Готовый бокс';
    if (item.type === 'set') return 'Готовый набор';
    var category = CATEGORIES.find(function (entry) { return entry.id === item.category; });
    return category ? category.title : 'Позиция меню';
  }
  function renderSearchResults(value) {
    var query = normalizeSearch(value);
    if (!query) {
      $('searchResults').innerHTML = '<div class="search-empty">Введите название блюда или ингредиента</div>';
      return;
    }
    var matches = products.filter(function (item) { return normalizeSearch(item.name).indexOf(query) !== -1; }).sort(function (a, b) {
      return Number(normalizeSearch(b.name).startsWith(query)) - Number(normalizeSearch(a.name).startsWith(query));
    }).slice(0, 12);
    $('searchResults').innerHTML = matches.length ? matches.map(function (item) {
      return '<button class="search-result" type="button" data-search-result="' + esc(item.id) + '"><img src="' + item.img + '" alt=""><span class="search-result-copy"><span class="search-result-name">' + esc(item.name) + '</span><span class="search-result-category">' + esc(searchCategory(item)) + '</span></span><span class="search-result-arrow">↗</span></button>';
    }).join('') : '<div class="search-empty">Ничего не найдено. Попробуйте другое название.</div>';
  }
  function openSearch() {
    closeMenu();
    $('searchPanel').hidden = false;
    document.body.style.overflow = 'hidden';
    renderSearchResults('');
    window.setTimeout(function () { $('dishSearchInput').focus(); }, 0);
  }
  function closeSearch() {
    if ($('searchPanel').hidden) return;
    $('searchPanel').hidden = true;
    $('dishSearchInput').value = '';
    document.body.style.overflow = '';
  }
  function goToSearchResult(id) {
    var control = Array.prototype.find.call(document.querySelectorAll('[data-control]'), function (item) {
      return item.getAttribute('data-control') === id;
    });
    var target = control && control.closest('.ready-box,.card');
    closeSearch();
    if (!target) {
      var item = byId[id];
      if (item) window.location.href = item.url || '/#' + (item.type === 'ready-box' ? id : 'cat-' + item.category);
      return;
    }
    window.setTimeout(function () {
      target.scrollIntoView({ behavior:'smooth', block:'center' });
      target.classList.remove('search-highlight');
      void target.offsetWidth;
      target.classList.add('search-highlight');
      window.setTimeout(function () { target.classList.remove('search-highlight'); }, 1700);
    }, 40);
  }
  var holidayDate = '2026-12-31';
  var holidayPickupEnd = '19:00';
  var holidayNotice = document.createElement('div');
  holidayNotice.id = 'holidayPickupNotice';
  holidayNotice.setAttribute('role', 'status');
  holidayNotice.hidden = true;
  $('fieldDate').appendChild(holidayNotice);
  $('eventDate').setAttribute('aria-describedby', holidayNotice.id);

  function updateMethod() {
    var holiday = $('eventDate').value === holidayDate;
    var method = $('fulfillment');
    Array.prototype.forEach.call(method.options, function (option) {
      option.disabled = holiday && option.value !== 'pickup';
    });
    if (holiday) method.value = 'pickup';
    holidayNotice.hidden = !holiday;
    holidayNotice.textContent = holiday ? '31 декабря работаем только на самовывоз по адресу ул. Нововиленская, 51. Будем рады видеть вас до 19:00 включительно 😊' : '';
    if (holiday) $('eventTime').max = holidayPickupEnd;
    else $('eventTime').removeAttribute('max');
    if ($('eventTime').value || $('fieldTime').classList.contains('invalid')) validateTime();
    var pickup = method.value === 'pickup';
    $('fieldAddress').hidden = pickup;
    $('eventTimeLabel').textContent = pickup ? 'Время самовывоза' : 'Время доставки';
    renderSummary();
  }
  function paymentMethod() { var picked = document.querySelector('input[name="payment"]:checked'); return picked ? picked.value : ''; }
  function fieldValid(id, ok) { $(id).classList.toggle('invalid', !ok); return ok; }
  function validateTime() {
    var day = $('eventDate').value;
    var now = new Date(), today = now.toISOString().slice(0, 10);
    var nowTime = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var time = $('eventTime').value;
    var afterClosing = day === holidayDate && time > holidayPickupEnd;
    $('fieldTime').querySelector('.field-error').textContent = afterClosing
      ? '31 декабря самовывоз возможен до 19:00 включительно'
      : 'Укажите время — не раньше текущего';
    return fieldValid('fieldTime', /^([01]\d|2[0-3]):[0-5]\d$/.test(time) && !afterClosing && !(day === today && time <= nowTime));
  }
  function validate() {
    var name = fieldValid('fieldName', $('customerName').value.trim().length >= 2);
    var digits = $('phone').value.replace(/\D/g, '');
    var phone = fieldValid('fieldPhone', digits.length >= 10 && digits.length <= 15);
    var day = $('eventDate').value;
    var date = fieldValid('fieldDate', !!day && day >= new Date().toISOString().slice(0, 10));
    var time = validateTime();
    var address = fieldValid('fieldAddress', $('fulfillment').value === 'pickup' || $('address').value.trim().length >= 3);
    var payment = fieldValid('fieldPayment', !!paymentMethod());
    var guestsValue = $('guests').value.trim();
    var guests = fieldValid('fieldGuests', guestsValue === '' || (/^\d+$/.test(guestsValue) && +guestsValue >= 1 && +guestsValue <= 1000));
    return name && phone && date && time && address && payment && guests;
  }
  var checkoutForm = $('checkoutForm');
  var submitOrderButton = $('submitOrderBtn');
  var checkoutFeedback = document.createElement('div');
  checkoutFeedback.className = 'checkout-feedback';
  var checkoutErrorButton = document.createElement('button');
  checkoutErrorButton.type = 'button';
  checkoutErrorButton.className = 'checkout-error-button';
  checkoutErrorButton.hidden = true;
  var checkoutErrorCount = document.createElement('span');
  checkoutFeedback.setAttribute('aria-live', 'polite');
  checkoutFeedback.append(checkoutErrorButton, checkoutErrorCount);
  submitOrderButton.before(checkoutFeedback);

  function updateCheckoutFeedback() {
    var valid = validate();
    var invalidFields = checkoutForm.querySelectorAll('.field.invalid:not([hidden])');
    var firstError = invalidFields[0];
    var message = firstError ? firstError.querySelector('.field-error').textContent.trim() : '';
    var remaining = invalidFields.length > 1 ? ' · Осталось исправить: ' + invalidFields.length : '';
    if (checkoutErrorButton.textContent !== message) checkoutErrorButton.textContent = message;
    if (checkoutErrorCount.textContent !== remaining) checkoutErrorCount.textContent = remaining;
    checkoutErrorButton.hidden = !firstError;
    return valid;
  }
  checkoutErrorButton.addEventListener('click', function () {
    var field = checkoutForm.querySelector('.field.invalid:not([hidden])');
    if (!field) return;
    field.scrollIntoView({ block: 'center' });
    field.querySelector('input').focus({ preventScroll: true });
  });
  ['input', 'change'].forEach(function (type) {
    checkoutForm.addEventListener(type, function () {
      if (!checkoutErrorButton.hidden) updateCheckoutFeedback();
    });
  });
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-telegram-placeholder]')) {
      event.preventDefault();
      return;
    }
    var galleryButton = event.target.closest('[data-gallery-prev], [data-gallery-next]');
    if (galleryButton) {
      var gallery = galleryButton.closest('[data-gallery]');
      var track = gallery.querySelector('.ready-box-gallery-track');
      track.scrollBy({ left: track.clientWidth * (galleryButton.hasAttribute('data-gallery-next') ? 1 : -1), behavior: 'smooth' });
      return;
    }
    var button = event.target.closest('[data-action]');
    if (button) changeQty(button.dataset.id, button.dataset.action);
  });
  initGalleryDots(document);
  var promoCarousel = document.querySelector('[data-promo-carousel]');
  if (promoCarousel) {
    var promoSlides = Array.from(promoCarousel.querySelectorAll('[data-promo-slide]'));
    var promoDots = Array.from(promoCarousel.querySelectorAll('[data-promo-dot]'));
    var promoIndex = 0;
    var promoTimer;
    function showPromo(index) {
      promoIndex = (index + promoSlides.length) % promoSlides.length;
      promoSlides.forEach(function (slide, slideIndex) {
        var active = slideIndex === promoIndex;
        slide.classList.toggle('active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      promoDots.forEach(function (dot, dotIndex) {
        var active = dotIndex === promoIndex;
        dot.classList.toggle('active', active);
        dot.setAttribute('aria-current', String(active));
      });
    }
    function startPromoRotation() {
      window.clearInterval(promoTimer);
      promoTimer = window.setInterval(function () { showPromo(promoIndex + 1); }, 6000);
    }
    promoDots.forEach(function (dot) {
      dot.addEventListener('click', function () { showPromo(Number(dot.dataset.promoDot)); startPromoRotation(); });
    });
    var promoTouchStartX = 0;
    var promoTouchStartY = 0;
    promoCarousel.addEventListener('touchstart', function (event) {
      var touch = event.changedTouches[0];
      promoTouchStartX = touch.clientX;
      promoTouchStartY = touch.clientY;
    }, { passive: true });
    promoCarousel.addEventListener('touchend', function (event) {
      var touch = event.changedTouches[0];
      var deltaX = touch.clientX - promoTouchStartX;
      var deltaY = touch.clientY - promoTouchStartY;
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        showPromo(promoIndex + (deltaX < 0 ? 1 : -1));
        startPromoRotation();
      }
    }, { passive: true });
    promoCarousel.addEventListener('mouseenter', function () { window.clearInterval(promoTimer); });
    promoCarousel.addEventListener('mouseleave', startPromoRotation);
    promoCarousel.addEventListener('focusin', function () { window.clearInterval(promoTimer); });
    promoCarousel.addEventListener('focusout', startPromoRotation);
    showPromo(0);
    startPromoRotation();
  }
  $('cartOpenBtn').addEventListener('click', function () { show('viewCart'); open(); });
  $('searchOpenBtn').addEventListener('click', openSearch);
  $('dishSearchInput').addEventListener('input', function () { renderSearchResults(this.value); });
  $('searchResults').addEventListener('click', function (event) {
    var result = event.target.closest('[data-search-result]');
    if (result) goToSearchResult(result.dataset.searchResult);
  });
  document.querySelectorAll('[data-close-search]').forEach(function (button) { button.addEventListener('click', closeSearch); });
  $('menuToggle').addEventListener('click', toggleMenu);
  $('mobileMenu').querySelectorAll('a').forEach(function (link) { link.addEventListener('click', closeMenu); });
  // Desktop dropdowns: hover/focus open them via CSS; a click toggles them for touch screens and keyboards.
  var navItems = Array.from(document.querySelectorAll('.header-nav .nav-item'));
  function closeNav(except) {
    navItems.forEach(function (item) {
      if (item === except) return;
      item.classList.remove('is-open');
      item.querySelector('.nav-trigger').setAttribute('aria-expanded', 'false');
    });
  }
  navItems.forEach(function (item) {
    var trigger = item.querySelector('.nav-trigger');
    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      var open = !item.classList.contains('is-open');
      closeNav(item);
      item.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', function (event) { if (!event.target.closest('.header-nav')) closeNav(); });
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') closeNav(); });
  // Which navigation links people use (Metrika goal "nav_click").
  document.querySelectorAll('.header-nav a, #mobileMenu a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.ym === 'function') window.ym(113018653, 'reachGoal', 'nav_click', { link: link.getAttribute('href'), menu: link.closest('#mobileMenu') ? 'mobile' : 'desktop' });
    });
  });
  var siteHeader = document.querySelector('.site-header');
  var lastScrollY = window.scrollY;
  function updateMobileHeader() {
    if (window.innerWidth > 740) {
      siteHeader.classList.remove('is-hidden');
      lastScrollY = window.scrollY;
      return;
    }
    var currentScrollY = Math.max(window.scrollY, 0);
    var menuOpen = !$('mobileMenu').hidden;
    if (currentScrollY < 12 || menuOpen || currentScrollY < lastScrollY - 7) siteHeader.classList.remove('is-hidden');
    else if (currentScrollY > lastScrollY + 7 && currentScrollY > 78) siteHeader.classList.add('is-hidden');
    lastScrollY = currentScrollY;
  }
  window.addEventListener('scroll', updateMobileHeader, { passive: true });
  window.addEventListener('resize', function () { if (window.innerWidth > 740) closeMenu(); updateMobileHeader(); });
  var scrollTopBtn = $('scrollTopBtn');
  if (scrollTopBtn) {
    function toggleScrollTopBtn() { scrollTopBtn.classList.toggle('visible', window.scrollY > 500); }
    window.addEventListener('scroll', toggleScrollTopBtn, { passive: true });
    toggleScrollTopBtn();
    scrollTopBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  document.addEventListener('keydown', function (event) { if (event.key === 'Escape') { closeMenu(); closeSearch(); } });
  document.querySelectorAll('[data-close-overlay]').forEach(function (el) { el.addEventListener('click', close); });
  $('toCheckoutBtn').addEventListener('click', function () {
    if (!lineCount()) return;
    if (promoInput() && promoInput() !== selectedPromo && !applyOrderPromo()) {
      $('orderPromo').focus();
      return;
    }
    show('viewCheckout');
    updateMethod();
  });
  $('backToCartBtn').addEventListener('click', function () { show('viewCart'); });
  $('closeSuccessBtn').addEventListener('click', function () { close(); show('viewCart'); });
  $('fulfillment').addEventListener('change', updateMethod);
  $('eventDate').addEventListener('input', updateMethod);
  $('eventTime').addEventListener('input', validateTime);
  $('cartTotal').parentElement.insertAdjacentHTML('beforebegin',
    '<p class="summary-discount cart-birthday-discount" id="cartBirthdayDiscount" role="status" hidden></p>');
  $('cartBody').insertAdjacentHTML('beforeend',
    '<div id="cartItems"></div><div class="field order-promo" id="cartPromo" hidden><label for="orderPromo">Промокод</label>' +
    '<div class="order-promo-controls"><input id="orderPromo" type="text" maxlength="32" autocomplete="off" spellcheck="false" aria-describedby="orderPromoStatus">' +
    '<button type="button" class="secondary-btn" id="applyOrderPromo">Применить</button> ' +
    '<button type="button" class="secondary-btn" id="removeOrderPromo" hidden>Убрать код</button></div>' +
    '<fieldset class="promo-perk" id="promoPerkChoice" hidden><legend>Выберите, что добавить к заказу</legend>' +
    '<p>Скидка и подарок не суммируются.</p>' +
    '<label class="birthday-option"><input type="radio" name="promoPerk" id="promoPerkDiscount" checked>' +
    '<span><strong>Скидка 10% по NY27</strong><small id="promoPerkSavings"></small></span></label>' +
    '<label class="birthday-option"><input type="radio" name="promoPerk" id="promoPerkGift">' +
    '<span><strong>Шпинатный рулет в подарок</strong><small>450 г · бесплатно</small></span></label></fieldset>' +
    '<p id="orderPromoStatus" role="status"></p></div>');
  document.querySelectorAll('input[name="promoPerk"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      promoGift = $('promoPerkGift').checked;
      promoFeedback = '';
      try { sessionStorage.setItem(promoKey, promoGift ? NY27.code + ':gift' : NY27.code); } catch (_) {}
      render();
    });
  });
  $('orderPromo').value = selectedPromo;
  $('orderPromo').addEventListener('input', function () {
    promoFeedback = '';
    renderSummary();
  });
  function applyOrderPromo() {
    var code = promoInput();
    if (code === NY27.code && NY27.isActive()) {
      selectPromo(code);
      return true;
    }
    promoFeedback = !code ? 'Введите промокод.' : code !== NY27.code ? 'Проверьте написание промокода.' :
      Date.now() < NY27.startsAt ? 'Промокод действует с 4 декабря по Минску.' :
      'Срок промокода истёк. Можно оформить заказ без него.';
    if (selectedPromo && promoApplied()) {
      promoFeedback += ' Прежний код по-прежнему применён.';
      $('orderPromo').value = selectedPromo;
    }
    else if (code) promoFeedback += ' Можно очистить поле и продолжить без кода.';
    renderSummary();
    return false;
  }
  $('applyOrderPromo').addEventListener('click', applyOrderPromo);
  $('removeOrderPromo').addEventListener('click', function () {
    selectPromo('', true);
    $('orderPromo').focus();
  });
  $('orderPromo').addEventListener('keydown', function (event) {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyOrderPromo();
    }
  });

  if (promoLink) {
    promoBanner.hidden = false;
    var active = NY27.isActive();
    if (!active) {
      promoBanner.textContent = Date.now() < NY27.startsAt ?
        'Акция начнётся 4 декабря по Минску.' : 'Акция закончилась 30 декабря.';
    } else {
      promoBanner.innerHTML =
        '<div class="giveaway-offer-value"><div class="giveaway-offer-brand" aria-label="Draft Catering"><strong>’DRAFT</strong><span>CATERING</span></div><p class="giveaway-offer-title">Твой подарок<br>к празднику</p>' +
        '<strong>−10%</strong></div>' +
        '<div class="giveaway-offer-content">' +
        '<p class="giveaway-offer-details">На все позиции меню, кроме наборов по фиксированной цене.</p>' +
        '<div class="giveaway-offer-actions">' +
        '<div class="giveaway-offer-code"><span>Промокод</span><strong>' + esc(NY27.code) + '</strong></div></div>' +
        '<p class="giveaway-offer-deadline">До 30 декабря включительно</p></div>';
      if (navigator.clipboard) {
        var copyPromo = document.createElement('button');
        copyPromo.type = 'button';
        copyPromo.className = 'giveaway-offer-copy';
        copyPromo.textContent = 'Скопировать код';
        copyPromo.addEventListener('click', async function () {
          try {
            await navigator.clipboard.writeText(NY27.code);
            copyPromo.textContent = 'Скопировано';
          } catch (_) {
            copyPromo.textContent = 'Выделите и скопируйте код';
          }
        });
        promoBanner.querySelector('.giveaway-offer-actions').append(copyPromo);
      }
    }
  }
  $('birthdayDiscount').addEventListener('change', render);
  document.querySelectorAll('input[name="birthdayPerk"]').forEach(function (radio) { radio.addEventListener('change', render); });
  $('eventDate').min = new Date().toISOString().slice(0, 10);
  // Метки рекламы: запоминаем при заходе по ссылке с utm_* (30 дней), чтобы источник дошёл до заявки,
  // даже если клиент потом перешёл на другую страницу сайта.
  var UTM_KEY = 'draftCateringUtm';
  var urlUtm = (function () {
    var q = new URLSearchParams(location.search), u = {};
    ['source', 'medium', 'campaign', 'content'].forEach(function (k) { var v = q.get('utm_' + k); if (v) u[k] = v.slice(0, 120); });
    return u;
  })();
  if (urlUtm.source) { try { localStorage.setItem(UTM_KEY, JSON.stringify({ utm: urlUtm, savedAt: Date.now() })); } catch (_) {} }
  function currentUtm() {
    if (urlUtm.source) return urlUtm;
    try {
      var saved = JSON.parse(localStorage.getItem(UTM_KEY) || 'null');
      if (saved && saved.utm && Date.now() - saved.savedAt < 30 * 864e5) return saved.utm;
    } catch (_) {}
    return {};
  }
  submitOrderButton.addEventListener('click', async function () {
    if (!lineCount() || !updateCheckoutFeedback()) return;
    if (displayedPromoDiscount && !promoApplied()) {
      promoFeedback = 'Срок промокода истёк. Проверьте обновлённый итог перед отправкой.';
      render();
      show('viewCart');
      $('orderPromo').focus();
      return;
    }
    var button = this;
    var payload = {
      name: $('customerName').value.trim(), phone: $('phone').value.trim(), telegramNick: $('tgNick').value.trim(),
      eventDate: $('eventDate').value, eventTime: $('eventTime').value, payment: paymentMethod(), guests: $('guests').value.trim() ? +$('guests').value.trim() : null,
      fulfillment: $('fulfillment').value, address: $('fulfillment').value === 'pickup' ? '' : $('address').value.trim(), comment: $('comment').value.trim(),
      birthdayDiscount: discountApplied(), birthday: !promoReady() && birthdayChecked(), promoCode: promoApplied() ? selectedPromo : '',
      items: Object.keys(cart).map(function (id) { return { id: id, quantity: cart[id] }; }),
      source: currentUtm().source || 'site',
      utm: { medium: currentUtm().medium || '', campaign: currentUtm().campaign || '', content: currentUtm().content || '' }
    };
    button.disabled = true; button.textContent = 'Отправляем…';
    try {
      var response = await fetch('/api/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      var result = await response.json().catch(function () { return {}; });
      if (!response.ok) {
        if (result.error === 'invalid_promo') {
          selectPromo('', true);
          promoFeedback = 'Промокод больше не действует для этого заказа. Проверьте новый итог перед отправкой.';
          renderSummary();
          show('viewCart');
          $('orderPromo').focus();
          return;
        }
        throw new Error('request failed');
      }
      var fee = delivery();
      var revenue = result.total ?? Math.round((subtotal() - discountAmount() + (fee || 0)) * 100) / 100;
      var purchaseProducts = Object.keys(cart).map(function (id) { return ecommerceProduct(byId[id], cart[id]); });
      pushEcommerce('purchase', purchaseProducts, { id: result.orderId || (payload.eventDate + '-' + Date.now()), revenue: revenue });
      if (typeof window.fbq === 'function') window.fbq('track', 'Lead', { value: result.discountedSubtotal ?? Math.round((subtotal() - discountAmount()) * 100) / 100, currency: 'BYN' });
      if (typeof window.ym === 'function') window.ym(113018653, 'reachGoal', 'order_submit_success', payload.guests ? { order_price: revenue, guests: payload.guests } : { order_price: revenue });
      cart = {}; saveCart(); $('checkoutForm').reset(); selectPromo(''); fieldValid('fieldTime', true); updateMethod(); show('viewSuccess');
    } catch (_) { alert('Не удалось отправить заявку. Данные сохранены — попробуйте ещё раз позднее.'); }
    finally { button.disabled = false; button.textContent = 'Отправить заявку'; }
  });
  document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.ym === 'function') window.ym(113018653, 'reachGoal', 'phone_click');
    });
  });
  document.querySelectorAll('a[href*="t.me"],a[href*="instagram.com"]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.ym === 'function') window.ym(113018653, 'reachGoal', 'social_click', { destination: link.href });
    });
  });
  renderCatalog(); renderMenuBlocks(); render(); updateMethod();
})();
