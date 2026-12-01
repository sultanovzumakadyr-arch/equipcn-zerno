// Тень у шапки при прокрутке и плавное появление карточек.
(function () {
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (!('IntersectionObserver' in window) || document.hidden) return;
  var items = document.querySelectorAll('.card, .cat, .why-i, .steps li, .faq details');
  var fired = false;
  var io = new IntersectionObserver(function (entries) {
    fired = true;
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.transitionDelay = Math.min(i % 6, 5) * 60 + 'ms';
    io.observe(el);
  });
  // safety: never leave content hidden if the observer did not run
  setTimeout(function () {
    if (!fired) items.forEach(function (el) { el.classList.add('in'); });
  }, 1500);
})();

// Отправка заявки на почту (без WhatsApp). WhatsApp в форме — дополнительная кнопка.
function sendLead(form) {
  var d = new FormData(form);
  var note = form.querySelector('.lead-note');
  var btn = form.querySelector('button[type=submit]');
  if (d.get('_honey')) return false; // бот
  var phone = String(d.get('phone') || '').replace(/[^\d+]/g, '');
  if (phone.replace(/\D/g, '').length < 10) {
    if (note) note.textContent = 'Проверьте номер телефона: нужно не меньше 10 цифр.';
    return false;
  }
  var site = form.getAttribute('data-site') || location.origin;
  var data = {
    _subject: 'Заявка с сайта ' + site.replace(/^https?:\/\//, ''),
    _template: 'table',
    'Имя': d.get('name') || '',
    'Телефон': d.get('phone') || '',
    'Город': d.get('city') || '',
    'Оборудование': d.get('product') || '',
    'Задача': d.get('msg') || '',
    'Страница': location.href
  };
  if (btn) { btn.disabled = true; btn.textContent = 'Отправляем…'; }
  var ac = window.AbortController ? new AbortController() : null;
  if (ac) setTimeout(function () { ac.abort(); }, 20000);
  fetch(form.getAttribute('data-endpoint'), {
    signal: ac ? ac.signal : undefined,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(data)
  }).then(function (r) { return r.json(); }).then(function (r) {
    if (!(r && String(r.success) === 'true')) throw new Error('not sent');
    form.reset();
    if (note) note.textContent = 'Спасибо! Заявка отправлена. Менеджер свяжется с вами и уточнит цену с доставкой.';
    if (btn) btn.textContent = 'Заявка отправлена';
  }).catch(function () {
    if (note) note.textContent = 'Не получилось отправить заявку. Позвоните нам или напишите в WhatsApp — кнопка ниже.';
    if (btn) { btn.disabled = false; btn.textContent = 'Отправить заявку'; }
  });
  return false;
}
