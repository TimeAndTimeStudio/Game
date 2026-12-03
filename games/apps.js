/* =============================================
   TIME AND TIME STUDIO — apps.js
   ดึงรายการแอป/เกมจาก repo TimeAndTimeStudio/Game (registry.json)
   แล้วแสดงเป็นการ์ด พร้อมรายละเอียดและสกรีนช็อต
   ============================================= */
(function () {
  'use strict';

  // เปิดผ่าน GitHub Pages ก่อน ถ้าไม่ได้ค่อยสำรองด้วย raw.githubusercontent.com
  var SOURCES = [
    'https://timeandtimestudio.github.io/Game/',
    'https://raw.githubusercontent.com/TimeAndTimeStudio/Game/main/'
  ];
  var PLAY_BASE = SOURCES[0]; // เล่นเกมได้เฉพาะผ่าน Pages

  var grid = document.getElementById('apps-container');
  var stateEl = document.getElementById('apps-state');
  var countEl = document.getElementById('apps-count');
  var searchEl = document.getElementById('apps-q');
  var dlg = document.getElementById('app-dialog');
  if (!grid) return;

  var apps = [];
  var base = SOURCES[0];

  function lang() { return (window.TAT && window.TAT.getCurrentLang()) || 'en'; }
  function t(en, th) { return lang() === 'th' ? th : en; }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // main.js เขียนทับข้อความของ [data-en] ตอนสลับภาษา จึงเก็บสถานะไว้ทั้งสองภาษา
  function setState(en, th, hidden) {
    stateEl.setAttribute('data-en', en);
    stateEl.setAttribute('data-th', th);
    stateEl.textContent = t(en, th);
    stateEl.hidden = !!hidden;
  }

  // รับเฉพาะ path รูปที่ Game Center สร้างเอง
  function shotUrl(p) {
    return /^shots\/[a-z0-9-]+\/[0-9a-f]{10}\.(png|jpg|webp)$/.test(p) ? base + p : null;
  }
  function playUrl(slug) { return PLAY_BASE + 'games/' + encodeURIComponent(slug) + '/'; }

  function banner(a) {
    var url = a.shots.map(shotUrl).filter(Boolean)[0];
    if (url) {
      var img = el('img', 'game-card__banner');
      img.src = url;
      img.alt = a.title;
      img.loading = 'lazy';
      img.style.objectFit = 'cover';
      return img;
    }
    var ph = el('div', 'game-card__banner placeholder');
    ph.appendChild(el('span', '', (a.title || '?').trim().charAt(0).toUpperCase()));
    return ph;
  }

  function card(a) {
    var c = el('article', 'game-card');
    c.appendChild(banner(a));
    var body = el('div', 'game-card__body');
    body.appendChild(el('p', 'game-card__studio', t('By ', 'โดย ') + a.owner));
    body.appendChild(el('h3', 'game-card__title', a.title));
    if (a.description) body.appendChild(el('p', 'game-card__desc app-desc', a.description));
    var foot = el('div', 'game-card__footer');
    var play = el('a', 'btn btn--primary', t('Play', 'เล่นเลย'));
    play.href = playUrl(a.slug);
    play.target = '_blank';
    play.rel = 'noopener';
    var more = el('button', 'btn btn--outline', t('Details', 'รายละเอียด'));
    more.type = 'button';
    more.addEventListener('click', function () { openDetail(a); });
    foot.appendChild(play);
    foot.appendChild(more);
    body.appendChild(foot);
    c.appendChild(body);
    return c;
  }

  function openDetail(a) {
    var box = el('div', 'app-dialog__body');
    var close = el('button', 'btn btn--outline app-dialog__close', t('Close', 'ปิด'));
    close.type = 'button';
    close.addEventListener('click', function () { dlg.close(); });
    box.appendChild(close);
    box.appendChild(el('h2', 'app-dialog__title', a.title));
    box.appendChild(el('p', 'app-dialog__meta',
      t('By ', 'โดย ') + a.owner + (a.updated ? ' · ' + t('Updated ', 'อัปเดต ') + a.updated : '')));
    box.appendChild(el('p', 'app-dialog__desc', a.description || t('No description yet.', 'ยังไม่มีรายละเอียด')));

    var urls = a.shots.map(shotUrl).filter(Boolean);
    if (urls.length) {
      var big = el('img', 'app-dialog__big');
      big.hidden = true;
      var thumbs = el('div', 'app-dialog__shots');
      urls.forEach(function (u, i) {
        var im = el('img');
        im.src = u;
        im.alt = a.title + ' — screenshot ' + (i + 1);
        im.loading = 'lazy';
        im.addEventListener('click', function () { big.src = u; big.alt = im.alt; big.hidden = false; });
        thumbs.appendChild(im);
      });
      box.appendChild(big);
      box.appendChild(thumbs);
    }

    var play = el('a', 'btn btn--primary', t('Play now', 'เล่นเกมนี้'));
    play.href = playUrl(a.slug);
    play.target = '_blank';
    play.rel = 'noopener';
    box.appendChild(play);

    dlg.replaceChildren(box);
    if (dlg.showModal) dlg.showModal();
  }
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  function render() {
    var q = (searchEl.value || '').trim().toLowerCase();
    var list = apps.filter(function (a) {
      return !q || [a.title, a.description, a.owner, a.slug].join(' ').toLowerCase().indexOf(q) !== -1;
    });
    grid.replaceChildren.apply(grid, list.map(card));
    countEl.textContent = apps.length
      ? t('Showing ' + list.length + ' of ' + apps.length, 'แสดง ' + list.length + ' จาก ' + apps.length + ' รายการ')
      : '';
    if (list.length) setState('', '', true);
    else if (apps.length) setState('No apps match your search.', 'ไม่พบแอปที่ค้นหา');
    else setState('No apps yet. Check back soon!', 'ยังไม่มีแอปในระบบ');
    searchEl.placeholder = searchEl.getAttribute(lang() === 'th' ? 'data-ph-th' : 'data-ph-en');
  }

  function normalize(data) {
    return Object.keys(data || {}).map(function (slug) {
      var g = data[slug] || {};
      return {
        slug: slug,
        title: String(g.title || slug),
        owner: String(g.owner || '-'),
        updated: String(g.updated || ''),
        description: String(g.description || ''),
        shots: Array.isArray(g.shots) ? g.shots.map(String) : []
      };
    }).sort(function (x, y) {
      return y.updated.localeCompare(x.updated) || x.title.localeCompare(y.title);
    });
  }

  function load(i) {
    if (i >= SOURCES.length) {
      setState('Could not load apps. Please try again later.', 'โหลดรายการแอปไม่สำเร็จ ลองใหม่อีกครั้งภายหลัง');
      return;
    }
    fetch(SOURCES[i] + 'registry.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { base = SOURCES[i]; apps = normalize(data); render(); })
      .catch(function () { load(i + 1); });
  }

  searchEl.addEventListener('input', render);
  // สลับภาษา: main.js อัปเดตข้อความหลัก แล้วเราวาดการ์ดใหม่ตามภาษา
  document.querySelectorAll('.lang-toggle').forEach(function (b) {
    b.addEventListener('click', function () { setTimeout(render, 0); });
  });

  load(0);
})();
