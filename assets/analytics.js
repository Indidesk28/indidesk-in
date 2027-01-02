/* Optional, first-party consent UI for IndiDesk's Google Analytics 4 stream. */
(function () {
  'use strict';
  if (window.location.origin !== 'https://indidesk.in' || document.getElementById('id-analytics-consent')) return;

  var measurementId = 'G-WB2K24CENJ';
  var storageKey = 'indidesk_analytics_consent_v1';
  var disableKey = 'ga-disable-' + measurementId;
  var saved = null;
  var started = false;
  var tag = null;
  var denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  var granted = { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  try { saved = localStorage.getItem(storageKey); } catch (e) {}
  if (saved !== 'granted' && saved !== 'denied') saved = null;

  function safePageUrl(url, referrer) {
    try {
      var parsed = new URL(url);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
      // Keep same-site static paths; strip query strings, fragments and external paths.
      return parsed.origin + (referrer && parsed.origin !== window.location.origin ? '/' : parsed.pathname);
    } catch (e) { return ''; }
  }

  function startAnalytics() {
    window[disableKey] = false;
    if (started) {
      window.gtag('consent', 'update', granted);
      return;
    }
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', denied);
    window.gtag('consent', 'update', granted);
    window.gtag('set', 'ads_data_redaction', true);
    window.gtag('set', 'url_passthrough', false);
    window.gtag('js', new Date());
    var page = safePageUrl(window.location.href, false);
    var ref = safePageUrl(document.referrer, true);
    // A search title could contain user-entered text. Use a fixed title for query/fragment URLs.
    var title = window.location.search || window.location.hash ? 'IndiDesk.in — ' + window.location.pathname : document.title;
    window.gtag('config', measurementId, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: page,
      page_referrer: ref,
      page_title: title
    });
    tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(tag);
  }

  function stopAnalytics() {
    // Google's opt-out flag prevents any further hits for this measurement ID.
    window[disableKey] = true;
    if (started && typeof window.gtag === 'function') window.gtag('consent', 'update', denied);
    // Remove only GA cookies, leaving language/push/browser preferences untouched.
    try {
      document.cookie.split(';').forEach(function (entry) {
        var name = entry.trim().split('=')[0];
        if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) return;
        document.cookie = name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=indidesk.in; Secure; SameSite=Lax';
      });
    } catch (e) {}
  }

  var copy = {
    en: {
      title: 'Optional analytics',
      message: 'Allow Google Analytics to measure visits and improve IndiDesk? We do not send calculator inputs. Your choice will not affect site features.',
      accept: 'Allow analytics', decline: 'Decline analytics', privacy: 'Privacy policy',
      settings: 'Analytics preferences', status: 'Current choice: ', yes: 'Allowed', no: 'Declined', unset: 'Not set'
    },
    hi: {
      title: 'वैकल्पिक एनालिटिक्स',
      message: 'क्या Google Analytics को विज़िट मापने और IndiDesk को बेहतर बनाने की अनुमति दें? कैलकुलेटर में दर्ज जानकारी नहीं भेजी जाती। आपकी पसंद से वेबसाइट की सुविधाओं पर असर नहीं पड़ेगा।',
      accept: 'एनालिटिक्स की अनुमति दें', decline: 'एनालिटिक्स अस्वीकार करें', privacy: 'गोपनीयता नीति',
      settings: 'एनालिटिक्स की प्राथमिकताएँ', status: 'वर्तमान विकल्प: ', yes: 'अनुमति दी गई', no: 'अस्वीकृत', unset: 'निर्धारित नहीं'
    }
  };

  var panel = document.createElement('section');
  panel.id = 'id-analytics-consent';
  panel.setAttribute('aria-labelledby', 'id-analytics-title');
  panel.innerHTML = '<div class="id-analytics-inner"><div class="id-analytics-copy">' +
    '<h2 id="id-analytics-title"></h2><p id="id-analytics-message"></p>' +
    '<p><span id="id-analytics-status" aria-live="polite"></span> · <a href="/privacy-policy/" id="id-analytics-privacy"></a></p></div>' +
    '<div class="id-analytics-actions"><button type="button" id="id-analytics-accept"></button>' +
    '<button type="button" id="id-analytics-decline"></button></div></div>';
  // No automatic prompt: visitors may open these optional controls from the footer.
  panel.hidden = true;
  var footerMount = document.getElementById('site-footer-mount') || document.querySelector('footer');
  if (footerMount && footerMount.parentNode) footerMount.parentNode.insertBefore(panel, footerMount);
  else document.body.appendChild(panel);
  var settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'id-analytics-settings';
  var footer = document.querySelector('.footer-bottom') || document.querySelector('footer') || document.body;
  footer.appendChild(settings);
  var accept = panel.querySelector('#id-analytics-accept');
  var decline = panel.querySelector('#id-analytics-decline');
  function syncCopy() {
    var lang = document.documentElement.getAttribute('data-indidesk-lang') || document.documentElement.lang;
    var strings = copy[lang === 'hi' ? 'hi' : 'en'];
    panel.setAttribute('data-indidesk-analytics-choice', saved || 'unset');
    panel.querySelector('#id-analytics-title').textContent = strings.title;
    panel.querySelector('#id-analytics-message').textContent = strings.message;
    panel.querySelector('#id-analytics-privacy').textContent = strings.privacy;
    panel.querySelector('#id-analytics-status').textContent = strings.status + (saved === 'granted' ? strings.yes : saved === 'denied' ? strings.no : strings.unset);
    accept.textContent = strings.accept;
    decline.textContent = strings.decline;
    settings.textContent = strings.settings;
  }

  function applyChoice(choice, persist) {
    saved = choice;
    if (persist) {
      try { localStorage.setItem(storageKey, choice); } catch (e) {}
    }
    if (choice === 'granted') startAnalytics();
    else stopAnalytics();
    syncCopy();
    panel.hidden = true;
  }

  accept.addEventListener('click', function () { applyChoice('granted', true); });
  decline.addEventListener('click', function () { applyChoice('denied', true); });
  settings.addEventListener('click', function () {
    panel.hidden = false;
    panel.scrollIntoView({ block: 'center' });
    accept.focus({ preventScroll: true });
  });
  window.addEventListener('indidesk:langchange', syncCopy);
  window.addEventListener('storage', function (event) {
    if (event.key !== storageKey && event.key !== null) return;
    if (event.newValue === 'granted' || event.newValue === 'denied') applyChoice(event.newValue, false);
    else {
      saved = null;
      stopAnalytics();
      syncCopy();
      panel.hidden = true;
    }
  });
  syncCopy();
  if (saved === 'granted' || saved === 'denied') applyChoice(saved, false);
  else stopAnalytics();
})();
