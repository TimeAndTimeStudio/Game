/* =============================================
   TIME AND TIME STUDIO — main.js
   ============================================= */

(function () {
  'use strict';

  /* ─── 1. ACTIVE NAV LINK ─────────────────────── */
  function setActiveNav() {
    var currentPath = window.location.pathname.split('/').pop() || 'index.html';
    var links = document.querySelectorAll('.nav__links a, .nav__mobile a');
    links.forEach(function (link) {
      var linkPath = link.getAttribute('href').split('/').pop();
      if (linkPath === currentPath) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  /* ─── 2. SMOOTH SCROLL ───────────────────────── */
  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var id = link.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      var navH = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h'), 10) || 64;
      var top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  }

  /* ─── 3. MOBILE NAV TOGGLE ───────────────────── */
  function initMobileNav() {
    var burger = document.querySelector('.nav__burger');
    var mobileNav = document.querySelector('.nav__mobile');
    if (!burger || !mobileNav) return;
    burger.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen);
    });
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
      });
    });
    document.addEventListener('click', function (e) {
      if (!burger.contains(e.target) && !mobileNav.contains(e.target)) {
        mobileNav.classList.remove('open');
        burger.setAttribute('aria-expanded', false);
      }
    });
  }

  /* ─── 4. BILINGUAL SYSTEM (EN / TH) ──────────── */
  var LANG_KEY = 'tat_lang';

  function getCurrentLang() {
    return localStorage.getItem(LANG_KEY) || 'en';
  }

  function applyLang(lang) {
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var text = lang === 'th' ? el.getAttribute('data-th') : el.getAttribute('data-en');
      if (text !== null) {
        el.innerHTML = text;
      }
    });

    document.documentElement.setAttribute('lang', lang === 'th' ? 'th' : 'en');

    // Re-render game cards first (they have translatable content)
    if (document.querySelector('#featured-container')) renderGameCards(GAMES, '#featured-container');
    if (document.querySelector('#games-container'))   renderGameCards(GAMES, '#games-container');
    renderCommunity();

    // Update slider after paint so offsetWidth is accurate
    updateToggleUI(lang);

    localStorage.setItem(LANG_KEY, lang);
  }

  /* ─── 5. LANG TOGGLE — pill slider ───────────── */
  function buildLangToggles() {
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.innerHTML =
        '<span class="lang-toggle__option" data-lang="en">EN</span>' +
        '<span class="lang-toggle__divider" aria-hidden="true"></span>' +
        '<span class="lang-toggle__option" data-lang="th">TH</span>';
    });
  }

  function updateToggleUI(lang) {
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      var enOpt = btn.querySelector('[data-lang="en"]');
      var thOpt = btn.querySelector('[data-lang="th"]');
      if (!enOpt || !thOpt) return;

      var activeOpt   = lang === 'th' ? thOpt : enOpt;
      var inactiveOpt = lang === 'th' ? enOpt : thOpt;

      activeOpt.classList.add('lang-toggle__option--active');
      inactiveOpt.classList.remove('lang-toggle__option--active');

      btn.setAttribute('aria-label', lang === 'th' ? 'Switch to English' : 'เปลี่ยนเป็นภาษาไทย');
      btn.setAttribute('data-current', lang);
    });
  }

  function initLangToggle() {
    buildLangToggles();

    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = getCurrentLang() === 'en' ? 'th' : 'en';
        applyLang(next);
      });
    });

    applyLang(getCurrentLang());
  }

  /* ─── 6. GAME CARD RENDERER ──────────────────── */
  function renderGameCards(games, containerSelector) {
    var container = document.querySelector(containerSelector);
    if (!container) return;
    var lang = getCurrentLang();
    container.innerHTML = '';
    games.forEach(function (game) {
      var article = document.createElement('article');
      article.className = 'game-card';
      var title = game.title;
      var desc  = lang === 'th' ? game.descTh : game.descEn;
      var btn   = lang === 'th' ? 'ดูรายละเอียด' : 'View Details';
      var cardBanner = game.cardImg
        ? '<img src="' + game.cardImg + '" alt="' + title + '" class="game-card__banner" style="object-fit:cover;">'
        : ['<div class="game-card__banner placeholder">',
           '  <svg width="36" height="36" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="opacity:0.35"><rect x="10" y="28" width="28" height="12" rx="3" fill="currentColor"/><path d="M12 28C12 19.163 17.373 12 24 12C30.627 12 36 19.163 36 28H12Z" fill="currentColor"/></svg>',
           '  <span>' + (game.bannerAlt || 'Game Banner') + '</span>',
           '</div>'].join('');
      article.innerHTML = [
        cardBanner,
        '<div class="game-card__body">',
        '  <p class="game-card__studio">Time And Time Studio</p>',
        '  <h3 class="game-card__title">' + title + '</h3>',
        '  <p class="game-card__desc">' + desc + '</p>',
        '  <div class="game-card__footer">',
        '    <a href="' + game.detailHref + '" class="btn btn--primary">' + btn + '</a>',
        '  </div>',
        '</div>',
      ].join('');
      container.appendChild(article);
    });
  }

  /* ─── 7. GAME DATA ───────────────────────────── */
  var GAMES = [
    {
      title: 'Battle Mushroom',
      cardImg: 'assets/battle-mushroom-card.png',
      descEn: "One day, a group of mushrooms was stepped on. Feeling stressed and vengeful, they began invading other plants and species. Because of this, other plants and living creatures had to come together to defend against the mushroom group's invasion.",
      descTh: 'ในวันหนึ่ง มีเห็ดกลุ่มหนึ่งโดนเหยียบ แล้วทำให้เห็ดกลุ่มนั้นเครียดแค้นจึงไปรุกรานพืชพันธุ์อื่น และสิ่งมีชีวิตสายพันธุ์อื่นๆ ด้วยเหตุนี้จึงทำให้พืชพันธุ์ และสิ่งมีชีวิตสายพันธุ์อื่นๆ ต้องมารวมตัวกันเพื่อป้องกันการรุกรานของเห็ดกลุ่มนั้น',
      bannerAlt: 'Battle Mushroom — Game Banner',
      detailHref: 'game-battle-mushroom.html',
    },
    // ── ADD NEW GAMES BELOW ──
    // { title: '...', cardImg: 'assets/....png', descEn: '...', descTh: '...', bannerAlt: '...', detailHref: '...' },
  ];

  /* ─── 7b. GAMES FROM GAME CENTER (repo TimeAndTimeStudio/Game) ─── */
  // 1) raw.githubusercontent.com (registry.json หลัก)  2) GitHub Pages (สำรอง)
  // 3) '../' = registry.json ในโฟลเดอร์ repo ที่อยู่ติดกับ games/ (สำรองสุดท้าย)
  var GAME_SOURCES = [
    'https://raw.githubusercontent.com/TimeAndTimeStudio/Game/refs/heads/main/',
    'https://timeandtimestudio.github.io/Game/',
    '../'
  ];
  var PLAY_PAGES = 'https://timeandtimestudio.github.io/Game/';
  var registryStatus = { state: 'loading', version: 'facf1ec+diag' };
  var communityBase = GAME_SOURCES[0];
  var community = [];

  function assetUrl(p, kind) {
    var re = kind === 'logo'
      ? /^logos\/[a-z0-9-]+\/[0-9a-f]{10}\.(png|jpg|webp)$/
      : /^shots\/[a-z0-9-]+\/[0-9a-f]{10}\.(png|jpg|webp)$/;
    return typeof p === 'string' && re.test(p) ? communityBase + p : null;
  }

  // ปุ่มเล่นไปที่ https://center.timeandtime.online/<slug>
  function playUrl(slug) {
    return 'https://center.timeandtime.online/' + encodeURIComponent(slug);
  }

  function mk(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // สร้างการ์ดด้วย DOM (textContent) เพราะข้อมูลมาจากผู้ใช้ Game Center
  function renderCommunity() {
    ['#games-container', '#featured-container'].forEach(renderCommunityInto);
  }
  function renderCommunityInto(selector) {
    var container = document.querySelector(selector);
    if (!container || !community.length) return;
    var lang = getCurrentLang();
    community.forEach(function (g) {
      var card = mk('article', 'game-card');
      var img = assetUrl(g.shots[0], 'shot') || assetUrl(g.logo, 'logo');
      if (img) {
        var im = mk('img', 'game-card__banner');
        im.src = img;
        im.alt = g.title;
        im.loading = 'lazy';
        im.style.objectFit = 'cover';
        card.appendChild(im);
      } else {
        var ph = mk('div', 'game-card__banner placeholder');
        ph.appendChild(mk('span', '', (g.title || '?').trim().charAt(0).toUpperCase()));
        card.appendChild(ph);
      }
      var body = mk('div', 'game-card__body');
      body.appendChild(mk('p', 'game-card__studio', (lang === 'th' ? 'โดย ' : 'By ') + g.owner));
      body.appendChild(mk('h3', 'game-card__title', g.title));
      if (g.description) {
        var d = mk('p', 'game-card__desc', g.description);
        d.style.whiteSpace = 'pre-line';
        body.appendChild(d);
      }
      var foot = mk('div', 'game-card__footer');
      var more = mk('a', 'btn btn--primary', lang === 'th' ? 'ดูรายละเอียด' : 'View Details');
      more.href = 'game-community.html?slug=' + encodeURIComponent(g.slug);
      foot.appendChild(more);
      var a = mk('a', 'btn btn--outline', lang === 'th' ? 'เล่นเลย' : 'Play');
      a.href = playUrl(g.slug);
      a.target = '_blank';
      a.rel = 'noopener';
      foot.appendChild(a);
      body.appendChild(foot);
      card.appendChild(body);
      container.appendChild(card);
    });
  }

  // หน้าต่างรายละเอียด: โลโก้ ชื่อ รายละเอียด สกรีนช็อต (ดึงรูปจาก repo Game) และปุ่มเล่น
  function openCommunityDetail(g) {
    var dlg = document.getElementById('game-dialog');
    if (!dlg) return;
    var lang = getCurrentLang();
    var box = mk('div', 'game-dialog__body');
    var close = mk('button', 'btn btn--outline game-dialog__close', lang === 'th' ? 'ปิด' : 'Close');
    close.type = 'button';
    close.addEventListener('click', function () { dlg.close(); });
    box.appendChild(close);

    var head = mk('div', 'game-dialog__head');
    var lg = assetUrl(g.logo, 'logo');
    if (lg) {
      var li = mk('img', 'game-dialog__logo');
      li.src = lg;
      li.alt = g.title;
      head.appendChild(li);
    }
    var ht = mk('div');
    ht.appendChild(mk('p', 'game-card__studio', (lang === 'th' ? 'โดย ' : 'By ') + g.owner));
    ht.appendChild(mk('h2', 'game-dialog__title', g.title));
    if (g.updated) ht.appendChild(mk('p', 'game-dialog__meta', (lang === 'th' ? 'อัปเดต ' : 'Updated ') + g.updated));
    head.appendChild(ht);
    box.appendChild(head);

    box.appendChild(mk('p', 'game-dialog__desc', g.description || (lang === 'th' ? 'ยังไม่มีรายละเอียด' : 'No description yet.')));

    var urls = g.shots.map(function (p) { return assetUrl(p, 'shot'); }).filter(Boolean);
    if (urls.length) {
      var big = mk('img', 'game-dialog__big');
      big.src = urls[0];
      big.alt = g.title;
      var thumbs = mk('div', 'game-dialog__shots');
      urls.forEach(function (u, i) {
        var im = mk('img');
        im.src = u;
        im.alt = g.title + ' — ' + (i + 1);
        im.loading = 'lazy';
        im.addEventListener('click', function () { big.src = u; big.alt = im.alt; });
        thumbs.appendChild(im);
      });
      box.appendChild(big);
      if (urls.length > 1) box.appendChild(thumbs);
    }

    var play = mk('a', 'btn btn--primary', lang === 'th' ? 'เล่นเกมนี้' : 'Play now');
    play.href = playUrl(g.slug);
    play.target = '_blank';
    play.rel = 'noopener';
    box.appendChild(play);

    dlg.replaceChildren(box);
    if (dlg.showModal) dlg.showModal();
  }
  (function () {
    var dlg = document.getElementById('game-dialog');
    if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  })();

  function normalizeRegistry(data) {
    return Object.keys(data || {}).map(function (slug) {
      var g = data[slug] || {};
      return {
        slug: slug,
        title: String(g.title || slug),
        owner: String(g.owner || '-'),
        updated: String(g.updated || ''),
        description: String(g.description || ''),
        logo: g.logo || null,
        shots: Array.isArray(g.shots) ? g.shots : []
      };
    }).sort(function (x, y) {
      return y.updated.localeCompare(x.updated) || x.title.localeCompare(y.title);
    });
  }

  // แสดงข้อความ error บนหน้าเว็บ (ใต้การ์ดเกม) เมื่อโหลด registry ไม่สำเร็จ
  function showCommunityError(errors) {
    var container = document.querySelector('#games-container') || document.querySelector('#featured-container');
    if (!container) return;
    var old = document.getElementById('community-error');
    if (old) old.remove();
    var box = mk('div', 'community-error');
    box.id = 'community-error';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'grid-column:1/-1;padding:16px 18px;border:1px solid #e5484d;border-radius:10px;background:rgba(229,72,77,.08);color:#e5484d;font-size:.9rem;line-height:1.6;';
    box.appendChild(mk('strong', '', getCurrentLang() === 'th'
      ? 'โหลดรายการเกมจาก registry.json ไม่สำเร็จ'
      : 'Failed to load games from registry.json'));
    errors.forEach(function (e) {
      box.appendChild(mk('div', '', e.url + ' → ' + e.msg));
    });
    container.appendChild(box);
  }

  function loadCommunity(i, errors) {
    errors = errors || [];
    if (!document.querySelector('#games-container') && !document.querySelector('#featured-container')) return;
    if (i >= GAME_SOURCES.length) { registryStatus.state = 'error'; showCommunityError(errors); return; }
    var url = GAME_SOURCES[i] + 'registry.json';
    fetch(url, { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        registryStatus.state = 'ok';
        communityBase = GAME_SOURCES[i];
        community = normalizeRegistry(data);
        try {
          renderCommunity();
        } catch (err) {
          showCommunityError([{ url: url, msg: 'render error: ' + err.message }]);
          return;
        }
        var empty = document.getElementById('games-empty');
        if (empty && community.length) empty.style.display = 'none';
      })
      .catch(function (err) {
        errors.push({ url: url, msg: err && err.message ? err.message : String(err) });
        loadCommunity(i + 1, errors);
      });
  }

  /* ─── 8. SCROLL REVEAL ───────────────────────── */
  function initScrollReveal() {
    var style = document.createElement('style');
    style.textContent = [
      '.reveal { opacity: 0; transform: translateY(18px); transition: opacity 0.5s ease, transform 0.5s ease; }',
      '.reveal.visible { opacity: 1; transform: none; }',
    ].join('');
    document.head.appendChild(style);
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ─── INIT ───────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {
    setActiveNav();
    initSmoothScroll();
    initMobileNav();
    initScrollReveal();
    initLangToggle();
    loadCommunity(0, []);

    if (document.querySelector('#featured-container')) renderGameCards(GAMES, '#featured-container');
    if (document.querySelector('#games-container'))   renderGameCards(GAMES, '#games-container');
    renderCommunity();
  });

  window.TAT = { registryStatus: registryStatus, renderGameCards: renderGameCards, GAMES: GAMES, applyLang: applyLang, getCurrentLang: getCurrentLang };
})();
