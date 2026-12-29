/* ==========================================================================
   IRIsoft Cookie Consent Manager (Zero-Dependency, Native <dialog>, CSP-Safe)
   Compliant with GDPR/RGPD (EU), ePrivacy, LSSI-CE, LFPDPPP (MX), CCPA/CPRA,
   Global Privacy Control (GPC) and Google Consent Mode v2 signals.
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'irisoft_cookie_consent_v1';
  const COOKIE_NAME = 'irisoft_consent';
  const POLICY_VERSION = '2026-01';
  const MAX_AGE_DAYS = 365;

  const gpcEnabled = Boolean(navigator.globalPrivacyControl || navigator.doNotTrack === '1');

  function getBasePath() {
    const path = window.location.pathname || '/';
    if (path.includes('/easy-pos-lan/legal/')) return '../../';
    if (path.includes('/legal/') || path.includes('/easy-pos-lan/') || path.includes('/pos-estudio/')) return '../';
    return './';
  }

  function readConsent() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== POLICY_VERSION) return null;
      if (parsed.expiresAt && Date.now() > parsed.expiresAt) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  function writeConsent(categories) {
    const now = Date.now();
    const record = {
      version: POLICY_VERSION,
      timestamp: new Date(now).toISOString(),
      expiresAt: now + MAX_AGE_DAYS * 86400 * 1000,
      gpcRespected: gpcEnabled,
      categories: {
        necessary: true,
        preferences: Boolean(categories.preferences),
        analytics: Boolean(categories.analytics),
        marketing: Boolean(categories.marketing),
      },
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Continue gracefully if storage is restricted.
    }

    try {
      const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
      const compact = [
        'n=1',
        'p=' + (record.categories.preferences ? '1' : '0'),
        'a=' + (record.categories.analytics ? '1' : '0'),
        'm=' + (record.categories.marketing ? '1' : '0'),
        'v=' + POLICY_VERSION,
      ].join('&');
      document.cookie =
        COOKIE_NAME +
        '=' +
        encodeURIComponent(compact) +
        '; Max-Age=' +
        MAX_AGE_DAYS * 86400 +
        '; Path=/; SameSite=Lax' +
        secureFlag;
    } catch {
      // Ignore cookie write errors on restricted origins (e.g., file://).
    }

    applyConsentSignals(record);
    return record;
  }

  function applyConsentSignals(record) {
    const cats = record
      ? record.categories
      : { necessary: true, preferences: false, analytics: false, marketing: false };

    window.IRIsoftConsent = {
      version: POLICY_VERSION,
      decided: Boolean(record),
      gpc: gpcEnabled,
      categories: cats,
      hasConsent: function (category) {
        if (category === 'necessary') return true;
        return Boolean(cats[category]);
      },
      openPreferences: openDialog,
    };

    // Google Consent Mode v2 bridge (remains denied until explicit opt-in)
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        ad_storage: cats.marketing ? 'granted' : 'denied',
        ad_user_data: cats.marketing ? 'granted' : 'denied',
        ad_personalization: cats.marketing ? 'granted' : 'denied',
        analytics_storage: cats.analytics ? 'granted' : 'denied',
        functionality_storage: cats.preferences ? 'granted' : 'denied',
        personalization_storage: cats.preferences ? 'granted' : 'denied',
        security_storage: 'granted',
      });
    }

    document.dispatchEvent(
      new CustomEvent('irisoft:consent-updated', { detail: window.IRIsoftConsent })
    );
  }

  // Initialize privacy-by-default signal immediately
  const existing = readConsent();
  applyConsentSignals(existing);

  let dialogEl = null;
  let prefsBox = null;
  let toggles = {};
  let configBtn = null;
  let saveBtn = null;

  function createCategoryRow(id, title, description, checked, locked) {
    const row = document.createElement('div');
    row.className = 'cc-category';

    const info = document.createElement('div');
    info.className = 'cc-category-info';
    const strong = document.createElement('strong');
    strong.textContent = title;
    const span = document.createElement('span');
    span.textContent = description;
    info.append(strong, span);

    const label = document.createElement('label');
    label.className = 'cc-switch';
    label.setAttribute('for', 'cc-toggle-' + id);

    const statusText = document.createElement('span');
    statusText.textContent = locked ? 'Siempre activas' : checked ? 'Activas' : 'Inactivas';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.id = 'cc-toggle-' + id;
    input.checked = Boolean(checked);
    input.disabled = Boolean(locked);
    input.setAttribute('role', 'switch');
    input.setAttribute('aria-label', title);

    if (!locked) {
      input.addEventListener('change', () => {
        statusText.textContent = input.checked ? 'Activas' : 'Inactivas';
      });
    }

    label.append(statusText, input);
    row.append(info, label);
    return { row, input, statusText };
  }

  function buildDialog() {
    if (dialogEl) return dialogEl;
    const base = getBasePath();

    const dialog = document.createElement('dialog');
    dialog.id = 'cookie-consent-dialog';
    dialog.className = 'irisoft-cookie-dialog';
    dialog.setAttribute('data-cookie-dialog', 'true');
    dialog.setAttribute('aria-labelledby', 'cc-dialog-title');
    dialog.setAttribute('aria-describedby', 'cc-dialog-desc');

    const header = document.createElement('div');
    header.className = 'cc-header';

    const title = document.createElement('h2');
    title.id = 'cc-dialog-title';
    title.className = 'cc-title';
    title.textContent = 'Tu privacidad y uso de cookies en IRIsoft';
    header.appendChild(title);

    dialog.appendChild(header);

    if (gpcEnabled) {
      const gpcBadge = document.createElement('div');
      gpcBadge.className = 'cc-badge-gpc';
      gpcBadge.textContent = 'Señal Global Privacy Control (GPC / DNT) detectada y respetada';
      dialog.appendChild(gpcBadge);
    }

    const desc = document.createElement('p');
    desc.id = 'cc-dialog-desc';
    desc.className = 'cc-desc';
    desc.append(
      document.createTextNode(
        'Utilizamos almacenamiento local y cookies técnicas estrictamente necesarias para el funcionamiento del sitio (como recordar el tema visual y proteger el formulario contra spam). Solo activaremos categorías opcionales si nos das tu consentimiento expreso. Consulta nuestra '
      )
    );

    const cookieLink = document.createElement('a');
    cookieLink.href = base + 'legal/cookies.html';
    cookieLink.textContent = 'Política de Cookies';

    const privacyLink = document.createElement('a');
    privacyLink.href = base + 'legal/privacidad.html';
    privacyLink.textContent = 'Aviso de Privacidad';

    desc.append(
      cookieLink,
      document.createTextNode(' y nuestro '),
      privacyLink,
      document.createTextNode('.')
    );
    dialog.appendChild(desc);

    prefsBox = document.createElement('div');
    prefsBox.className = 'cc-prefs';
    prefsBox.hidden = true;

    const current = readConsent()?.categories || {
      necessary: true,
      preferences: false,
      analytics: false,
      marketing: false,
    };

    const rNec = createCategoryRow(
      'necessary',
      'Estrictamente necesarias',
      'Esenciales para seguridad, accesibilidad, guardado de tu elección de cookies y control anti-spam.',
      true,
      true
    );
    const rPref = createCategoryRow(
      'preferences',
      'Preferencias y funcionalidad',
      'Recuerdan tu tema visual (claro/oscuro) y preferencias de reproducción de interfaz.',
      current.preferences,
      false
    );
    const rAna = createCategoryRow(
      'analytics',
      'Analítica y rendimiento',
      'Nos permiten medir visitas y rendimiento de forma agregada y anónima. Desactivadas por defecto.',
      gpcEnabled ? false : current.analytics,
      false
    );
    const rMkt = createCategoryRow(
      'marketing',
      'Marketing y terceros',
      'Servicios integrados de terceros y medición de campañas. Desactivadas por defecto.',
      gpcEnabled ? false : current.marketing,
      false
    );

    toggles = { preferences: rPref, analytics: rAna, marketing: rMkt };
    prefsBox.append(rNec.row, rPref.row, rAna.row, rMkt.row);
    dialog.appendChild(prefsBox);

    const actions = document.createElement('div');
    actions.className = 'cc-actions';

    const rejectBtn = document.createElement('button');
    rejectBtn.type = 'button';
    rejectBtn.className = 'cc-btn cc-btn-equal';
    rejectBtn.textContent = 'Rechazar no esenciales';
    rejectBtn.addEventListener('click', () => {
      writeConsent({ preferences: false, analytics: false, marketing: false });
      closeDialog();
    });

    configBtn = document.createElement('button');
    configBtn.type = 'button';
    configBtn.className = 'cc-btn';
    configBtn.textContent = 'Configurar preferencias';
    configBtn.setAttribute('aria-expanded', 'false');
    configBtn.addEventListener('click', () => {
      openDialog(true);
    });

    saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'cc-btn';
    saveBtn.textContent = 'Guardar selección';
    saveBtn.hidden = true;
    saveBtn.addEventListener('click', () => {
      writeConsent({
        preferences: toggles.preferences.input.checked,
        analytics: toggles.analytics.input.checked,
        marketing: toggles.marketing.input.checked,
      });
      closeDialog();
    });

    const acceptBtn = document.createElement('button');
    acceptBtn.type = 'button';
    acceptBtn.className = 'cc-btn cc-btn-primary';
    acceptBtn.textContent = 'Aceptar todas';
    acceptBtn.addEventListener('click', () => {
      writeConsent({ preferences: true, analytics: true, marketing: true });
      closeDialog();
    });

    actions.append(rejectBtn, configBtn, saveBtn, acceptBtn);
    dialog.appendChild(actions);

    const meta = document.createElement('div');
    meta.className = 'cc-meta';
    const metaLeft = document.createElement('span');
    metaLeft.textContent = 'Cumplimiento: LFPDPPP · RGPD/GDPR · ePrivacy · LSSI-CE · CCPA/CPRA';
    const metaRight = document.createElement('span');
    metaRight.textContent = 'Puedes cambiar tu decisión en cualquier momento desde el pie de página.';
    meta.append(metaLeft, metaRight);
    dialog.appendChild(meta);

    document.body.appendChild(dialog);
    dialogEl = dialog;
    return dialog;
  }

  function syncTogglesFromRecord() {
    const saved = readConsent()?.categories || {
      preferences: false,
      analytics: false,
      marketing: false,
    };
    Object.keys(toggles).forEach((key) => {
      const val = Boolean(saved[key]);
      toggles[key].input.checked = val;
      toggles[key].statusText.textContent = val ? 'Activas' : 'Inactivas';
    });
  }

  function openDialog(showExpanded) {
    const dialog = buildDialog();
    syncTogglesFromRecord();
    const expand = Boolean(showExpanded);
    prefsBox.hidden = !expand;
    configBtn.hidden = expand;
    configBtn.setAttribute('aria-expanded', String(expand));
    saveBtn.hidden = !expand;

    if (expand) {
      if (dialog.open) dialog.close();
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (!dialog.open) {
      if (typeof dialog.show === 'function') {
        dialog.show();
      } else {
        dialog.setAttribute('open', '');
      }
    }
  }

  function closeDialog() {
    if (dialogEl && dialogEl.open) {
      dialogEl.close();
    }
  }

  function init() {
    // Wire footer / inline cookie settings triggers
    document.addEventListener('click', (e) => {
      const trigger = e.target instanceof Element ? e.target.closest('[data-open-cookie-settings]') : null;
      if (trigger) {
        e.preventDefault();
        openDialog(true);
      }
    });

    // Always mount the <dialog> in DOM for accessibility / programmatic discovery,
    // and open it automatically only if no valid consent decision has been stored yet.
    buildDialog();
    if (!readConsent()) {
      // Small idle defer so LCP/FCP paints first before modal enters top-layer
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(() => openDialog(false), { timeout: 900 });
      } else {
        setTimeout(() => openDialog(false), 350);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
