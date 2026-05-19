// Shared navigation: highlight active page based on current URL
document.addEventListener("DOMContentLoaded", () => {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  const navLinks = document.querySelectorAll(".nav-link");
  
  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (href === currentPage) {
      link.classList.add("active");
    }
  });
  const path = window.location.pathname.split("/").pop() || "";
  if (path === "" || path.includes("home.html") || path.includes("index.html")) {
    if (typeof initHomeHero === 'function') initHomeHero();
  }
});

// Contact form validation (only runs on contact.html)
function initContactForm() {
  const form = document.getElementById("bloomContactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("fullName");
    const email = document.getElementById("emailAddress");
    const message = document.getElementById("messageContent");
    
    let isValid = true;

    // Name validation
    if (!name.value.trim()) {
      document.getElementById("nameError").textContent = "Name is required";
      isValid = false;
    } else {
      document.getElementById("nameError").textContent = "";
    }

    // Email validation
    const emailPattern = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!email.value.trim() || !emailPattern.test(email.value)) {
      document.getElementById("emailError").textContent = "Valid email required";
      isValid = false;
    } else {
      document.getElementById("emailError").textContent = "";
    }

    // Message validation
    if (!message.value.trim()) {
      document.getElementById("msgError").textContent = "Message cannot be empty";
      isValid = false;
    } else {
      document.getElementById("msgError").textContent = "";
    }

    if (isValid) {
      const formData = {
        name: name.value,
        email: email.value,
        message: message.value,
        timestamp: new Date().toLocaleString()
      };
      
      console.log("Form submitted:", formData);
      
      document.getElementById("formFeedback").innerHTML = `
        ✅ Submitted! Data logged to console.<br>
        Name: ${formData.name}<br>
        Email: ${formData.email}
      `;
      document.getElementById("formFeedback").style.display = "block";
      form.reset();
      
      setTimeout(() => {
        document.getElementById("formFeedback").style.display = "none";
      }, 5000);
    }
  });
}

// Run contact form init if on contact page
if (window.location.pathname.includes("contact.html")) {
  initContactForm();
}

/* ---------- Home page interactive features ---------- */
function initHomeHero() {
  const petalContainer = document.querySelector('.petal-container');
  if (petalContainer) createPetals(16, petalContainer);

  const taglineEl = document.getElementById('visionTagline');
  const lines = [
    '✨ Bringing beauty and logic together ✨',
    'Symmetry • Fibonacci • Fractals'
  ];
  if (taglineEl) startTypewriter(taglineEl, lines, 60, 1800);

  revealOnScroll();
  initProductsSection();
  initProductOrdering();

  const cta = document.querySelector('.hero-cta');
  if (cta) {
    cta.addEventListener('click', (e) => {
      e.preventDefault();
      const href = cta.getAttribute('href');
      if (href) window.location.href = href;
    });
  }
}

function createPetals(count, container) {
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'sunflower';
    const left = Math.random() * 100;
    const delay = Math.random() * -20;
    const dur = 10 + Math.random() * 18;
    const scale = 0.6 + Math.random() * 0.9;
    s.style.left = left + '%';
    s.style.top = (-10 - Math.random() * 20) + 'vh';
    s.style.width = (12 * scale) + 'px';
    s.style.height = (14 * scale) + 'px';
    s.style.opacity = 0.85 * (0.6 + Math.random() * 0.5);
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = delay + 's';
    s.style.transform = `rotate(${Math.random()*360}deg)`;
    container.appendChild(s);
  }
}

function startTypewriter(el, lines, speed = 50, pause = 1500) {
  let idx = 0;
  let char = 0;
  let forward = true;

  function step() {
    const line = lines[idx];
    if (forward) {
      char++;
      el.textContent = line.slice(0, char);
      if (char >= line.length) {
        forward = false;
        setTimeout(step, pause);
        return;
      }
    } else {
      char--;
      el.textContent = line.slice(0, char);
      if (char <= 0) {
        forward = true;
        idx = (idx + 1) % lines.length;
      }
    }
    setTimeout(step, forward ? speed : speed/2);
  }
  step();
}

function revealOnScroll() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        entry.target.classList.remove('hidden');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.flower-card, .hero-sub, .section-title, .card-img-cutout').forEach(el => {
    el.classList.add('hidden');
    observer.observe(el);
  });
}

