/* Счётчик: заходы и нажатия на кнопки. Без cookies, личные данные не собираются. */
(function () {
  var API = 'https://samdarshi-mariasynergymark.waw0.amvera.tech/e';
  if (!/(^|\.)samdarshi\.space$/.test(location.hostname)) return;
  var visitor;
  try {
    if (localStorage.getItem('no-stat')) return;   // свои заходы (после открытия админки) не считаем
    visitor = localStorage.getItem('sv');
    if (!visitor) { visitor = Math.random().toString(36).slice(2, 12); localStorage.setItem('sv', visitor); }
  } catch (e) { visitor = 'x'; }

  var page = /^\/goa/.test(location.pathname) ? 'Гоа' : 'Главная';
  var source = 'прямой заход';
  try {
    var utm = new URLSearchParams(location.search).get('utm_source');
    var ref = document.referrer && new URL(document.referrer).hostname.replace(/^www\./, '');
    if (utm) source = utm; else if (ref) source = /samdarshi\.space$/.test(ref) ? 'внутри сайта' : ref;
  } catch (e) {}

  function send(type, name, group) {
    var body = JSON.stringify({ t: type, p: page, n: name || '', g: group || '', v: visitor, s: source,
      d: window.matchMedia && window.matchMedia('(max-width: 760px)').matches ? 'm' : 'd',
      l: document.documentElement.getAttribute('data-lang') || '' });
    if (!(navigator.sendBeacon && navigator.sendBeacon(API, body)))
      fetch(API, { method: 'POST', body: body, mode: 'no-cors', keepalive: true }).catch(function () {});
  }

  var RULES = [
    [/wa\.me\/919783972339/, 'WhatsApp (английский номер)', 'contact'],
    [/wa\.me\//, 'WhatsApp (русский номер)', 'contact'],
    [/^tel:/, 'Позвонить', 'contact'],
    [/t\.me\/(\+|%2B)7964/, 'Telegram Анушке', 'contact'],
    [/t\.me\/danikamaria/i, 'Telegram по орг. вопросам', 'contact'],
    [/t\.me\/MasterSamdarshibot/i, 'Бот онлайн-медитаций', 'out'],
    [/t\.me\/\+olOtn/, 'Чат поездки в Индию', 'out'],
    [/t\.me\/swamisamdarshi/, 'Telegram-канал', 'out'],
    [/instagram\.com/, 'Instagram', 'out'],
    [/facebook\.com/, 'Facebook', 'out'],
    [/youtube\.com|youtu\.be/, 'YouTube', 'out'],
    [/vk\.(com|ru)/, 'ВКонтакте', 'out'],
    [/google\.[a-z.]+\/maps|maps\.app\.goo\.gl/, 'Карта', 'out'],
    [/samdarshi\.com/, 'Сайт samdarshi.com', 'out']
  ];

  function describe(el) {
    var lang = el.getAttribute('data-set');
    if (lang) return ['Язык: ' + lang.toUpperCase(), 'site'];
    var raw = el.getAttribute('href') || '', href = el.href || '', label = '';
    var text = (el.querySelector('[data-l="ru"]') || el).textContent.replace(/\s+/g, ' ').trim().slice(0, 50);
    var book = el.hasAttribute('data-book') ? (el.getAttribute('data-ru') || 'общая') : '';
    for (var i = 0; i < RULES.length; i++) if (raw.charAt(0) !== '#' && RULES[i][0].test(href)) {
      label = RULES[i][1];
      return [book ? 'Записаться: ' + book + ' · ' + label : label, RULES[i][2]];
    }
    if (raw.charAt(0) === '#') return ['Кнопка «' + (text || raw) + '»' + (book ? ' · ' + book : ''), 'site'];
    if (/(^|\/)goa\/?$/.test(raw)) return ['Переход на страницу Гоа', 'site'];
    if (raw === '/') return ['Переход на главную', 'site'];
    return [text || raw || 'кнопка', 'site'];
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button');
    if (el) { var d = describe(el); send('click', d[0], d[1]); }
  }, true);
  send('view');
})();
