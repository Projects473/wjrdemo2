/* Visitor counter, shown in the footer of every page and on the admin page.
   Each device counts once per day (Grenada time), so moving between pages or
   reloading does not add to the number. Wayne's own devices are not counted once he
   has signed in to admin.html, and pages opened inside the website editor are not counted.
   The numbers are kept by Abacus (abacus.jasoncameron.dev), a free counting service
   with no sign-up: total, one counter per day and one per month, under the name below.
   The three are added one after the other (total, then month, then day), each only once
   the one before it has been counted, so a lost request can never leave the month higher
   than the all-time total. If the service cannot be reached, the counter stays hidden. */
(function () {
  var API = 'https://abacus.jasoncameron.dev', NS = 'wjrtransport.com';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function today() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Grenada' }); }   // YYYY-MM-DD
    catch (e) { return new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10); }
  }
  function call(kind, key) {
    return fetch(API + '/' + kind + '/' + NS + '/' + key, { cache: 'no-store', keepalive: kind === 'hit' }).then(function (r) {
      if (r.status === 404) return 0;                       // not counted yet
      if (!r.ok) { var e = new Error('counter ' + r.status); e.refused = true; throw e; }
      return r.json().then(function (j) { return +j.value || 0; });
    });
  }
  // The all-time total missed a few visits in December 2026, so it is never shown below the month's.
  function allTime(total, month) { return Math.max(total, month); }
  window.WJRVisits = { get: function (key) { return call('get', key); }, today: today, allTime: allTime };

  var els = document.querySelectorAll('[data-visits]');
  if (!els.length) return;
  var day = today(), host = location.hostname;
  var test = window.top !== window.self || /[?&]wjr-edit/.test(location.search) || !/\./.test(host) || /^(127\.|192\.168\.|10\.)/.test(host) || location.protocol === 'file:';
  var counted = ls('wjr-visit-day') === day, mine = ls('wjr-no-count') === '1';
  var month = 'm-' + day.slice(0, 7), kind = counted || mine || test ? 'get' : 'hit';
  if (kind === 'hit') ls('wjr-visit-day', day);
  call(kind, 'total').then(function (total) {
    return call(kind, month).then(function (m) {
      if (kind === 'hit') call('hit', 'd-' + day).catch(function () {});
      return allTime(total, m);
    }, function () { return total; });
  }, function (e) {
    if (kind === 'hit' && e.refused) ls('wjr-visit-day', '');   // not counted: try again on the next page
    throw e;
  }).then(function (n) {
    if (!n) return;
    var txt = n.toLocaleString('en-US');
    els.forEach(function (el) { var b = el.querySelector('[data-visits-n]'); if (b) b.textContent = txt; el.hidden = false; });
  }).catch(function () {});
})();
