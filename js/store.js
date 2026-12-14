/* ==========================================================================
   SAINT CULT — Store Data, Persistent Bag & Shared UI Controller
   ========================================================================== */

const BRAND = {
  name: 'SAINT CULT',
  tagline: 'Accra Heavyweight Streetwear',
  phoneDisplay: '0201321499',
  phoneIntl: '233201321499',
  snapchat: 'saint.andrew',
  location: 'Accra, Ghana',
  logo: 'saint4..jpeg',
  currency: 'GH₵'
};

const PRODUCTS = [
  {
    id: 'aura-cult-tee',
    sku: 'SC-001',
    name: 'SAINTS CULT — Aura Heavy Tee',
    shortName: 'SAINTS CULT Aura Tee',
    price: 100,
    colorway: 'Black',
    drop: 'DROP 01',
    image: 'saint1..jpeg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontDetail: 'Cobalt aura SAINTS wordmark beneath chrome crown of thorns with three ascending celestial silhouettes.',
    backDetail: 'Oversized white CULT bubble print above monochrome halftone trio editorial artwork.',
    fabric: '280 GSM Heavyweight Combed Cotton',
    fit: 'Boxy Oversized Drop-Shoulder Fit',
    description:
      'Signature black heavyweight tee from SAINT CULT. Features our electric cobalt aura front emblem under a barbed crown of thorns and a high-contrast CULT back print engineered for Accra street presence.'
  },
  {
    id: 'legion-nun-tee',
    sku: 'SC-002',
    name: 'SAINTS LEGION — Editorial Tee',
    shortName: 'SAINTS LEGION Tee',
    price: 100,
    colorway: 'White',
    drop: 'DROP 02',
    image: 'saint2..jpeg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontDetail: 'Drop-shadow SAINTS puff graphic, twin stars, and distressed monochrome praying nun artwork.',
    backDetail: 'Bold LEGION bubble lettering paired with distressed halftone figure silhouettes.',
    fabric: '280 GSM Heavyweight Combed Cotton',
    fit: 'Boxy Oversized Drop-Shoulder Fit',
    description:
      'Crisp optic white statement piece combining sacred monochrome iconography with raw halftone street art. Screen-printed front and back in high-density ink.'
  },
  {
    id: 'fallen-cherub-tee',
    sku: 'SC-003',
    name: 'SAINTS FALLEN — Cherub Tee',
    shortName: 'SAINTS FALLEN Tee',
    price: 100,
    colorway: 'White',
    drop: 'DROP 03',
    image: 'saint3..jpeg',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    frontDetail: 'SAINTS arch logo surrounded by stars over a three-figure youth crew silhouette.',
    backDetail: 'FALLEN haloed bubble print above distressed cherub graphic.',
    fabric: '280 GSM Heavyweight Combed Cotton',
    fit: 'Boxy Oversized Drop-Shoulder Fit',
    description:
      'Archival newsprint-inspired monochrome street tee celebrating the inner circle. Built with a thick ribbed collar and structured boxy drape.'
  }
];

const CART_STORAGE_KEY = 'saint_cult_cart_v1';

function formatPrice(amount) {
  return `${BRAND.currency} ${Number(amount).toFixed(2)}`;
}

function getCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    const items = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items)) return [];
    return items.map((item) => {
      const latest = PRODUCTS.find((p) => p.id === item.id);
      return latest ? { ...item, price: latest.price } : item;
    });
  } catch (err) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(productId, size = 'L', quantity = 1) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find((item) => item.id === productId && item.size === size);
  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({
      id: product.id,
      sku: product.sku,
      name: product.shortName,
      price: product.price,
      image: product.image,
      colorway: product.colorway,
      size,
      qty: quantity
    });
  }
  saveCart(cart);
  triggerCartBump();
  showToast(`Added ${product.shortName} (${size}) to bag`);
  openCartDrawer();
}