function initProductsSection() {
  const cards = document.querySelectorAll('.product-card');
  if (!cards || !cards.length) return;

  const priceObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const card = entry.target;
      const priceEl = card.querySelector('.price');
      if (priceEl && priceEl.dataset.price) {
        animatePrice(priceEl, parseInt(priceEl.dataset.price, 10));
      }
      card.classList.add('reveal');
      card.classList.remove('hidden');
      obs.unobserve(card);
    });
  }, { threshold: 0.25 });

  cards.forEach(c => priceObserver.observe(c));

  // gentle parallax for collage images (preserve rotation and reduce jitter)
  const collage = document.querySelector('.promo-collage');
  if (collage && window.innerWidth > 900) {
    const imgs = collage.querySelectorAll('.collage-img');
    const baseTransforms = Array.from(imgs).map((img) => {
      if (img.classList.contains('img-top')) return 'rotate(-6deg)';
      if (img.classList.contains('img-mid')) return 'rotate(6deg)';
      if (img.classList.contains('img-bottom')) return 'rotate(-2deg)';
      return 'none';
    });

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const rect = collage.getBoundingClientRect();
        const factor = Math.max(0, Math.min(1, 1 - (rect.top / (window.innerHeight + rect.height))));
        imgs.forEach((img, i) => {
          const offset = (i - 1) * 12 * factor;
          img.style.transform = `translateY(${offset}px) ${baseTransforms[i]}`;
        });
        ticking = false;
      });
    }, { passive: true });
  }
}

function initProductOrdering() {
  const modal = document.getElementById('orderModal');
  const form = document.getElementById('orderForm');
  const productField = document.getElementById('productChoice');
  const cards = document.querySelectorAll('.product-card, .product-buy');

  if (!modal || !form || !productField) return;

  function openModal(productName) {
    productField.value = productName;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.product-card').forEach(card => {
    const productName = card.dataset.product || '';
    card.addEventListener('click', () => openModal(productName));
  });

  document.querySelectorAll('.product-buy').forEach(button => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      const card = button.closest('.product-card');
      const productName = card?.dataset?.product || '';
      openModal(productName);
    });
  });

  document.querySelector('.modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const quality = document.getElementById('qualityChoice').value;
    const number = document.getElementById('recipientNumber').value.trim();
    const message = document.getElementById('giftMessage').value.trim();
    const selected = productField.value.trim();
    const feedback = document.getElementById('orderFeedback');

    let isValid = true;

    document.getElementById('productError').textContent = '';
    document.getElementById('qualityError').textContent = '';
    document.getElementById('phoneError').textContent = '';
    document.getElementById('messageError').textContent = '';

    if (!selected) {
      document.getElementById('productError').textContent = 'Please select a bouquet first.';
      isValid = false;
    }

    if (!quality) {
      document.getElementById('qualityError').textContent = 'Please choose the mood for your bouquet.';
      isValid = false;
    }

    if (!number) {
      document.getElementById('phoneError').textContent = 'Recipient phone number is required.';
      isValid = false;
    }

    if (!message) {
      document.getElementById('messageError').textContent = 'Add a short note to personalize your order.';
      isValid = false;
    }

    if (!isValid) {
      feedback.style.display = 'none';
      return;
    }

    const orderData = {
      product: selected,
      quality,
      phone: number,
      message,
      requestedAt: new Date().toLocaleString()
    };

    console.log('Order request submitted:', orderData);

    feedback.innerHTML = `✅ Your order request is ready. We will reach out soon!<br><strong>${selected}</strong> — ${quality}`;
    feedback.style.display = 'block';

    form.reset();
    productField.value = selected;

    setTimeout(() => {
      feedback.style.display = 'none';
      closeModal();
    }, 5000);
  });
}

function animatePrice(el, target) {
  const start = 0;
  const duration = 900;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const val = Math.floor(start + (target - start) * easeOutCubic(t));
    el.textContent = `€${val}`;
    if (t < 1) requestAnimationFrame(step);
    else el.textContent = `€${target}`;
  }
  requestAnimationFrame(step);
}

function easeOutCubic(t){ return 1 - Math.pow(1 - t, 3); }