'use strict';

(function () {
  const storageKey = 'ccsite-cookie-preferences-v1';
  const duration = 180 * 24 * 60 * 60 * 1000;
  const policy = new URL('../../paginas/privacidade/', document.currentScript.src).href;
  let accepted = false;
  let tagsLoaded = false;
  let banner;
  let previousFocus;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  function loadAdvertising() {
    if (tagsLoaded || !accepted) return;
    tagsLoaded = true;
    window.gtag('js', new Date());
    window.gtag('config', 'AW-16897215230', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const ads = document.createElement('script');
    ads.async = true;
    ads.src = 'https://www.googletagmanager.com/gtag/js?id=AW-16897215230';
    document.head.appendChild(ads);

    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const manager = document.createElement('script');
    manager.async = true;
    manager.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K3RBHMK6';
    document.head.appendChild(manager);
  }

  function applyChoice(value) {
    accepted = value;
    window.gtag('consent', 'update', {
      ad_storage: value ? 'granted' : 'denied',
      analytics_storage: 'denied',
      ad_user_data: value ? 'granted' : 'denied',
      ad_personalization: 'denied'
    });
    if (accepted) loadAdvertising();
  }

  let saved = null;
  try {
    const value = JSON.parse(localStorage.getItem(storageKey));
    if (value && typeof value.advertising === 'boolean' &&
        typeof value.savedAt === 'number' && value.savedAt <= Date.now() &&
        Date.now() - value.savedAt < duration) saved = value;
  } catch (_) { /* O site continua funcional sem armazenamento local. */ }
  if (saved) applyChoice(saved.advertising);

  window.sitePrivacy = {
    advertisingAllowed: function () { return accepted; },
    open: function () {
      if (!banner) return;
      previousFocus = document.activeElement;
      banner.hidden = false;
      document.body.classList.add('consent-visible');
      banner.querySelector('button').focus();
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    banner = document.createElement('section');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'cookie-heading');
    banner.setAttribute('aria-describedby', 'cookie-description');
    banner.hidden = Boolean(saved);
    banner.innerHTML = '<h2 id="cookie-heading">Sua privacidade</h2>' +
      '<p id="cookie-description">Podemos usar cookies de publicidade para medir cliques no WhatsApp. Você pode recusar e continuar navegando. <a href="' + policy + '">Política de privacidade</a>.</p>' +
      '<div class="cookie-actions"><button type="button" class="btn btn-secondary" data-consent="reject">Recusar opcionais</button>' +
      '<button type="button" class="btn btn-primary" data-consent="accept">Aceitar publicidade</button></div>';
    document.body.appendChild(banner);
    document.body.classList.toggle('consent-visible', !saved);

    banner.addEventListener('click', function (event) {
      const button = event.target.closest('[data-consent]');
      if (!button) return;
      const value = button.dataset.consent === 'accept';
      const mustReload = tagsLoaded && !value;
      let stored = false;
      try {
        localStorage.setItem(storageKey, JSON.stringify({ advertising: value, savedAt: Date.now() }));
        stored = true;
      } catch (_) { /* A preferência valerá apenas nesta página. */ }
      applyChoice(value);
      banner.hidden = true;
      document.body.classList.remove('consent-visible');
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
      else {
        const main = document.getElementById('main-content');
        if (main) { main.setAttribute('tabindex', '-1'); main.focus({ preventScroll: true }); }
      }
      // Recarregar interrompe scripts já autorizados quando a escolha é revogada.
      if (mustReload && stored) location.reload();
    });
    document.querySelectorAll('[data-cookie-settings]').forEach(function (button) {
      button.addEventListener('click', window.sitePrivacy.open);
    });
  });
})();
