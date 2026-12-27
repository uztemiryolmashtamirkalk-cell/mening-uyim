/* Telefon ekraniga o'rnatish va ilova qobig'ini keshlash */
window.PWA = (() => {
  let ask = null;
  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
  addEventListener('appinstalled', () => { ask = null; });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
  return {
    html() {
      if (inApp) return '';
      const how = ask ? '<button type="button" class="btn alt" data-act="install">Telefonga o\'rnatish</button>'
        : ios ? '<small>Safari pastidagi "Ulashish" tugmasini bosing, keyin "Ekranga qo\'shish" (На экран «Домой») ni tanlang.</small>'
        : '<small>Brauzer menyusini (⋮) oching va "Ilovani o\'rnatish" yoki "Bosh ekranga qo\'shish" ni tanlang.</small>';
      return `<div class="f"><span class="lab">Telefon ekraniga qo'shish</span>${how}</div>`;
    },
    async install() { if (!ask) return; const e = ask; ask = null; e.prompt(); await e.userChoice; }
  };
})();
