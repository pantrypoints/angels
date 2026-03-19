/**
 * Angel's Shelter – Search
 * DOM IDs expected:
 *   #search-modal, #search-overlay, #search-input,
 *   #search-empty, #search-no-results, #search-list,
 *   #search-close, #search-toggle
 */
(function () {
  var index = null;
  var activeIdx = -1;
  var modal, overlay, input, list, emptyState, noResults, closeBtn;

  function loadIndex() {
    if (index) return Promise.resolve(index);
    return fetch('/index.json')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) { index = Array.isArray(data) ? data : []; return index; })
      .catch(function () { index = []; return index; });
  }

  function search(query, items) {
    var q = query.trim().toLowerCase();
    if (!q) return [];
    var words = q.split(/\s+/);
    return items.filter(function (item) {
      var hay = [item.title, item.description, item.author, item.summary, item.section]
        .filter(Boolean).join(' ').toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    }).slice(0, 12);
  }

  function highlight(text, query) {
    if (!text) return '';
    var words = query.trim().split(/\s+/).filter(Boolean);
    var result = text;
    words.forEach(function (word) {
      var re = new RegExp('(' + word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      result = result.replace(re, '<mark class="bg-teal-200 dark:bg-teal-700 rounded px-0.5">$1</mark>');
    });
    return result;
  }

  function showState(state) {
    emptyState.classList.toggle('hidden', state !== 'empty');
    noResults.classList.toggle('hidden', state !== 'none');
    list.classList.toggle('hidden', state !== 'results');
  }

  function renderResults(results, query) {
    list.innerHTML = '';
    activeIdx = -1;
    if (results.length === 0) { showState('none'); return; }
    showState('results');
    var emoji = { animals: '🐾', blog: '📝', events: '🎉', faq: '❓' };
    results.forEach(function (item, i) {
      var li = document.createElement('li');
      li.setAttribute('data-idx', i);
      li.setAttribute('data-url', item.url);
      var desc = item.description
        ? '<p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">' + highlight(item.description, query) + '</p>' : '';
      li.innerHTML =
        '<a href="' + item.url + '" class="flex items-start gap-3 px-4 py-3 hover:bg-teal-50 dark:hover:bg-teal-900/20 transition-colors group">' +
          '<span class="text-2xl flex-shrink-0 mt-0.5">' + (emoji[item.section] || '📄') + '</span>' +
          '<div class="min-w-0 flex-1">' +
            '<p class="font-semibold text-gray-900 dark:text-white text-sm leading-snug">' + highlight(item.title, query) + '</p>' +
            desc +
            '<span class="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 capitalize">' + (item.section || 'page') + '</span>' +
          '</div>' +
          '<svg class="w-4 h-4 text-gray-300 group-hover:text-teal-500 transition-colors flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>' +
        '</a>';
      list.appendChild(li);
    });
  }

  function getItems() { return list.querySelectorAll('li[data-idx]'); }

  function setActive(idx) {
    var items = getItems();
    if (!items.length) return;
    if (activeIdx >= 0 && items[activeIdx])
      items[activeIdx].querySelector('a').classList.remove('bg-teal-50');
    activeIdx = ((idx % items.length) + items.length) % items.length;
    var a = items[activeIdx] && items[activeIdx].querySelector('a');
    if (a) { a.classList.add('bg-teal-50'); a.scrollIntoView({ block: 'nearest' }); }
  }

  window.asOpenSearch = function () {
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    loadIndex();
    setTimeout(function () { input.focus(); }, 50);
  };

  window.asCloseSearch = function () {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
    input.value = '';
    list.innerHTML = '';
    showState('empty');
    activeIdx = -1;
  };

  var timer;
  function onInput() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var q = input.value;
      if (!q.trim()) { list.innerHTML = ''; showState('empty'); return; }
      loadIndex().then(function (data) { renderResults(search(q, data), q); });
    }, 160);
  }

  document.addEventListener('DOMContentLoaded', function () {
    modal      = document.getElementById('search-modal');
    overlay    = document.getElementById('search-overlay');
    input      = document.getElementById('search-input');
    list       = document.getElementById('search-list');
    emptyState = document.getElementById('search-empty');
    noResults  = document.getElementById('search-no-results');
    closeBtn   = document.getElementById('search-close');
    if (!modal) return;

    var toggleBtn = document.getElementById('search-toggle');
    if (toggleBtn) toggleBtn.addEventListener('click', window.asOpenSearch);
    if (closeBtn)  closeBtn.addEventListener('click', window.asCloseSearch);
    if (overlay)   overlay.addEventListener('click', window.asCloseSearch);

    input.addEventListener('input', onInput);
    input.addEventListener('keydown', function (e) {
      var items = getItems();
      if      (e.key === 'ArrowDown')  { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === 'ArrowUp')    { e.preventDefault(); setActive(activeIdx <= 0 ? items.length - 1 : activeIdx - 1); }
      else if (e.key === 'Enter')      { e.preventDefault(); if (activeIdx >= 0 && items[activeIdx]) location.href = items[activeIdx].dataset.url; }
      else if (e.key === 'Escape')     { window.asCloseSearch(); }
    });

    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        modal.classList.contains('hidden') ? window.asOpenSearch() : window.asCloseSearch();
      }
    });
  });
})();
