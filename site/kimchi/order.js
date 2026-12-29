if (location.hostname === 'www.draftcatering.by' || location.hostname === 'draftcatering.by') {
  window.ym = window.ym || function () {
    (window.ym.a = window.ym.a || []).push(arguments);
  };
  window.ym.l = Date.now();
  const tag = document.createElement('script');
  tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=113018653';
  tag.async = true;
  document.head.append(tag);
  window.ym(113018653, 'init', { accurateTrackBounce: true, trackLinks: true });
}

const form = document.querySelector('#order form');
const statusMessage = document.querySelector('#order [role="status"]');
const submitButton = form.querySelector('button[type="submit"]');
const { eventDate, phone } = form.elements;
const products = ITEMS.filter(item => item.category === 'kimchi');
const params = new URLSearchParams(location.search);
const cards = [...document.querySelectorAll('.jar')];
const cartLink = document.querySelector('.cart-link');
const cartItems = form.querySelector('.cart-items');
const emptyCart = document.querySelector('.empty-cart');
const storageKey = 'draft-kimchi-cart';
const cart = new Map();
let confirmed = false;

try {
  const stored = JSON.parse(localStorage.getItem(storageKey)) || {};
  for (const { id } of products) {
    if (Number.isInteger(stored[id]) && stored[id] > 0 && stored[id] <= 1000) cart.set(id, stored[id]);
  }
} catch {
  // The cart still works when storage is disabled.
}

function renderCart() {
  let total = 0;
  let count = 0;
  const lines = [];
  for (const product of products) {
    const quantity = cart.get(product.id) || 0;
    if (!quantity) continue;
    count += quantity;
    const cost = quantity * product.price;
    total += cost;
    const line = document.createElement('li');
    const label = document.createElement('span');
    const price = document.createElement('strong');
    label.textContent = product.weight + ' × ' + quantity;
    price.textContent = cost + ' BYN';
    line.append(label, price);
    lines.push(line);
  }
  for (const card of cards) {
    const quantity = cart.get(card.dataset.id) || 0;
    card.querySelector('.buy').hidden = quantity > 0;
    card.querySelector('.stepper').hidden = quantity === 0;
    card.querySelector('output').textContent = quantity;
    card.querySelector('.stepper [data-change="1"]').disabled = quantity >= 1000;
  }
  cartLink.querySelector('.cart-count').textContent = count;
  cartLink.setAttribute('aria-label', 'Корзина. Количество банок: ' + count);
  cartItems.replaceChildren(...lines);
  form.querySelector('.cart-total').textContent = total + ' BYN';
  form.hidden = count === 0;
  emptyCart.hidden = count > 0 || confirmed;
}

for (const card of cards) {
  card.querySelector('.buy').disabled = false;
  card.addEventListener('click', event => {
    const button = event.target.closest('button[data-change]');
    if (!button || submitButton.disabled) return;
    const id = card.dataset.id;
    const next = (cart.get(id) || 0) + Number(button.dataset.change);
    if (next < 0 || next > 1000) return;
    if (next) cart.set(id, next);
    else cart.delete(id);
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
    } catch {
      // Storage is optional.
    }
    confirmed = false;
    renderCart();
    statusMessage.textContent = '';
    if (button.hidden || button.closest('[hidden]')) {
      card.querySelector(next ? '.stepper [data-change="1"]' : '.buy').focus();
    }
  });
}

const selectedCard = document.getElementById('jar-' + params.get('size'));
if (selectedCard) {
  selectedCard.classList.add('selected');
  requestAnimationFrame(() => selectedCard.scrollIntoView());
}
eventDate.min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Minsk' }).format(new Date());
const dateNotice = document.createElement('span');
dateNotice.setAttribute('role', 'status');
eventDate.after(dateNotice);
function checkAvailability() {
  const closed = eventDate.value >= '2026-12-29' && eventDate.value <= '2027-01-01';
  dateNotice.textContent = closed ? 'К сожалению, с 29 декабря по 1 января включительно мы уже полностью загружены и не сможем принять ещё один заказ. Будем рады приготовить для вас в другую дату!' : '';
  dateNotice.hidden = !closed;
  eventDate.setCustomValidity(closed ? 'Пожалуйста, выберите другую дату.' : '');
}
eventDate.addEventListener('input', checkAvailability);
checkAvailability();
form.noValidate = true;
form.addEventListener('input', () => {
  phone.setCustomValidity('');
  if (!submitButton.disabled) statusMessage.textContent = '';
});
submitButton.disabled = false;
renderCart();

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submitButton.disabled || !cart.size) return;
  checkAvailability();
  const digits = phone.value.replace(/\D/g, '');
  const localNumber = /^(25|29|33|44)\d{7}$/.test(digits);
  phone.setCustomValidity(digits && !localNumber && !/^\d{10,15}$/.test(digits)
    ? 'Укажите телефон с кодом или номер вида 29 123-45-67.'
    : '');

  const fieldErrors = [
    [form.elements.name, 'Введите имя, минимум два символа.'],
    [phone, 'Укажите телефон.'],
    [eventDate, 'Выберите сегодняшнюю или более позднюю дату.'],
    [form.elements.eventTime, 'Укажите желаемое время получения.']
  ];
  const invalid = fieldErrors.find(([field]) => !field.validity.valid);
  if (invalid) {
    const [field, message] = invalid;
    statusMessage.textContent = field.validity.customError ? field.validationMessage : message;
    field.focus();
    field.reportValidity();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  if (localNumber) data.phone = '+375' + digits;

  const items = [...cart].map(([id, quantity]) => ({ id, quantity }));
  const payload = {
    ...data,
    items,
    source: params.get('utm_source') || 'site',
    utm: {
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      content: params.get('utm_content')
    }
  };

  submitButton.disabled = true;
  statusMessage.textContent = 'Отправляем заявку…';
  let sent = false;
  try {
    const response = await fetch('/api/order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error);
    sent = true;
    confirmed = true;
    statusMessage.textContent = 'Заявка ' + result.orderId + ' принята. Администратор напишет вам в Telegram по указанному номеру, чтобы подтвердить детали заказа. Если у вас нет Telegram, напишем в Viber. Если у вас нет ни Telegram, ни Viber, позвоним.';
    form.reset();
    cart.clear();
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Storage is optional.
    }
    renderCart();
    statusMessage.focus();
    if (typeof window.ym === 'function') window.ym(113018653, 'reachGoal', 'order_submit_success', { order_price: result.total, product: 'kimchi' });
  } catch (error) {
    if (!sent) {
      statusMessage.textContent = error.message === 'Date is in the past'
        ? 'Выберите сегодняшнюю или более позднюю дату.'
        : 'Не удалось подтвердить отправку. Позвоните +375 29 570-47-49, чтобы уточнить статус заявки.';
      statusMessage.focus();
    }
  } finally {
    submitButton.disabled = false;
  }
});
