/* ═══════════════════════════════════════════════════════════════
   RootRevive — Product Page JavaScript
   Handles: Image gallery, tabs, variant selector, quantity,
            add-to-cart, review filters, helpful button, etc.
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Gallery Images Data ──────────────────────────────────── */
  const galleryImages = [
    'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=700&h=700&fit=crop',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=700&h=700&fit=crop',
    'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=700&h=700&fit=crop',
    'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=700&h=700&fit=crop',
  ];

  const mainImage   = document.getElementById('main-image');
  const thumbs      = document.querySelectorAll('.thumb');


  /* ═══════════════════════════════════════════════════════════
     1. IMAGE GALLERY — Thumbnail click swaps main image
     ═══════════════════════════════════════════════════════════ */
  if (thumbs.length && mainImage) {
    thumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const index = parseInt(thumb.dataset.index, 10);

        // Update main image with a subtle fade
        mainImage.style.opacity = '0.5';
        mainImage.style.transform = 'scale(0.98)';

        setTimeout(() => {
          mainImage.src = galleryImages[index];
          mainImage.style.opacity = '1';
          mainImage.style.transform = 'scale(1)';
        }, 200);

        // Update active thumb
        thumbs.forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });
  }


  /* ═══════════════════════════════════════════════════════════
     2. VARIANT SELECTOR — Kit duration toggle
     ═══════════════════════════════════════════════════════════ */
  const variantBtns   = document.querySelectorAll('.variant-btn');
  const addToCartMain = document.getElementById('add-to-cart-main');
  const priceDisplay  = document.querySelector('.price-current');

  const variantPrices = {
    '1month': { price: 1499, mrp: 1999, label: '₹1,499' },
    '3month': { price: 3999, mrp: 4497, label: '₹3,999' },
    '6month': { price: 6999, mrp: 8994, label: '₹6,999' },
  };

  variantBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const variant = btn.dataset.variant;
      const info = variantPrices[variant];

      // Update active state
      variantBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Update displayed price
      if (priceDisplay) priceDisplay.textContent = info.label;

      // Update Add to Cart button text & data
      if (addToCartMain) {
        addToCartMain.dataset.productPrice = info.price;
        const btnText = addToCartMain.querySelector('.btn-text');
        if (btnText) btnText.textContent = `Add to Cart — ${info.label}`;
      }

      // Update price-save and price-mrp
      const mrpEl  = document.querySelector('.price-mrp');
      const saveEl = document.querySelector('.price-save');
      if (mrpEl) mrpEl.textContent = `₹${info.mrp.toLocaleString('en-IN')}`;
      if (saveEl) {
        const saved = info.mrp - info.price;
        const pct = Math.round((saved / info.mrp) * 100);
        saveEl.textContent = `You save ₹${saved.toLocaleString('en-IN')} (${pct}%)`;
      }
    });
  });


  /* ═══════════════════════════════════════════════════════════
     3. QUANTITY SELECTOR
     ═══════════════════════════════════════════════════════════ */
  let productQty = 1;
  const qtyDisplay = document.getElementById('qty-display');
  const qtyMinus   = document.getElementById('qty-minus');
  const qtyPlus    = document.getElementById('qty-plus');

  if (qtyMinus && qtyPlus && qtyDisplay) {
    qtyMinus.addEventListener('click', () => {
      if (productQty > 1) {
        productQty--;
        qtyDisplay.textContent = productQty;
      }
    });

    qtyPlus.addEventListener('click', () => {
      if (productQty < 10) {
        productQty++;
        qtyDisplay.textContent = productQty;
      }
    });
  }


  /* ═══════════════════════════════════════════════════════════
     4. ADD TO CART — Main product button
     ═══════════════════════════════════════════════════════════ */
  if (addToCartMain) {
    addToCartMain.addEventListener('click', () => {
      const productId   = addToCartMain.dataset.productId;
      const productName = addToCartMain.dataset.productName;
      const productPrice = parseInt(addToCartMain.dataset.productPrice, 10);

      // Add to cart via the shared script.js cart functions
      // (script.js exposes addItemToCart on window if present)
      if (typeof window.addItemToCart === 'function') {
        for (let i = 0; i < productQty; i++) {
          window.addItemToCart(productId, productName, productPrice);
        }
      }

      // Visual feedback
      addToCartMain.classList.add('added');
      setTimeout(() => addToCartMain.classList.remove('added'), 2200);

      // Badge bump
      const badge = document.getElementById('cart-badge');
      if (badge) {
        badge.classList.add('bump');
        setTimeout(() => badge.classList.remove('bump'), 400);
      }
    });
  }


  /* ═══════════════════════════════════════════════════════════
     5. TABS — Switch content panels
     ═══════════════════════════════════════════════════════════ */
  const tabBtns  = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.dataset.tab;

      // Update button states
      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Show correct panel
      tabPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `tab-${targetTab}`) {
          panel.classList.add('active');
        }
      });
    });
  });


  /* ═══════════════════════════════════════════════════════════
     6. REVIEW FILTERS — Filter review cards by star rating
     ═══════════════════════════════════════════════════════════ */
  const filterChips = document.querySelectorAll('.filter-chip');
  const reviewCards = document.querySelectorAll('.review-card');

  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;

      // Update active chip
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      // Filter review cards
      reviewCards.forEach(card => {
        const stars = card.dataset.stars;

        if (filter === 'all' || filter === 'verified') {
          card.style.display = '';
        } else if (stars === filter) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });


  /* ═══════════════════════════════════════════════════════════
     7. REVIEW HELPFUL BUTTON — Toggle like
     ═══════════════════════════════════════════════════════════ */
  const helpfulBtns = document.querySelectorAll('.review-helpful-btn');

  helpfulBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('liked');

      // Increment/decrement the count visually
      const text = btn.textContent.trim();
      const match = text.match(/\((\d+)\)/);
      if (match) {
        let count = parseInt(match[1], 10);
        if (btn.classList.contains('liked')) {
          count++;
        } else {
          count = Math.max(0, count - 1);
        }
        btn.innerHTML = btn.innerHTML.replace(/\(\d+\)/, `(${count})`);
      }
    });
  });


  /* ═══════════════════════════════════════════════════════════
     8. REVIEW TAB DEEP LINK — Jump to reviews tab from rating link
     ═══════════════════════════════════════════════════════════ */
  const ratingLink = document.querySelector('.rating-link');
  if (ratingLink) {
    ratingLink.addEventListener('click', (e) => {
      e.preventDefault();

      // Activate the Reviews tab
      const reviewsTabBtn = document.querySelector('[data-tab="reviews"]');
      if (reviewsTabBtn) reviewsTabBtn.click();

      // Scroll to reviews section
      const reviewsSection = document.querySelector('.product-tabs-section');
      if (reviewsSection) {
        const header = document.getElementById('site-header');
        const offset = header ? header.offsetHeight + 20 : 80;
        const top = reviewsSection.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  }


  /* ═══════════════════════════════════════════════════════════
     9. ANIMATE RATING BARS ON SCROLL
     ═══════════════════════════════════════════════════════════ */
  const ratingBars = document.querySelector('.rating-bars');
  if (ratingBars) {
    const fills = ratingBars.querySelectorAll('.bar-fill');
    // Initially hide width
    fills.forEach(fill => {
      fill.dataset.width = fill.style.width;
      fill.style.width = '0';
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          fills.forEach((fill, i) => {
            setTimeout(() => {
              fill.style.width = fill.dataset.width;
            }, i * 100);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });

    observer.observe(ratingBars);
  }

})();
