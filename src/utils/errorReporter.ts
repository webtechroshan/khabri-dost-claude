/** Sends uncaught browser errors to the server log (/api/client-error). At most 5 per page load. */
export function installErrorReporter() {
  let sent = 0;
  const send = (message: string, stack?: string) => {
    if (!message || sent >= 5) return;
    sent++;
    const body = JSON.stringify({ message: message.slice(0, 500), stack: (stack || '').slice(0, 2000), url: location.pathname });
    try {
      if (!navigator.sendBeacon?.('/api/client-error', new Blob([body], { type: 'application/json' }))) {
        fetch('/api/client-error', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
      }
    } catch {
      // Reporting must never break the page.
    }
  };
  window.addEventListener('error', (e) => send(e.message, e.error?.stack));
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: string; stack?: string } | undefined;
    send(String(r?.message || e.reason || 'unhandled rejection'), r?.stack);
  });
}
