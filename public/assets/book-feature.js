/* Public book-release invitation. The private portfolio authorization flow is separate. */
(() => {
  'use strict';
  const dialog = document.getElementById('gitc-preorder-dialog');
  if (!dialog) return;

  const form = dialog.querySelector('#gitc-preorder-form');
  const status = dialog.querySelector('#gitc-preorder-status');
  const success = dialog.querySelector('#gitc-preorder-success');
  const submit = dialog.querySelector('#gitc-preorder-submit');
  const emailInput = dialog.querySelector('#gitc-preorder-email');
  const startedInput = dialog.querySelector('input[name="startedAt"]');
  const FOREWORD_URL = 'https://goldinthecracksofficial.com/downloads/sonny-von-cleveland-foreword.pdf';
  const CONFIRMED_KEY = 'pv-gitc-preorder-confirmed-v1';
  let returnFocus = null;
  let busy = false;

  if (!form || !status || !success || !submit || !emailInput || !startedInput) return;
  startedInput.value = String(Date.now());

  const isConfirmed = () => {
    try { return localStorage.getItem(CONFIRMED_KEY) === '1'; }
    catch { return false; }
  };

  function showConfirmed() {
    form.hidden = true;
    success.hidden = false;
    success.querySelector('a[href]')?.setAttribute('href', FOREWORD_URL);
  }

  function open() {
    if (!dialog.open) {
      returnFocus = document.activeElement;
      if (isConfirmed()) showConfirmed();
      status.textContent = '';
      dialog.showModal();
      document.body.classList.add('modal-open');
      dialog.focus({ preventScroll: true });
    }
  }

  function close() {
    if (!dialog.open || busy) return;
    dialog.close();
  }

  dialog.querySelectorAll('[data-book-dismiss]').forEach(button => {
    button.addEventListener('click', close);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  });

  // The tab is opened synchronously by the submit gesture, before the network
  // request. That allows the verified foreword to open after success without
  // relying on a browser to permit an unsolicited popup after an await.
  function prepareForewordTab() {
    let tab = null;
    try {
      tab = window.open('about:blank', '_blank');
      if (tab) {
        tab.opener = null;
        tab.document.title = 'Opening your foreword | Gold in the Cracks';
        tab.document.body.style.cssText =
          'margin:0;padding:48px 24px;background:#fbf7ec;color:#0b2f5b;font:18px Georgia,serif;text-align:center';
        tab.document.body.textContent = 'Joining the preorder list before opening your foreword…';
      }
    } catch { /* The confirmation includes a manual link if a tab is blocked. */ }
    return tab;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !form.reportValidity()) return;

    busy = true;
    submit.disabled = true;
    submit.textContent = 'Joining the list…';
    status.textContent = '';
    const forewordTab = prepareForewordTab();

    try {
      const response = await fetch('/api/preorder', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          email: emailInput.value.trim(),
          startedAt: Number(startedInput.value),
          website: form.elements.namedItem('website')?.value || ''
        })
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.ok !== true) {
        throw new Error(result.message || result.error ||
          'The preorder signup could not be confirmed. Please try again.');
      }

      try { localStorage.setItem(CONFIRMED_KEY, '1'); } catch { /* Optional local preference. */ }
      showConfirmed();

      if (forewordTab && !forewordTab.closed) {
        try {
          forewordTab.location.replace(FOREWORD_URL);
        } catch {
          // Even if automatic navigation fails, the permanent foreword link stays available.
        }
      }
    } catch (error) {
      try { if (forewordTab && !forewordTab.closed) forewordTab.close(); } catch {}
      status.textContent = error instanceof Error
        ? error.message : 'The preorder signup could not be confirmed. Please try again.';
    } finally {
      busy = false;
      submit.disabled = false;
      submit.textContent = 'Join the preorder list & read the foreword ↗';
    }
  });

  window.PVBook = Object.freeze({ open });
})();