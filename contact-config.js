'use strict';
// A public, submit-only web form URL, not an API key or a Google Sheets access credential.
// Forks must set their own host and public form URL. Keep private credentials server-side.
(() => {
  const config = Object.freeze({
    hostname: 'im-xiangda-li.github.io',
    publicFormUrl: 'https://script.google.com/macros/s/AKfycby2fLqZE-drErUyzZw3XRLXBeLSRW5rqRxfLb-cwUv5S4F8TkrgBo6MEHYk1ieL4BAA/exec'
  });
  if (location.protocol !== 'https:' || location.hostname !== config.hostname || !config.publicFormUrl) return;
  const embed = document.querySelector('.contact-embed');
  const link = embed?.querySelector('[data-contact-link]');
  const frame = embed?.querySelector('[data-contact-frame]');
  if (!link || !frame) return;
  const url = new URL(config.publicFormUrl);
  if (url.protocol !== 'https:') return;
  link.href = url.href;
  frame.src = url.href;
  embed.hidden = false;
})();
