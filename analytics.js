/* Valeya Studio - analytics consent and first-party event hooks.
   GA4 and Microsoft Clarity are loaded only after explicit statistics consent. */
(function () {
  'use strict';

  var CONSENT_KEY = 'valeya_analytics_consent_v2';
  var GA_ID = 'G-QCB1XJG07E';
  var CLARITY_ID = 'zi5buwgbwr';
  var loaded = false;

  function addStyles() {
    if (document.getElementById('valeya-consent-styles')) return;
    var style = document.createElement('style');
    style.id = 'valeya-consent-styles';
    style.textContent =
      '.valeya-consent{position:fixed;z-index:10000;left:20px;right:20px;bottom:20px;max-width:960px;margin:0 auto;padding:22px 24px;background:#fffdf9;color:#26231f;border:1px solid #d8cfc2;box-shadow:0 12px 45px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:space-between;gap:24px;font-family:Manrope,Arial,sans-serif}' +
      '.valeya-consent[hidden]{display:none}' +
      '.valeya-consent-copy{max-width:620px}' +
      '.valeya-consent-copy strong{display:block;font-family:Fraunces,Georgia,serif;font-size:21px;font-weight:400;margin:0 0 7px}' +
      '.valeya-consent-copy p{font-size:12px;line-height:1.65;margin:0;color:#514d47}' +
      '.valeya-consent-copy a,.valeya-cookie-settings{color:inherit;text-decoration:underline;text-underline-offset:3px}' +
      '.valeya-consent-actions{display:flex;gap:9px;flex-wrap:wrap;flex-shrink:0}' +
      '.valeya-cookie-button{font:600 11px Manrope,Arial,sans-serif;letter-spacing:.02em;padding:12px 14px;border:1px solid #26231f;cursor:pointer;background:transparent;color:#26231f}' +
      '.valeya-cookie-accept{background:#26231f;color:#fff}' +
      '.valeya-cookie-settings{font:inherit;font-size:11px;background:none;border:0;padding:8px 0;cursor:pointer}' +
      '.valeya-cookie-settings-wrap{margin-top:8px}' +
      '@media(max-width:680px){.valeya-consent{left:10px;right:10px;bottom:10px;padding:18px;display:block}.valeya-consent-actions{margin-top:14px}.valeya-cookie-button{flex:1}.valeya-consent-copy strong{font-size:19px}}';
    document.head.appendChild(style);
  }

  function trackers() {
    if (loaded) return;
    loaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('config', GA_ID);

    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(ga);

    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    var clarityScript = document.createElement('script');
    clarityScript.async = true;
    clarityScript.src = 'https://www.clarity.ms/tag/' + CLARITY_ID;
    document.head.appendChild(clarityScript);
  }

  function consentChoice() {
    try { return window.localStorage.getItem(CONSENT_KEY); }
    catch (error) { return null; }
  }

  function saveChoice(choice) {
    try { window.localStorage.setItem(CONSENT_KEY, choice); } catch (error) {}
    var banner = document.getElementById('valeyaConsent');
    if (banner) banner.hidden = true;

    if (choice === 'accepted') {
      trackers();
    } else {
      if (typeof window.gtag === 'function') {
        window.gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied'
        });
      }
      if (typeof window.clarity === 'function') {
        window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
      }
    }
  }

  function showBanner() {
    var banner = document.getElementById('valeyaConsent');
    if (banner) {
      banner.hidden = false;
      return;
    }
    addStyles();
    banner = document.createElement('aside');
    banner.id = 'valeyaConsent';
    banner.className = 'valeya-consent';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-labelledby', 'valeyaConsentTitle');
    banner.hidden = false;
    banner.innerHTML =
      '<div class="valeya-consent-copy">' +
        '<strong id="valeyaConsentTitle">La tua privacy, la tua scelta</strong>' +
        '<p>Usiamo strumenti tecnici necessari al funzionamento del sito. Con il tuo consenso, Google Analytics e Microsoft Clarity ci aiutano a capire come viene utilizzato il sito e a migliorarlo. Puoi accettare o rifiutare le statistiche; la navigazione resta disponibile in ogni caso. <a href="/privacy.html">Leggi l’informativa</a>.</p>' +
        '<div class="valeya-cookie-settings-wrap"><button type="button" class="valeya-cookie-settings" id="valeyaCookieSettings">Gestisci preferenze</button></div>' +
      '</div>' +
      '<div class="valeya-consent-actions">' +
        '<button type="button" class="valeya-cookie-button" id="valeyaCookieReject">Rifiuta</button>' +
        '<button type="button" class="valeya-cookie-button valeya-cookie-accept" id="valeyaCookieAccept">Accetta statistiche</button>' +
      '</div>';
    document.body.appendChild(banner);
    document.getElementById('valeyaCookieAccept').addEventListener('click', function () { saveChoice('accepted'); });
    document.getElementById('valeyaCookieReject').addEventListener('click', function () { saveChoice('rejected'); });
    document.getElementById('valeyaCookieSettings').addEventListener('click', function () { saveChoice('rejected'); });
  }

  function track(name, params) {
    if (consentChoice() !== 'accepted') return;
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
    if (typeof window.clarity === 'function') window.clarity('event', name);
  }

  window.valeyaTrack = track;

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link) return;
    var href = link.getAttribute('href') || '';
    if (/wa\.me|api\.whatsapp\.com|whatsapp\.com/i.test(href)) {
      track('whatsapp_click', { link_url: href });
    } else if (/^mailto:/i.test(href)) {
      track('email_click');
    } else if (link.matches('.nav-button, .button, [data-track-contact]') ||
               /#contatti|openContactForm=1/i.test(href)) {
      track('contact_cta_click', { link_url: href });
    }
  }, true);

  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href="#cookie-preferences"], .valeya-cookie-settings-link') : null;
    if (link) {
      event.preventDefault();
      showBanner();
    }
  });

  var saved = consentChoice();
  if (saved === 'accepted') {
    trackers();
  } else if (saved !== 'rejected') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', showBanner, { once: true });
    } else {
      showBanner();
    }
  }

  document.addEventListener('submit', function (event) {
    if (event.target && event.target.matches('form#contactForm')) {
      // The form success handler calls valeyaTrack only after the API confirms receipt.
    }
  }, true);
})();