function triggerCartBump() {
  document.querySelectorAll('.cart-count-badge, .mobile-dock-badge').forEach((badge) => {
    badge.classList.remove('is-bumping');
    void badge.offsetWidth;
    badge.classList.add('is-bumping');
  });
}

function updateCartItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
}

function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function getCartTotals() {
  const cart = getCart();
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  return { count, subtotal };
}

function showToast(message) {
  let toast = document.getElementById('sc-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'sc-toast';
    toast.className = 'toast-banner';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__scToastTimer);
  window.__scToastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2600);
}

function injectCartDrawer() {
  if (document.getElementById('sc-cart-drawer')) return;

  const backdrop = document.createElement('div');
  backdrop.id = 'sc-cart-backdrop';
  backdrop.className = 'cart-backdrop';
  backdrop.addEventListener('click', closeCartDrawer);

  const drawer = document.createElement('aside');
  drawer.id = 'sc-cart-drawer';
  drawer.className = 'cart-drawer';
  drawer.setAttribute('aria-label', 'Shopping Bag');
  drawer.innerHTML = `
    <div class="cart-drawer-header">
      <h3>Your Bag (<span id="drawer-bag-count">0</span>)</h3>
      <button type="button" class="icon-close-btn" id="sc-cart-close" aria-label="Close bag">&times;</button>
    </div>
    <div class="cart-drawer-items" id="sc-cart-items"></div>
    <div class="cart-drawer-footer">
      <div class="summary-row">
        <span>Subtotal</span>
        <strong id="sc-cart-subtotal">${BRAND.currency} 0.00</strong>
      </div>
      <p style="font-size: 0.78rem; color: #525252;">
        Delivery across Accra & nationwide Ghana calculated at checkout.
      </p>
      <a href="checkout.html" class="btn btn-black btn-full" id="sc-checkout-link">Proceed to Checkout</a>
      <button type="button" class="btn btn-outline-black btn-sm btn-full" id="sc-continue-btn">Continue Shopping</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  document.getElementById('sc-cart-close').addEventListener('click', closeCartDrawer);
  document.getElementById('sc-continue-btn').addEventListener('click', closeCartDrawer);
}

function openCartDrawer() {
  injectCartDrawer();
  updateCartUI();
  document.getElementById('sc-cart-backdrop').classList.add('open');
  document.getElementById('sc-cart-drawer').classList.add('open');
}

function closeCartDrawer() {
  const backdrop = document.getElementById('sc-cart-backdrop');
  const drawer = document.getElementById('sc-cart-drawer');
  if (backdrop) backdrop.classList.remove('open');
  if (drawer) drawer.classList.remove('open');
}

function updateCartUI() {
  const { count, subtotal } = getCartTotals();

  document.querySelectorAll('.js-cart-count').forEach((el) => {
    el.textContent = count;
  });

  const drawerCount = document.getElementById('drawer-bag-count');
  const drawerSubtotal = document.getElementById('sc-cart-subtotal');
  const itemsWrap = document.getElementById('sc-cart-items');

  if (drawerCount) drawerCount.textContent = count;
  if (drawerSubtotal) drawerSubtotal.textContent = formatPrice(subtotal);

  if (itemsWrap) {
    const cart = getCart();
    if (cart.length === 0) {
      itemsWrap.innerHTML = `
        <div style="text-align: center; padding: 48px 12px;">
          <p style="font-family: var(--font-mono); font-size: 0.85rem; text-transform: uppercase; margin-bottom: 16px;">
            Your bag is currently empty.
          </p>
          <a href="shop.html" class="btn btn-black btn-sm">Explore The Drop</a>
        </div>
      `;
    } else {
      itemsWrap.innerHTML = cart
        .map(
          (item, idx) => `
          <div class="cart-item-row">
            <img src="${item.image}" alt="${item.name}">
            <div>
              <div style="display:flex; justify-content:space-between; gap:8px;">
                <strong style="font-family:var(--font-display); font-size:0.95rem; text-transform:uppercase;">${item.name}</strong>
                <button type="button" onclick="removeCartItem(${idx})" style="font-family:var(--font-mono); font-size:0.72rem; text-decoration:underline;">Remove</button>
              </div>
              <div style="font-family:var(--font-mono); font-size:0.74rem; color:#525252; margin-top:4px;">
                Size: ${item.size} &bull; ${item.colorway}
              </div>
              <div class="cart-item-controls">
                <div class="qty-stepper" style="border-color: rgba(0,0,0,0.3);">
                  <button type="button" onclick="updateCartItemQty(${idx}, -1)" style="width:30px; height:30px;">-</button>
                  <span style="min-width:28px; font-size:0.8rem;">${item.qty}</span>
                  <button type="button" onclick="updateCartItemQty(${idx}, 1)" style="width:30px; height:30px;">+</button>
                </div>
                <strong style="font-family:var(--font-mono); font-size:0.9rem;">${formatPrice(item.price * item.qty)}</strong>
              </div>
            </div>
          </div>
        `
        )
        .join('');
    }
  }

  if (typeof window.renderCheckoutSummary === 'function') {
    window.renderCheckoutSummary();
  }
}

/* Shared Product Card Renderer */
function renderProductCard(product) {
  const sizeButtons = product.sizes
    .map(
      (sz) =>
        `<button type="button" class="size-pill ${sz === 'L' ? 'selected' : ''}" data-size="${sz}">${sz}</button>`
    )
    .join('');

  return `
    <article class="product-card" data-product-id="${product.id}" data-colorway="${product.colorway.toLowerCase()}">
      <a href="product.html?id=${product.id}" class="product-media">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-badge">${product.drop}</span>
      </a>
      <div class="product-info">
        <div class="product-meta-row">
          <span>${product.sku} &bull; ${product.colorway}</span>
          <span>Front & Back Print</span>
        </div>
        <a href="product.html?id=${product.id}">
          <h3 class="product-title">${product.name}</h3>
        </a>
        <div class="product-price">${formatPrice(product.price)}</div>
        <div class="size-pills" aria-label="Select size">
          ${sizeButtons}
        </div>
        <div class="product-card-actions">
          <button type="button" class="btn btn-black btn-sm js-quick-add">Add To Bag</button>
          <a href="product.html?id=${product.id}" class="btn btn-outline-black btn-sm">Details</a>
        </div>
      </div>
    </article>
  `;
}

function bindProductCardEvents(container) {
  if (!container) return;
  container.querySelectorAll('.product-card').forEach((card, index) => {
    card.classList.add('reveal', `reveal-delay-${(index % 3) + 1}`);
    const productId = card.getAttribute('data-product-id');
    const pills = card.querySelectorAll('.size-pill');
    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        pills.forEach((p) => p.classList.remove('selected'));
        pill.classList.add('selected');
      });
    });

    const addBtn = card.querySelector('.js-quick-add');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const selected = card.querySelector('.size-pill.selected');
        const size = selected ? selected.getAttribute('data-size') : 'L';
        addToCart(productId, size, 1);
        const originalText = addBtn.textContent;
        addBtn.classList.add('is-added');
        addBtn.textContent = 'Added ✓';
        clearTimeout(addBtn.__resetTimer);
        addBtn.__resetTimer = setTimeout(() => {
          addBtn.classList.remove('is-added');
          addBtn.textContent = originalText;
        }, 1200);
      });
    }
  });
  observeScrollReveals();
}

function observeScrollReveals() {
  const targets = document.querySelectorAll(
    '.product-card, .info-card, .lookbook-item, .section-header, .form-panel, .summary-box, .pdp-gallery, .pdp-details, .size-table'
  );

  targets.forEach((el) => {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
    }
  });

  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  if (!window.__scRevealObserver) {
    window.__scRevealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
  }

  targets.forEach((el) => {
    if (!el.classList.contains('is-visible')) {
      window.__scRevealObserver.observe(el);
    }
  });
}

function injectMobileDock() {
  if (document.getElementById('sc-mobile-dock')) return;
  const path = window.location.pathname.split('/').pop() || 'index.html';

  const dock = document.createElement('nav');
  dock.id = 'sc-mobile-dock';
  dock.className = 'mobile-dock';
  dock.setAttribute('aria-label', 'Mobile Quick Actions');
  dock.innerHTML = `
    <a href="shop.html" class="mobile-dock-item ${path === 'shop.html' || path === 'product.html' ? 'active' : ''}">
      <span>Shop</span>
      <span style="font-size:0.58rem; opacity:0.7;">${BRAND.currency} 100</span>
    </a>
    <a href="lookbook.html" class="mobile-dock-item ${path === 'lookbook.html' ? 'active' : ''}">
      <span>Lookbook</span>
      <span style="font-size:0.58rem; opacity:0.7;">Drops</span>
    </a>
    <a href="https://wa.me/${BRAND.phoneIntl}" target="_blank" rel="noopener" class="mobile-dock-item">
      <span>WhatsApp</span>
      <span style="font-size:0.58rem; opacity:0.7;">0201321499</span>
    </a>
    <button type="button" class="mobile-dock-item js-open-cart ${path === 'checkout.html' ? 'active' : ''}" aria-label="Open Bag">
      <span>Bag</span>
      <span class="mobile-dock-badge js-cart-count">0</span>
    </button>
  `;
  document.body.appendChild(dock);
}

function initHeroTilt() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !window.matchMedia('(hover: hover)').matches) return;

  const showcase = document.querySelector('.hero-logo-showcase');
  if (showcase) {
    showcase.addEventListener('mousemove', (e) => {
      const rect = showcase.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      showcase.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) scale3d(1.015, 1.015, 1.015)`;
      showcase.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
      showcase.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
    });

    showcase.addEventListener('mouseleave', () => {
      showcase.style.transform = '';
    });
  }

  const hero = document.querySelector('.hero');
  if (hero) {
    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * 100;
      const py = ((e.clientY - rect.top) / rect.height) * 100;
      hero.style.setProperty('--hx', `${px.toFixed(1)}%`);
      hero.style.setProperty('--hy', `${py.toFixed(1)}%`);
    });
  }
}

