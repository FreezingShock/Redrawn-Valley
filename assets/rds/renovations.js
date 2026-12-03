/* Renovations gallery: builds the type filter from each card's data-type, filters the grid (?type= keeps the choice in the URL),
   and sets every card's before/after compare to Today or Proposed at once. Plain script, no dependencies. See DESIGN.md > Renovations gallery. */
(function () {
  var root = document.querySelector('[data-reno-grid]');
  if (!root) return;
  var bar = document.querySelector('[data-reno-bar]');
  var filters = document.querySelector('[data-reno-filters]');
  var countEl = document.querySelector('[data-reno-count]');
  var cards = Array.prototype.slice.call(root.querySelectorAll('[data-reno]'));

  /* one filter button per type, in the order the cards appear, with a count */
  var types = [];
  cards.forEach(function (card) {
    var key = card.getAttribute('data-type');
    if (!key) return;
    var found = null;
    types.forEach(function (t) { if (t.key === key) found = t; });
    if (!found) { found = { key: key, label: card.getAttribute('data-type-label') || key, n: 0 }; types.push(found); }
    found.n++;
  });

  var active = 'all';
  try {
    var q = new URLSearchParams(location.search).get('type');
    if (q && types.some(function (t) { return t.key === q; })) active = q;
  } catch (e) { /* no URL support: show everything */ }

  function build() {
    if (!filters || types.length < 2) return;
    var all = [{ key: 'all', label: 'All', n: cards.length }].concat(types);
    all.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-reno-type', t.key);
      b.textContent = t.label + ' ' + t.n;
      b.addEventListener('click', function () { apply(t.key, true); });
      filters.appendChild(b);
    });
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filter by type');
  }

  function apply(key, push) {
    active = key;
    var shown = 0;
    cards.forEach(function (card) {
      var on = key === 'all' || card.getAttribute('data-type') === key;
      card.hidden = !on;
      if (on) shown++;
    });
    if (filters) Array.prototype.forEach.call(filters.querySelectorAll('[data-reno-type]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-reno-type') === key ? 'true' : 'false');
    });
    if (countEl) countEl.innerHTML = '<b>' + shown + '</b> of ' + cards.length + ' renders';
    if (push) {
      try { history.replaceState(null, '', key === 'all' ? location.pathname : location.pathname + '?type=' + encodeURIComponent(key) + location.hash); } catch (e) { /* ignore */ }
    }
  }

  /* the all-cards switch reuses each card's own Today / Proposed buttons, so the slider and its label update together */
  var allButtons = document.querySelectorAll('[data-reno-all]');
  Array.prototype.forEach.call(allButtons, function (b) {
    b.addEventListener('click', function () {
      var view = b.getAttribute('data-reno-all');
      cards.forEach(function (card) {
        var own = card.querySelector('[data-rv-view="' + view + '"]');
        if (own) own.click();
      });
      Array.prototype.forEach.call(allButtons, function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
    });
  });

  build();
  apply(active, false);
})();
