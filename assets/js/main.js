const header = document.querySelector('[data-header]');
const nav = document.querySelector('[data-nav]');
const navToggle = document.querySelector('[data-nav-toggle]');
const yearEl = document.getElementById('year');

if (yearEl) yearEl.textContent = new Date().getFullYear();

if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });
  nav.addEventListener('click', (e) => {
    if (e.target instanceof HTMLAnchorElement) {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

const onScroll = () => {
  const scrolled = window.scrollY > 6;
  header.style.boxShadow = scrolled ? '0 1px 0 rgba(255,255,255,0.06)' : 'none';
};
window.addEventListener('scroll', onScroll, { passive: true });

const links = document.querySelectorAll('a[href^="#"]');
links.forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (!targetId || targetId.length < 2) return;
    const el = document.querySelector(targetId);
    if (!el) return;
    e.preventDefault();
    const y = el.getBoundingClientRect().top + window.pageYOffset - 60;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.section, .card, .project, .step, .price-card, .stat').forEach((el) => {
  el.classList.add('reveal');
  observer.observe(el);
});

const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const status = form.querySelector('.form-status');
    if (status) status.textContent = 'Envoi en cours…';

    const endpoint = form.getAttribute('data-endpoint');
    const formData = new FormData(form);

    try {
      if (!endpoint || endpoint.includes('yourFormId')) {
        const mailto = new URL('mailto:contact@novadigitale.fr');
        const subject = 'Demande de devis via le site';
        const body = Array.from(formData.entries()).map(([k, v]) => `${k}: ${v}`).join('%0A');
        mailto.searchParams.set('subject', subject);
        mailto.searchParams.set('body', body);
        window.location.href = mailto.toString();
        if (status) status.textContent = "Votre client mail s'ouvre…";
        form.reset();
        return;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });

      if (response.ok) {
        if (status) status.textContent = 'Merci, votre message a bien été envoyé.';
        form.reset();
      } else {
        const data = await response.json().catch(() => null);
        if (status) status.textContent = data?.errors?.[0]?.message || 'Une erreur est survenue. Réessayez plus tard.';
      }
    } catch (err) {
      if (status) status.textContent = 'Impossible de contacter le serveur.';
    }
  });
}