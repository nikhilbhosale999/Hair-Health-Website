/* ═══════════════════════════════════════════════════════════════
   RootRevive — JavaScript
   Handles: Sticky nav, cart drawer, add-to-cart, smooth scroll,
            mobile menu, scroll animations, and newsletter form.
   ═══════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── DOM References ───────────────────────────────────────── */
  const header         = document.getElementById('site-header');
  const announcementBar = document.getElementById('announcement-bar');
  const announcementClose = document.getElementById('announcement-close');
  const mobileMenuBtn  = document.getElementById('mobile-menu-btn');
  const mobileNav      = document.getElementById('mobile-nav');
  const cartToggle     = document.getElementById('cart-toggle');
  const cartDrawer     = document.getElementById('cart-drawer');
  const cartOverlay    = document.getElementById('cart-overlay');
  const cartClose      = document.getElementById('cart-close');
  const cartBadge      = document.getElementById('cart-badge');
  const cartDrawerBody = document.getElementById('cart-drawer-body');
  const cartDrawerFooter = document.getElementById('cart-drawer-footer');
  const cartEmpty      = document.getElementById('cart-empty');
  const cartTotalPrice = document.getElementById('cart-total-price');
  const newsletterForm = document.getElementById('newsletter-form');
  const addToCartBtns  = document.querySelectorAll('.btn-add-cart');


  /* ── Cart State ───────────────────────────────────────────── */
  let cart = [];

  /**
   * Product data map — sourced from DOM data attributes.
   * We also store image URLs for the cart drawer.
   */
  const productImages = {
    '1': 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=100&h=100&fit=crop',
    '2': 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=100&h=100&fit=crop',
    '3': 'https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=100&h=100&fit=crop',
    '4': 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=100&h=100&fit=crop',
  };


  /* ═══════════════════════════════════════════════════════════
     1. STICKY NAVIGATION — Background + shadow on scroll
     ═══════════════════════════════════════════════════════════ */
  function handleScroll() {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // initial check


  /* ═══════════════════════════════════════════════════════════
     2. ANNOUNCEMENT BAR — Close on click
     ═══════════════════════════════════════════════════════════ */
  if (announcementClose) {
    announcementClose.addEventListener('click', () => {
      announcementBar.classList.add('hidden');
    });
  }


  /* ═══════════════════════════════════════════════════════════
     3. MOBILE MENU TOGGLE
     ═══════════════════════════════════════════════════════════ */
  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenuBtn.classList.toggle('active');
      mobileNav.classList.toggle('open');
    });

    // Close mobile menu when a link is clicked
    mobileNav.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenuBtn.classList.remove('active');
        mobileNav.classList.remove('open');
      });
    });
  }


  /* ═══════════════════════════════════════════════════════════
     4. CART DRAWER — Open / Close
     ═══════════════════════════════════════════════════════════ */
  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  cartToggle.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  // Close cart on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cartDrawer.classList.contains('open')) {
      closeCart();
    }
  });


  /* ═══════════════════════════════════════════════════════════
     5. ADD TO CART — Button interaction & cart state management
     ═══════════════════════════════════════════════════════════ */
  addToCartBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const productCard = btn.closest('.product-card');
      const productId   = productCard.dataset.productId;
      const productName = productCard.dataset.productName;
      const productPrice = parseInt(productCard.dataset.productPrice, 10);

      // Add to cart state
      addItemToCart(productId, productName, productPrice);

      // Visual feedback — button success state
      btn.classList.add('added');
      setTimeout(() => {
        btn.classList.remove('added');
      }, 1800);

      // Badge bump animation
      cartBadge.classList.add('bump');
      setTimeout(() => cartBadge.classList.remove('bump'), 400);
    });
  });

  /**
   * Add an item to the cart (or increment quantity if already present).
   */
  function addItemToCart(id, name, price) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price, qty: 1 });
    }
    updateCartUI();
  }

  // Expose to window for cross-script access (product.js)
  window.addItemToCart = addItemToCart;

  /**
   * Remove an item from the cart entirely.
   */
  function removeItemFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
  }

  /**
   * Update item quantity; remove if qty <= 0.
   */
  function updateItemQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      removeItemFromCart(id);
    } else {
      updateCartUI();
    }
  }

  /**
   * Re-render the entire cart UI: badge, items, total, footer visibility.
   */
  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Update badge
    cartBadge.textContent = totalItems;

    // Show/hide empty state & footer
    if (cart.length === 0) {
      cartEmpty.style.display = 'flex';
      cartDrawerFooter.style.display = 'none';
    } else {
      cartEmpty.style.display = 'none';
      cartDrawerFooter.style.display = 'block';
    }

    // Update total price
    cartTotalPrice.textContent = `₹${totalPrice.toLocaleString('en-IN')}`;

    // Remove old cart items (but keep the empty state element)
    cartDrawerBody.querySelectorAll('.cart-item').forEach(el => el.remove());

    // Render cart items
    cart.forEach(item => {
      const cartItemEl = document.createElement('div');
      cartItemEl.classList.add('cart-item');
      cartItemEl.innerHTML = `
        <div class="cart-item-image">
          <img src="${productImages[item.id] || ''}" alt="${item.name}" />
        </div>
        <div class="cart-item-details">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</div>
          <div class="cart-item-qty">
            <button class="qty-btn qty-minus" data-id="${item.id}" aria-label="Decrease quantity">−</button>
            <span class="qty-value">${item.qty}</span>
            <button class="qty-btn qty-plus" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove ${item.name} from cart">Remove</button>
      `;
      cartDrawerBody.insertBefore(cartItemEl, cartEmpty);
    });

    // Attach event listeners to new quantity & remove buttons
    cartDrawerBody.querySelectorAll('.qty-minus').forEach(btn => {
      btn.addEventListener('click', () => updateItemQty(btn.dataset.id, -1));
    });
    cartDrawerBody.querySelectorAll('.qty-plus').forEach(btn => {
      btn.addEventListener('click', () => updateItemQty(btn.dataset.id, 1));
    });
    cartDrawerBody.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => removeItemFromCart(btn.dataset.id));
    });
  }


  /* ═══════════════════════════════════════════════════════════
     6. SMOOTH SCROLLING — For all anchor links
     ═══════════════════════════════════════════════════════════ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return; // skip bare '#' links

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = header.offsetHeight + 20;
        const elementPosition = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - headerOffset,
          behavior: 'smooth',
        });
      }
    });
  });


  /* ═══════════════════════════════════════════════════════════
     7. SCROLL-TRIGGERED FADE-IN ANIMATIONS
     ═══════════════════════════════════════════════════════════ */
  function initScrollAnimations() {
    // Select elements to animate — section headers, cards, trust items, etc.
    const animatableElements = document.querySelectorAll(
      '.section-header, .step-card, .product-card, .testimonial-card, ' +
      '.trust-item, .ingredient-card, .cta-card, .hero-content, .hero-image'
    );

    animatableElements.forEach(el => {
      el.classList.add('fade-in');
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // animate only once
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    animatableElements.forEach(el => observer.observe(el));
  }

  initScrollAnimations();


  /* ═══════════════════════════════════════════════════════════
     8. NEWSLETTER FORM — Simple validation & feedback
     ═══════════════════════════════════════════════════════════ */
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const email = input.value.trim();

      if (email && isValidEmail(email)) {
        // Success state
        const submitBtn = newsletterForm.querySelector('button');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = '✓ Subscribed!';
        submitBtn.style.background = '#22c55e';
        input.value = '';

        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.background = '';
        }, 2500);
      }
    });
  }

  /**
   * Basic email validation regex.
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }


  /* ═══════════════════════════════════════════════════════════
     9. STAGGER ANIMATION DELAY — For grids
     ═══════════════════════════════════════════════════════════ */
  function addStaggerDelays() {
    const grids = [
      '.products-grid .product-card',
      '.ingredients-grid .ingredient-card',
      '.trust-items .trust-item',
    ];

    grids.forEach(selector => {
      document.querySelectorAll(selector).forEach((el, i) => {
        el.style.transitionDelay = `${i * 0.08}s`;
      });
    });
  }

  addStaggerDelays();

})();
