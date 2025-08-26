// Amadí — main JS (progressive enhancement)

(() => {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

  // Mobile nav toggle
  const navToggle = qs('[data-js="nav-toggle"]');
  const navMenu = qs('[data-js="nav-menu"]');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const on = navMenu.getAttribute('aria-expanded') === 'true';
      navMenu.setAttribute('aria-expanded', String(!on));
      navMenu.style.display = on ? 'none' : 'flex';
      navToggle.setAttribute('aria-expanded', String(!on));
    });
  }

  // Theme toggle
  const themeBtn = qs('[data-js="theme-toggle"]');
  if (themeBtn) {
    const root = document.documentElement;
    const stored = localStorage.getItem('theme');
    if (stored) root.setAttribute('data-theme', stored);

    themeBtn.addEventListener('click', () => {
      const cur = root.getAttribute('data-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      themeBtn.setAttribute('aria-pressed', String(next === 'light'));
    });
  }

  // Newsletter micro-interaction
  const newsForm = qs('[data-js="newsletter-form"]');
  if (newsForm) {
    const input = qs('#news-email', newsForm);
    const hint = qs('.form-hint', newsForm);
    newsForm.addEventListener('submit', e => {
      e.preventDefault();
      if (input.validity.valid) {
        hint.textContent = 'Thanks for joining — welcome to the list!';
        newsForm.reset();
      } else {
        hint.textContent = 'Please enter a valid email.';
      }
    });
  }

  // Cart (products page + home)
  const bagList = qs('[data-js="bag"]');
  const bagTotal = qs('[data-js="bag-total"]');
  let bag = JSON.parse(localStorage.getItem('bag') || '[]');

  const currency = n =>
    new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      maximumFractionDigits: 0,
    }).format(n);

  function renderBag() {
    if (!bagList) return;
    bagList.innerHTML = '';
    let total = 0;
    bag.forEach((item, idx) => {
      total += item.price;
      const li = document.createElement('li');
      li.innerHTML = `${item.title} — <strong>${currency(item.price)}</strong>`;
      const btn = document.createElement('button');
      btn.textContent = 'Remove';
      btn.className = 'btn btn--ghost';
      btn.addEventListener('click', () => {
        bag.splice(idx, 1);
        localStorage.setItem('bag', JSON.stringify(bag));
        renderBag();
      });
      li.appendChild(btn);
      bagList.appendChild(li);
    });
    if (bagTotal) bagTotal.textContent = currency(total);
  }
  renderBag();

  qsa('[data-js="add-cart"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product');
      const title = qs('h3', card)?.textContent?.trim() || 'Item';
      const price = Number(
        (qs('.price', card)?.textContent || '0').replace(/[^\d]/g, ''),
      );
      bag.push({title, price});
      localStorage.setItem('bag', JSON.stringify(bag));
      renderBag();
      btn.textContent = 'Added ✓';
      setTimeout(() => (btn.textContent = 'Add to bag'), 1500);
    });
  });

  // Search + filter (products/home)
  const searchInput = qs('[data-js="search"]');
  const productGrid = qs('[data-js="product-grid"]');
  function applyFilter(term) {
    if (!productGrid) return;
    qsa('.product', productGrid).forEach(card => {
      const tags = (card.getAttribute('data-tags') || '').toLowerCase();
      const title = qs('h3', card).textContent.toLowerCase();
      card.style.display =
        tags.includes(term) || title.includes(term) ? '' : 'none';
    });
  }
  if (searchInput) {
    searchInput.addEventListener('input', e =>
      applyFilter(e.target.value.toLowerCase()),
    );
  }
  qsa('[data-js="filter"]').forEach(btn => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || ''));
  });

  // Countdown timers (events/home)
  function updateCountdown(el) {
    const dateStr = el.getAttribute('data-date');
    const target = new Date(dateStr).getTime();
    const now = Date.now();
    const delta = Math.max(0, target - now);
    const d = Math.floor(delta / (1000 * 60 * 60 * 24));
    const h = Math.floor((delta / (1000 * 60 * 60)) % 24);
    const m = Math.floor((delta / (1000 * 60)) % 60);
    const s = Math.floor((delta / 1000) % 60);
    el.textContent = delta === 0 ? 'Live now' : `${d}d ${h}h ${m}m ${s}s`;
  }
  const countdowns = qsa('[data-js="countdown"]');
  if (countdowns.length) {
    setInterval(() => countdowns.forEach(updateCountdown), 1000);
    countdowns.forEach(updateCountdown);
  }

  // Footer year
  const yearEl = qs('[data-js="year"]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // DOM Structure Viewer (all pages)
  const showDomBtn = qs('[data-js="show-dom"]');
  const domViewer = qs('#dom-viewer');
  function buildDomTree(node, depth = 0) {
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const attrs = [...node.attributes]
      .map(a => `<span class="attr">${a.name}="${a.value}"</span>`)
      .join(' ');
    const tag = node.tagName.toLowerCase();
    let html = `<div class="dom-node" style="margin-left:${
      depth * 16
    }px">&lt;${tag}${attrs ? ' ' + attrs : ''}&gt;</div>`;
    node.childNodes.forEach(child => {
      html += buildDomTree(child, depth + 1);
    });
    html += `<div class="dom-node" style="margin-left:${
      depth * 16
    }px">&lt;/${tag}&gt;</div>`;
    return html;
  }
  if (showDomBtn && domViewer) {
    showDomBtn.addEventListener('click', () => {
      domViewer.hidden = false;
      domViewer.innerHTML = buildDomTree(document.body);
    });
  }

  // Accessible marquee: duplicate content to ensure seamless scroll
  const track = qs('[data-js="marquee-track"]');
  if (track) {
    track.innerHTML = track.innerHTML + track.innerHTML + track.innerHTML;
  }

  // Form validation + storage (contact page)
  const contactForm = qs('[data-js="contact-form"]');
  if (contactForm) {
    const output = qs('.form-output', contactForm);
    contactForm.addEventListener('submit', e => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(contactForm).entries());
      const valid = ['name', 'email', 'type', 'message'].every(
        k => (data[k] || '').trim().length,
      );
      if (!valid) {
        qsa('.form-hint', contactForm).forEach(
          el => (el.textContent = 'Required'),
        );
        output.hidden = false;
        output.textContent = 'Please fill all required fields.';
        output.style.color = 'var(--danger)';
        return;
      }
      const list = JSON.parse(localStorage.getItem('submissions') || '[]');
      list.push({...data, at: new Date().toISOString()});
      localStorage.setItem('submissions', JSON.stringify(list));
      contactForm.reset();
      output.hidden = false;
      output.textContent = 'Thanks! We will contact you shortly.';
      output.style.color = 'var(--success)';
    });
  }
})();
