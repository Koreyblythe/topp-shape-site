document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const closeMenu = (focus = false) => {
    if (!menu || !nav) return;
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    if (focus) menu.focus();
  };
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = menu.getAttribute('aria-expanded') !== 'true';
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => closeMenu()));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') closeMenu(true);
    });
    document.addEventListener('click', e => {
      if (!menu.contains(e.target) && !nav.contains(e.target)) closeMenu();
    });
    window.matchMedia('(min-width: 1001px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
  }
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const elements = document.querySelectorAll('.reveal');
  const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !motionReduced) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0.04 });
    elements.forEach(el => observer.observe(el));
  } else elements.forEach(el => el.classList.add('is-visible'));
  // Exactly one phase is expanded at a time; native details remains usable without JavaScript.
  document.querySelectorAll('[data-method]').forEach(group => {
    const phases = [...group.querySelectorAll('details')];
    phases.forEach(phase => phase.addEventListener('toggle', () => {
      if (phase.open) phases.forEach(other => { if (other !== phase) other.open = false; });
    }));
  });
  document.querySelectorAll('[data-lead-form]').forEach(form => {
    const contact = form.elements.contact;
    const status = form.querySelector('[role=status]');
    contact.addEventListener('input', () => contact.setCustomValidity(''));
    form.querySelectorAll('[name=preferred]').forEach(el => el.addEventListener('change', () => {
      contact.setCustomValidity('');
      const email = el.value === 'Email';
      contact.inputMode = email ? 'email' : 'tel';
      contact.autocomplete = email ? 'email' : 'tel';
    }));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const data = new FormData(form);
      const value = String(data.get('contact') || '').trim();
      const pref = String(data.get('preferred'));
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isPhone = /^[+\d().\s-]+$/.test(value) && value.replace(/\D/g, '').length >= 7 && value.replace(/\D/g, '').length <= 15;
      const valid = pref === 'Email' ? isEmail : isPhone;
      if (!valid) {
        contact.setCustomValidity(pref === 'Email' ? 'Please enter a valid email address for email follow-up.' : 'Please enter a valid phone number for text or call follow-up.');
        contact.reportValidity();
        return;
      }
      const body = ['Hello Topp Shape,', '', 'I would like to request a movement assessment.', '', 'Name: ' + data.get('name'), 'Contact: ' + value, 'Primary goal: ' + data.get('goal'), 'Preferred contact: ' + pref].join('\n');
      const subject = 'Movement assessment inquiry';
      const href = 'mailto:toppshape1332@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email draft is ready to open. Please send it from your email app. If it does not open, call or text us at (618) 967-4755.';
      window.location.href = href;
    });
  });
});
