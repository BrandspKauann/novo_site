const creditPath = '/solucoes/seguro-de-credito';
const quoteSelector = '#preparar-cotacao';

let quotePanel = document.querySelector(quoteSelector);
let requestedThisVisit = false;

function isCreditPage() {
  return location.pathname.replace(/\/(?:index\.html)?$/, '') === creditPath;
}

function syncCreditQuote() {
  if (!isCreditPage()) {
    quotePanel?.remove();
    requestedThisVisit = false;
    return;
  }

  const main = document.querySelector('#root main:not([data-seo-shell])');
  if (!main) return;

  if (quotePanel) {
    if (!main.contains(quotePanel)) main.append(quotePanel);
    return;
  }

  if (requestedThisVisit) return;
  requestedThisVisit = true;
  // In-app navigation loads the same content from the public solution HTML.
  fetch(creditPath)
    .then(response => response.ok ? response.text() : '')
    .then(html => {
      if (!html) return;
      const parsed = new DOMParser().parseFromString(html, 'text/html');
      quotePanel = parsed.querySelector(quoteSelector);
      if (quotePanel) syncCreditQuote();
    })
    .catch(() => {});
}

new MutationObserver(syncCreditQuote).observe(document.getElementById('root'), { childList: true, subtree: true });
syncCreditQuote();
