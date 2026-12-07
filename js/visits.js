/* Visitor counter, shown in the footer of every page and on the admin page.
   Each device counts once per day (Grenada time), so moving between pages or
   reloading does not add to the number. Wayne's own devices are not counted once he
   has signed in to admin.html, and pages opened inside the website editor are not counted.
   The numbers are kept by Abacus (abacus.jasoncameron.dev), a free counting service
   with no sign-up: total, one counter per day and one per month, under the name below.
   If the service cannot be reached, the counter stays hidden. */
(function () {
  var API = 'https://abacus.jasoncameron.dev', NS = 'wjrtransport.com';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function today() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Grenada' }); }   // YYYY-MM-DD
    catch (e) { return new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10); }
  }
  function call(kind, key) {
    return fetch(API + '/' + kind + '/' + NS + '/' + key, { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return 0;                       // not counted yet
      if (!r.ok) throw new Error('counter ' + r.status);
      return r.json().then(function (j) { return +j.value || 0; });
    });
  }
  window.WJRVisits = { get: function (key) { return call('get', key); }, today: today };

  var els = document.querySelectorAll('[data-visits]');
  if (!els.length) return;
  var day = today(), host = location.hostname;
  var test = window.top !== window.self || /[?&]wjr-edit/.test(location.search) || !/\./.test(host) || /^(127\.|192\.168\.|10\.)/.test(host) || location.protocol === 'file:';
  var counted = ls('wjr-visit-day') === day, mine = ls('wjr-no-count') === '1';
  var job;
  if (counted || mine || test) job = call('get', 'total');
  else {
    ls('wjr-visit-day', day);
    job = call('hit', 'total');
    call('hit', 'd-' + day).catch(function () {});
    call('hit', 'm-' + day.slice(0, 7)).catch(function () {});
  }
  job.then(function (n) {
    if (!n) return;
    var txt = n.toLocaleString('en-US');
    els.forEach(function (el) { var b = el.querySelector('[data-visits-n]'); if (b) b.textContent = txt; el.hidden = false; });
  }).catch(function () {});
})();
