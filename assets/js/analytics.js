/* Visitor counting (Google Analytics 4), without cookies.
   - Counts on the live site only, never on the local preview.
   - Opening the site once with ?mydevice leaves this browser out of the
     count; ?mydevice=off counts it again. The mark is kept in this browser
     and is only ever written by that link.
   - No cookies: gtag.js won't send anything unless it can read its own
     cookies back, so this page hands it a jar that lives in memory and is
     gone when the page closes. Nothing is stored in the browser, and a
     return visit or a reload counts as a new visitor. (The site itself
     uses no cookies; if it ever does, this has to let them through.) */
(function () {
  var ID = 'G-SVHXYFJLPM';
  var KEY = 'skip-analytics';

  var query = new URLSearchParams(location.search);
  if (query.has('mydevice')) {
    var skip = query.get('mydevice') !== 'off';
    var saved = true;
    try {
      if (skip) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY);
    } catch (e) { saved = false; }
    // Out of the address bar, so the link isn't passed on by accident.
    query.delete('mydevice');
    var rest = query.toString();
    history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    // On the page itself: some browsers never show an alert().
    var note = document.createElement('div');
    note.setAttribute('role', 'status');
    note.textContent = !saved ? '이 브라우저에는 저장할 수 없어요. 시크릿 모드인지 확인해주세요.'
      : skip ? '이 기기는 방문자 수에서 제외돼요.'
      : '이 기기도 다시 방문자 수에 포함돼요.';
    note.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483647;' +
      'box-sizing:border-box;width:max-content;max-width:calc(100vw - 48px);padding:18px 26px;border-radius:14px;' +
      'background:#111;color:#fff;font-size:15px;line-height:1.5;text-align:center;word-break:keep-all;cursor:pointer';
    note.addEventListener('click', function () { note.remove(); });
    document.body.appendChild(note);
    setTimeout(function () { note.remove(); }, 8000);
    if (skip) return;
  }
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  if (location.hostname !== '2hinthetub.com') return;

  var jar = {};
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    get: function () {
      return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; ');
    },
    set: function (text) {
      var pair = String(text).split(';')[0];
      var eq = pair.indexOf('=');
      if (eq > 0) jar[pair.slice(0, eq).trim()] = pair.slice(eq + 1).trim();
    }
  });

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', ID);

  // Projects open by #hash on one page, which Analytics would report as a
  // single page: send each as its own page, named after the project. The
  // tag itself reports the arrival, always as the home page.
  var NAMES = {
    yogurt: 'You Need My Yogurt', ranchu: 'Ranchu', peace: 'a PEACE of cake',
    summer: 'Summer Nostalgia', exposure: 'A Warm Exposure', adidas: 'adidas Korea',
    lect: 'LECT house', 'métiersdart': 'CHANEL'
  };
  var ALIAS = { warm: 'exposure', chanel: 'métiersdart', metiersdart: 'métiersdart', journey: 'métiersdart' };
  var last = '/';
  var referrer = location.origin + '/';
  function view() {
    var hash = location.hash.slice(1);
    try { hash = decodeURIComponent(hash); } catch (e) {}
    var slug = hash.indexOf('work/') === 0 ? hash.slice(5) : '';
    slug = ALIAS[slug] || slug;
    var path = NAMES[slug] ? '/work/' + slug : '/';
    if (path === last) return;
    last = path;
    var url = location.origin + path;
    gtag('event', 'page_view', {
      page_title: NAMES[slug] || document.title,
      page_location: url,
      page_referrer: referrer
    });
    referrer = url;
  }
  view();
  window.addEventListener('hashchange', view);
  window.addEventListener('popstate', view);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
})();
