// Only the home page participates. Reuse the exact form, validation and consent.
export const quoteTrialCss = `
.exit-popup.home-quote {
  display: grid; position: relative; inset: auto; z-index: auto;
  opacity: 1; visibility: visible; pointer-events: auto; transition: none;
  backdrop-filter: none; background: #edf4f8; padding: clamp(24px,4.5vw,72px) clamp(13px,4vw,50px);
  grid-template-columns: minmax(0,1fr); scroll-margin-top: 92px;
}
.exit-popup.home-quote .exit-popup-dialog {
  transform: none; max-height: none; overflow: hidden; overscroll-behavior: auto;
  box-shadow: 0 14px 38px #122f4614;
}
@media (max-width: 720px) {
  .exit-popup.home-quote .exit-popup-intro {padding-right: 20px;}
}
`;

export const quoteTrialJs = `
(() => {
  if (document.documentElement?.dataset?.quoteTrial !== 'inline' || location.pathname !== '/') return;
  const hero = document.querySelector('.home-hero');
  const block = document.querySelector('[data-exit-popup]');
  const dialog = block?.querySelector('.exit-popup-dialog');
  const form = dialog?.querySelector('[data-contact-form]');
  if (!hero || !form || block.classList.contains('open')) return;
  block.removeAttribute('data-exit-popup');
  block.removeAttribute('aria-hidden');
  block.classList.add('home-quote');
  block.id = 'cotacao-home';
  dialog.setAttribute('role', 'region');
  dialog.removeAttribute('aria-modal');
  dialog.querySelector('[data-exit-close]')?.remove();
  form.elements.origem.defaultValue = 'home_integrado';
  form.elements.origem.value = 'home_integrado';
  form.action = form.action.replace('formId=popup_hirayama', 'formId=contato_hirayama');
  hero.insertAdjacentElement('afterend', block);
  document.querySelectorAll('a[href="/cote-agora/"],a[href="/cote-agora"]').forEach(link => {
    link.setAttribute('aria-controls',block.id);
    link.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      nav?.classList.remove('open');
      toggle?.setAttribute('aria-expanded','false');
      const first = form.querySelector('input[name="nome"]');
      first?.focus({preventScroll:true});
      block.scrollIntoView({block:'start'});
    });
  });
})();
`;
