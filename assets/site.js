(() => {
  'use strict';
  const first = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = new URL('../', document.currentScript.src);
  const readPref = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const keepPref = (key,value) => { try { localStorage.setItem(key,value); } catch {} };
  const list = first('.notes');
  const about = first('.about-heading');
  const nav = first(about ? '.nav-about' : '.nav-writing');
  if (about || list) nav.setAttribute('aria-current', 'page');
  else nav.classList.add('active');

  const color = first('.color-mode');
  function switchColor(dark) {
    document.documentElement.dataset.color = dark ? 'dark' : 'light';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    color.title = label;
    color.setAttribute('aria-label', label);
  }
  switchColor(document.documentElement.dataset.color === 'dark');
  color.addEventListener('click', () => {
    switchColor(document.documentElement.dataset.color !== 'dark');
    keepPref('abudu-color', document.documentElement.dataset.color);
  });

  // A topic gets its own URL, so back/forward navigation restores the same view.
  all('[data-filter-link]').forEach(link => {
    const url = new URL(link.href);
    url.searchParams.set('topic',link.textContent.trim());
    link.href = url;
  });
  if (list) {
    const filters = all('[data-filter]');
    const entries = all('.entry');
    const modes = all('[data-mode]');
    function showEntries() {
      const query = new URL(location.href).searchParams.get('topic');
      const topic = filters.some(button => button.dataset.filter === query) ? query : '';
      filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === topic)));
      entries.forEach(entry => entry.hidden = Boolean(topic && entry.dataset.topic !== topic));
      const total = entries.filter(entry => !entry.hidden).length;
      first('#filter-count').textContent = total + (total === 1 ? ' post' : ' posts') + (topic ? ' in ' + topic : '');
    }
    filters.forEach(button => button.addEventListener('click', () => {
      const url = new URL(location.href);
      url.hash = '';
      if (button.dataset.filter) url.searchParams.set('topic',button.dataset.filter);
      else url.searchParams.delete('topic');
      if (url.href !== location.href) history.pushState(null,'',url);
      showEntries();
    }));
    window.addEventListener('popstate',showEntries);
    showEntries();
    const setMode = mode => {
      list.classList.toggle('grid', mode === 'grid');
      modes.forEach(button => button.setAttribute('aria-pressed',String(mode === button.dataset.mode)));
    };
    modes.forEach(button => button.addEventListener('click',() => {
      setMode(button.dataset.mode);
      keepPref('abudu-view', button.dataset.mode);
    }));
    setMode(readPref('abudu-view') === 'grid' ? 'grid' : 'list');
  }

  // Quarto writes this index on every render. Load it only when search is opened.
  const modal = first('#lookup');
  const input = first('#lookup input');
  const status = first('.results-status');
  const results = first('.results');
  const normalize = value => value.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g,' ').trim();
  let articles;
  function showResults() {
    if (!articles) return;
    const terms = normalize(input.value).split(' ').filter(Boolean);
    const matches = articles.filter(page => terms.every(t => page.keys.includes(t)))
      .sort((a,b) => terms.filter(t => normalize(b.title).includes(t)).length -
                      terms.filter(t => normalize(a.title).includes(t)).length);
    results.replaceChildren();
    status.textContent = matches.length === 0 ? 'No matching posts. Try a different word.' :
      terms.length ? (matches.length + (matches.length === 1 ? ' result' : ' results')) : 'All writing';
    for (const page of matches) {
      const a = document.createElement('a');
      a.href = new URL(page.href,root).href;
      const heading = document.createElement('strong');
      heading.textContent = page.title;
      const sample = document.createElement('small');
      const pos = terms.map(t => normalize(page.text).indexOf(t)).find(n => n >= 0) || 0;
      const start = pos > 35 ? page.text.lastIndexOf(' ', pos - 20) + 1 : 0;
      const excerpt = page.text.slice(start,start+129);
      sample.textContent = (start ? '…' : '') + excerpt + (start+129 < page.text.length ? '…' : '');
      a.append(heading, sample);
      results.append(a);
    }
  }
  async function openSearch() {
    if (modal.open) return;
    modal.showModal();
    input.value = '';
    input.focus();
    modal.scrollTop = 0;
    if (!articles) {
      status.textContent = 'Loading the writing index…';
      try {
        const response = await fetch(new URL('search.json',root));
        if (!response.ok) throw new Error('Missing index');
        const pages = await response.json();
        const map = new Map();
        for (const page of pages) {
          const href = page.href.split('#')[0].replace(/^\.?\//,'');
          if (!href.startsWith('posts/')) continue;
          const text = ((map.get(href)?.text || '') + ' ' + page.text).replace(/\s+/g,' ').trim();
          map.set(href,{title:page.title,text,href,keys:normalize(page.title+' '+text)});
        }
        articles = Array.from(map.values()).reverse();
      } catch {
        status.textContent = location.protocol === 'file:' ?
          'Run quarto preview to search the full text of the notes.' :
          'Couldn’t load search. Close this panel and try again.';
        return;
      }
    }
    showResults();
  }
  first('.search-open').addEventListener('click',openSearch);
  input.addEventListener('input', showResults);
  input.addEventListener('keydown', event => {
    const hit = first('.results a');
    if (event.key === 'Enter') { event.preventDefault(); if (hit) hit.click(); }
    if (event.key === 'ArrowDown' && hit) { event.preventDefault(); hit.focus(); }
  });
  results.addEventListener('keydown', event => {
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowUp') (event.target.previousElementSibling || input).focus();
    else event.target.nextElementSibling?.focus();
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
  });
  document.addEventListener('keydown', event => {
    if (modal.open || event.altKey || event.target.closest('input,textarea,[contenteditable]')) return;
    if (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      openSearch();
    }
  });

  // Interactive examples in the starter essays.
  const answers = all('[data-answer]');
  answers.forEach(btn => btn.addEventListener('click',() => {
    answers.forEach(other => other.setAttribute('aria-pressed',String(btn === other)));
    first('.feedback').textContent = btn.dataset.answer === 'no' ?
      'Correct. The reply rules out 8 a.m. but leaves the customer guessing when pickup starts.' :
      'Check the alternative. “Later that morning” could mean 9, 10, or 11. The rubric requires 9 a.m., so this reply fails.';
  }));
  const slider = first('#share');
  if (slider) {
    function recalculate() {
      const share = Number(slider.value);
      const score = (found, confirmed) => ((100-share)*found/90 + share*confirmed/10).toFixed(1) + '%';
      first('#fraction').textContent = share + '%';
      first('#scoreA').textContent = score(80,10);
      first('#scoreB').textContent = score(86,4);
      slider.setAttribute('aria-valuetext',share+' percent');
    }
    slider.addEventListener('input',recalculate);
    recalculate();
  }
})();
