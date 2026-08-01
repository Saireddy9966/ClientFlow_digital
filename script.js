// ===================================================================
// ClientFlow Digital — site behavior
// ===================================================================
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Shared footer ---------- */
  const footer = document.querySelector('#footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" class="brand"><img src="logo.jpeg" alt="ClientFlow Digital"></a>
            <p>Websites, marketing and social media that help good businesses get found, chosen and remembered.</p>
          </div>
          <div class="footer-col"><h5>Explore</h5><a href="index.html">Home</a><a href="about.html">About us</a><a href="services.html">Services</a></div>
          <div class="footer-col"><h5>Services</h5><a href="services.html#websites">Website design</a><a href="services.html#marketing">Digital marketing</a><a href="services.html#social">Social media</a></div>
          <div class="footer-col"><h5>Start a conversation</h5><a href="contact.html">Contact us</a><a href="mailto:hello@clientflowdigital.com">hello@clientflowdigital.com</a><address>Secunderabad, Telangana</address></div>
        </div>
        <div class="footer-bottom"><span>© ${new Date().getFullYear()} ClientFlow Digital. All rights reserved.</span><span>More leads. More customers. More growth.</span></div>
      </div>`;
  }

  /* ---------- Mobile nav toggle ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Header: shrink + shadow on scroll ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Top scroll-progress bar ---------- */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  const updateProgress = () => {
    const h = document.documentElement;
    const scrolled = h.scrollTop;
    const max = h.scrollHeight - h.clientHeight;
    progress.style.width = max > 0 ? `${(scrolled / max) * 100}%` : '0%';
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- Hero / page-hero cursor spotlight ---------- */
  if (!REDUCED_MOTION) {
    document.querySelectorAll('.hero, .page-hero').forEach(section => {
      section.addEventListener('mousemove', (e) => {
        const rect = section.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        section.style.setProperty('--mx', `${x}%`);
        section.style.setProperty('--my', `${y}%`);
      });
    });
  }

  /* ---------- Card tilt on hover ---------- */
  if (!REDUCED_MOTION && matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card, .service-media').forEach(card => {
      card.style.transformStyle = 'preserve-3d';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${py * -6}deg) rotateY(${px * 8}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* ---------- Contact form: submit via Formspree, email lands in inbox ---------- */
  const form = document.querySelector('#contact-form');
  if (form) {
    const successBox = document.querySelector('#form-success');
    const errorBox = document.querySelector('#form-error');
    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (errorBox) errorBox.classList.remove('show');
      if (successBox) successBox.classList.remove('show');

      const endpoint = form.getAttribute('action');
      const isConfigured = endpoint && !endpoint.includes('YOUR_FORM_ID');

      if (!isConfigured) {
        // Endpoint not set up yet — tell the site owner instead of silently failing.
        if (errorBox) {
          errorBox.textContent = 'Form isn\'t connected yet — replace YOUR_FORM_ID in contact.html with your Formspree endpoint.';
          errorBox.classList.add('show');
        }
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) { submitBtn.textContent = 'Sending…'; submitBtn.disabled = true; }

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        });

        if (res.ok) {
          if (successBox) {
            successBox.classList.add('show');
            successBox.setAttribute('role', 'status');
          }
          form.reset();
        } else {
          throw new Error('Submission failed');
        }
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = 'Something went wrong sending your message. Please try again or email us directly.';
          errorBox.classList.add('show');
        }
      } finally {
        if (submitBtn) { submitBtn.textContent = originalLabel; submitBtn.disabled = false; }
      }
    });
  }
});
