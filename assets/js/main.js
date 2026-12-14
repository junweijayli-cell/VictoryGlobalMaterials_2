/* Victory Global Materials — page interactions (no dependencies) */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('reduced');
  const isCompact = () => window.innerWidth <= 820 || reduce;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ZH = /^zh/i.test(root.lang);
  const T = ZH ? {
    openMenu: '打开菜单', closeMenu: '关闭菜单',
    cat: { water: '给水系统', drainage: '排水系统', gas: '燃气系统', conduit: '电工套管' },
    ref: '目录参考', alt: '目录参考图', specs: '规格概览',
    specNote: '以上为现有目录中的系列参考。具体配置、额定值与供货情况以报价确认为准。',
    apps: '典型应用', docs: '可索取的文件', before: '选型前请确认', faq: '采购常见问题',
    discuss: '咨询此产品', page: '查看英文产品页 ↗',
    form: {
      sending: '发送中…', retry: '重试',
      sendingNote: ['正在发送您的询价…', '通常只需几秒钟。'],
      slow: ['发送时间比平时长。', '我们仍在为您发送。您也可以现在通过 WhatsApp 或电子邮件发送同一份询价——内容已为您填好。'],
      fail: ['暂时无法通过网站发送您的询价。', '请改用 WhatsApp 或电子邮件发送——内容已为您填好，您填写的信息没有丢失。'],
      wa: '通过 WhatsApp 发送', mail: '通过电子邮件发送',
      head: '来自 Victory Global 网站的询价', mailSubject: '项目询价',
      fields: { name: '姓名', email: '电子邮箱', company: '公司 / 项目', destination: '目的地', product: '意向产品', message: '项目需求' },
    },
  } : {
    openMenu: 'Open menu', closeMenu: 'Close menu',
    cat: { water: 'Water Supply', drainage: 'Drainage', gas: 'Gas Supply', conduit: 'Electrical Conduit' },
    ref: 'Catalogue reference', alt: 'catalogue reference', specs: 'Specifications at a glance',
    specNote: 'Family-level references from our existing catalogue. Confirm the selected configuration, ratings and availability with your quotation.',
    apps: 'Typical applications', docs: 'Documents to request', before: 'Before you specify', faq: 'Buyer questions',
    discuss: 'Discuss this product', page: 'Open the full product page ↗',
    form: {
      sending: 'Sending…', retry: 'Try again',
      sendingNote: ['Sending your enquiry…', 'This usually takes a few seconds.'],
      slow: ['This is taking longer than usual.', 'We are still sending it. If you prefer, send the same enquiry now on WhatsApp or by email — your details are already filled in.'],
      fail: ['Your enquiry could not be sent through the website just now.', 'Please send it on WhatsApp or by email instead — your details are already filled in, nothing you typed is lost.'],
      wa: 'Send on WhatsApp', mail: 'Send by email',
      head: 'Enquiry from the Victory Global website', mailSubject: 'Project enquiry',
      fields: { name: 'Name', email: 'Email', company: 'Company / project', destination: 'Destination', product: 'Product', message: 'Requirements' },
    },
  };

  /* ---------- reveal on enter ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  $$('[data-reveal]').forEach((el) => {
    const sibs = Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal'));
    el.style.setProperty('--d', sibs.indexOf(el) % 6);
    io.observe(el);
  });

  /* ---------- statement: word-by-word light-up ---------- */
  const statement = $('[data-words]');
  let words = [];
  if (statement) {
    statement.setAttribute('aria-label', statement.textContent.replace(/\s+/g, ' ').trim());
    const text = statement.textContent.trim();
    // Chinese has no spaces: light it up character by character instead of word by word
    const parts = ZH ? Array.from(text.replace(/\s+/g, '')) : text.split(/ +/);
    statement.innerHTML = parts.map((w) => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(ZH ? '' : ' ');
    words = $$('.w', statement);
  }

  /* ---------- elements driven by scroll ---------- */
  const nav = $('[data-nav-bar]');
  const hero = $('[data-hero]');
  const systems = $('[data-hscroll]');
  const track = $('[data-track]');
  const panels = track ? $$('.system', track) : [];
  const sysIndex = $('[data-sys-index]');
  const process = $('#process');
  const stepsList = $('[data-steps]');
  const steps = $$('.step');
  const navSections = $$('[data-nav]');
  const navLinks = $$('.nav__links a');
  const linkTargets = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  function progressOf(el) {
    const r = el.getBoundingClientRect();
    const travel = r.height - window.innerHeight;
    if (travel <= 0) return r.top < 0 ? 1 : 0;
    return clamp(-r.top / travel);
  }

  let lastY = window.scrollY;
  let ticking = false;
  let lastWordLit = -1;

  function update() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const compact = isCompact();

    // hero progress -> CSS (copy fades, tunnel message, white-out)
    let heroP = 0;
    if (hero) {
      heroP = compact && root.classList.contains('no-webgl') ? 0 : progressOf(hero);
      hero.style.setProperty('--p', heroP.toFixed(4));
    }

    // systems: vertical scroll drives a horizontal track
    if (systems && track) {
      if (!compact) {
        const p = progressOf(systems);
        systems.style.setProperty('--p', p.toFixed(4));
        const max = Math.max(0, track.scrollWidth - track.clientWidth);
        track.style.transform = `translate3d(${(-p * max).toFixed(1)}px,0,0)`;
        const w = window.innerWidth;
        panels.forEach((panel) => {
          const r = panel.getBoundingClientRect();
          const off = (r.left + r.width / 2 - w / 2) / w;
          $$('[data-depth]', panel).forEach((d) => {
            d.style.transform = `translate3d(${(off * -70 * parseFloat(d.dataset.depth)).toFixed(1)}px,0,0)`;
          });
        });
        if (sysIndex) sysIndex.textContent = String(Math.min(panels.length, Math.round(p * (panels.length - 1)) + 1)).padStart(2, '0');
      } else {
        track.style.transform = '';
        $$('[data-depth]', track).forEach((d) => { d.style.transform = ''; });
      }
    }

    // about statement words
    if (words.length) {
      const r = statement.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * 0.88 - r.top) / (r.height + vh * 0.38));
      const lit = p * words.length * 1.12;
      if (Math.abs(lit - lastWordLit) > 0.05) {
        lastWordLit = lit;
        words.forEach((w, i) => { w.style.opacity = (0.14 + 0.86 * clamp(lit - i)).toFixed(3); });
      }
    }

    // process: water fills the pipe as steps are reached
    if (stepsList && process) {
      const r = stepsList.getBoundingClientRect();
      const line = vh * 0.58;
      process.style.setProperty('--fill', clamp((line - r.top) / r.height).toFixed(4));
      steps.forEach((s) => {
        const sr = s.getBoundingClientRect();
        s.classList.toggle('is-on', sr.top + 25 < line);
      });
    }

    // nav: theme by the section underneath, hide on scroll down
    if (nav) {
      const probe = 38;
      let theme = 'dark';
      for (const s of navSections) {
        const r = s.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) {
          theme = s.dataset.nav;
          if (s === hero && heroP > 0.93) theme = 'light';
          break;
        }
      }
      nav.classList.toggle('is-light', theme === 'light');
      nav.classList.toggle('is-scrolled', y > 24);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (goingDown && y > 260 && !nav.classList.contains('menu-open')) nav.classList.add('is-hidden');
      else if (goingUp || y < 120) nav.classList.remove('is-hidden');

      let current = null;
      linkTargets.forEach((t) => {
        const r = t.getBoundingClientRect();
        if (r.top < vh * 0.45 && r.bottom > vh * 0.45) current = t.id;
      });
      navLinks.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === '#' + current));
    }
    lastY = y;
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  /* ---------- mobile menu ---------- */
  const toggle = $('[data-menu-toggle]');
  const menu = $('#mobile-menu');
  if (toggle && menu) {
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? T.closeMenu : T.openMenu);
      menu.hidden = !open;
      nav.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('menu-lock', open);
      if (open) nav.classList.add('is-scrolled');
    };
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) { setMenu(false); toggle.focus(); }
    });
    window.addEventListener('resize', () => { if (!menu.hidden && window.innerWidth > 980) setMenu(false); });
  }

  /* ---------- product filters ---------- */
  const filters = $$('[data-filter]');
  const cards = $$('.product-card');
  function applyFilter(cat) {
    filters.forEach((f) => {
      const on = f.dataset.filter === cat;
      f.classList.toggle('is-active', on);
      f.setAttribute('aria-selected', String(on));
    });
    cards.forEach((c) => {
      const show = cat === 'all' || c.dataset.cat === cat;
      c.classList.toggle('is-hidden', !show);
      if (show) c.classList.add('is-in');
    });
  }
  filters.forEach((f) => f.addEventListener('click', () => applyFilter(f.dataset.filter)));
  $$('[data-filter-link]').forEach((a) => a.addEventListener('click', () => applyFilter(a.dataset.filterLink)));

  /* ---------- product drawer ---------- */
  const catalog = window.VG_CATALOG || [];
  const byId = Object.fromEntries(catalog.map((p) => [p.id, p]));
  const drawer = $('[data-drawer]');
  const drawerBody = $('[data-drawer-body]');
  const drawerPanel = drawer ? $('.drawer__panel', drawer) : null;
  const catName = T.cat;
  let lastFocus = null;

  function list(items) {
    return `<ul class="list">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
  }
  function renderProduct(p) {
    return `
      <div class="drawer__media"><img src="${esc(p.image)}" alt="${esc(p.name)} ${T.alt}"></div>
      <div class="drawer__content">
        <div>
          <p class="drawer__eyebrow">${esc(p.no)} · ${esc(catName[p.category] || '')} · ${T.ref}</p>
          <h2 id="drawer-title">${esc(p.name)}</h2>
          <p class="drawer__lead">${esc(p.lead)}</p>
          <ul class="tags" style="margin-top:16px">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </div>
        ${p.specs.length ? `<div><h3>${T.specs}</h3><dl class="spec-table">${p.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          <p class="drawer__note" style="margin-top:12px">${T.specNote}</p></div>` : ''}
        <div class="drawer__cols">
          ${p.applications.length ? `<div><h3>${T.apps}</h3>${list(p.applications)}</div>` : ''}
          ${p.documents.length ? `<div><h3>${T.docs}</h3>${list(p.documents)}</div>` : ''}
        </div>
        ${p.before.length ? `<div><h3>${T.before}</h3>${list(p.before)}</div>` : ''}
        ${p.faq.length ? `<div class="faq"><h3>${T.faq}</h3>${p.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>` : ''}
        <div class="drawer__actions">
          <a class="btn btn--primary" href="#contact" data-enquire="${esc(p.name)}">${T.discuss} <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4"/></svg></a>
          <a class="btn btn--glass btn--ghost" href="https://wa.me/6585259379">WhatsApp +65 8525 9379</a>
        </div>
        <p class="drawer__note"><a href="https://victoryglobalmaterials.com/${esc(p.page)}">${T.page}</a></p>
      </div>`;
  }
  function openDrawer(id, trigger) {
    const p = byId[id];
    if (!p || !drawer) return;
    lastFocus = trigger || document.activeElement;
    drawerBody.innerHTML = renderProduct(p);
    drawer.hidden = false;
    document.body.classList.add('drawer-open');
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      drawerPanel.scrollTop = 0;
      drawerPanel.focus({ preventScroll: true });
    });
  }
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-open');
    document.body.classList.remove('drawer-open');
    setTimeout(() => { drawer.hidden = true; }, reduce ? 0 : 600);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
      e.preventDefault();
      openDrawer(opener.dataset.open, opener);
      return;
    }
    if (e.target.closest('[data-drawer-close]')) {
      closeDrawer();
      return;
    }
    const enquire = e.target.closest('[data-enquire]');
    if (enquire) {
      const select = $('#f-product');
      if (select) select.value = enquire.dataset.enquire;
      closeDrawer();
      setTimeout(() => $('#f-message') && $('#f-message').focus({ preventScroll: true }), 700);
    }
    const dest = e.target.closest('[data-destination]');
    if (dest) {
      const input = $('#f-destination');
      if (input && !input.value) input.value = dest.dataset.destination;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (e.key === 'Tab' && drawer && !drawer.hidden) {
      const f = $$('a[href], button, summary, [tabindex]:not([tabindex="-1"])', drawerPanel).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- enquiry form: send in the background, never lose an enquiry ----------
     Posts to FormSubmit's AJAX endpoint. If it is slow, WhatsApp / email buttons with the
     enquiry already written appear while it keeps trying; if it fails, they stay as the way
     to send. Without JavaScript the form still posts normally (and FormSubmit redirects to _next). */
  const form = $('.contact-form');
  const statusBox = form && $('[data-form-status]', form);
  if (form && statusBox && window.fetch && window.FormData && window.AbortController) {
    const F = T.form;
    const submitBtn = $('button[type="submit"]', form);
    const btnHTML = submitBtn.innerHTML;
    const SLOW_MS = 8000;
    const GIVE_UP_MS = 110000;
    const waLink = $('a[href^="https://wa.me/"]');
    const mailLink = $('a[href^="mailto:"]');
    const waBase = (waLink ? waLink.getAttribute('href') : 'https://wa.me/6585259379').split('?')[0];
    const mailTo = (mailLink ? mailLink.getAttribute('href') : 'mailto:victoryglobalmaterials@gmail.com').split('?')[0];
    let busy = false;

    const summary = () => {
      const d = new FormData(form);
      const sel = $('#f-product', form);
      const product = sel ? (sel.value || sel.options[sel.selectedIndex].text) : '';
      const L = F.fields;
      const c = ZH ? '：' : ': ';
      return [F.head, '',
        `${L.name}${c}${d.get('name') || ''}`,
        `${L.email}${c}${d.get('email') || ''}`,
        `${L.company}${c}${d.get('company') || ''}`,
        `${L.destination}${c}${d.get('destination') || ''}`,
        `${L.product}${c}${product}`,
        '', `${L.message}${c.trim()}`, String(d.get('message') || '')].join('\n');
    };
    const backupButtons = () => {
      const text = summary();
      const wa = `${waBase}?text=${encodeURIComponent(text)}`;
      const mail = `${mailTo}?subject=${encodeURIComponent(F.mailSubject)}&body=${encodeURIComponent(text).replace(/%0A/g, '%0D%0A')}`;
      return `<div class="form-status__actions">
          <a class="btn btn--primary" href="${esc(wa)}" target="_blank" rel="noopener">${F.wa}</a>
          <a class="btn btn--glass" href="${esc(mail)}">${F.mail}</a>
        </div>`;
    };
    const show = (warn, [title, text], withButtons) => {
      statusBox.hidden = false;
      statusBox.classList.toggle('is-warn', warn);
      statusBox.innerHTML = `<strong>${title}</strong>${text}${withButtons ? backupButtons() : ''}`;
    };
    const setButton = (label, sending) => {
      submitBtn.disabled = sending;
      submitBtn.classList.toggle('is-sending', sending);
      submitBtn.innerHTML = btnHTML.replace(/^[^<]*/, `${label} `);
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      setButton(F.sending, true);
      show(false, F.sendingNote, false);
      const ctrl = new AbortController();
      const slowTimer = setTimeout(() => show(true, F.slow, true), SLOW_MS);
      const giveUp = setTimeout(() => ctrl.abort(), GIVE_UP_MS);
      const stopTimers = () => { clearTimeout(slowTimer); clearTimeout(giveUp); };
      const endpoint = form.action.replace('://formsubmit.co/', '://formsubmit.co/ajax/');
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
        signal: ctrl.signal,
      })
        .then((r) => r.json().catch(() => ({})).then((j) => ({ ok: r.ok, j })))
        .then(({ ok, j }) => {
          if (!ok || String(j.success) !== 'true') throw new Error(j.message || 'not sent');
          stopTimers();
          window.location.href = 'thank-you.html';
        })
        .catch(() => {
          stopTimers();
          busy = false;
          setButton(F.retry, false);
          show(true, F.fail, true);
        });
    });
  }

  /* ---------- markets: focus a route on hover ---------- */
  const markets = $$('.market[data-route]');
  function focusRoute(key) {
    markets.forEach((m) => m.classList.toggle('is-active', m.dataset.route === key));
    $$('[data-route-path]').forEach((path) => path.classList.toggle('is-focus', path.dataset.routePath === key));
  }
  markets.forEach((m) => {
    m.addEventListener('mouseenter', () => focusRoute(m.dataset.route));
    m.addEventListener('focusin', () => focusRoute(m.dataset.route));
  });
  const list0 = $('.market-list');
  const defaultRoute = (list0 && list0.dataset.defaultRoute) || 'my';
  if (list0) list0.addEventListener('mouseleave', () => focusRoute(defaultRoute));
  focusRoute(defaultRoute);
})();