function initScrollEffects() {
  if (!document.getElementById('sc-scroll-progress')) {
    const bar = document.createElement('div');
    bar.id = 'sc-scroll-progress';
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }

  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('sc-scroll-progress');
  let ticking = false;

  const updateOnScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct.toFixed(2)}%`;
    }
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateOnScroll();
}

document.addEventListener('DOMContentLoaded', () => {
  injectCartDrawer();
  injectMobileDock();
  updateCartUI();
  observeScrollReveals();
  initHeroTilt();
  initScrollEffects();

  document.querySelectorAll('.js-open-cart').forEach((btn) => {
    btn.addEventListener('click', openCartDrawer);
  });

  const mobileBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (mobileBtn && mobileDrawer) {
    if (!mobileDrawer.querySelector('.mobile-drawer-footer')) {
      const footer = document.createElement('div');
      footer.className = 'mobile-drawer-footer';
      footer.innerHTML = `
        <div class="mono-label" style="color: var(--text-muted);">Accra, Ghana // Direct Line</div>
        <a href="tel:+${BRAND.phoneIntl}" class="btn btn-white btn-sm btn-full">Call ${BRAND.phoneDisplay}</a>
        <a href="https://wa.me/${BRAND.phoneIntl}" target="_blank" rel="noopener" class="btn btn-outline-white btn-sm btn-full">WhatsApp &bull; Snap: ${BRAND.snapchat}</a>
      `;
      mobileDrawer.appendChild(footer);
    }

    const setMenuOpen = (open) => {
      mobileDrawer.classList.toggle('open', open);
      mobileBtn.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-locked', open);
    };

    mobileBtn.addEventListener('click', () => {
      setMenuOpen(!mobileDrawer.classList.contains('open'));
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        closeCartDrawer();
      }
    });
  }
});
