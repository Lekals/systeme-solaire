/* Application installable : service worker (hors ligne) et bouton « Installer l'app » du menu */
{
const button = document.querySelector('#install'), hint = button.querySelector('span');
const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
let ask = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; hint.textContent = 'Une icône sur l’écran d’accueil, même sans réseau'; button.hidden = false; });
addEventListener('appinstalled', () => { button.hidden = true; });
/* iPhone et iPad n'ont pas d'invite : on explique le geste */
if (apple && !installed) { hint.textContent = 'Touchez Partager, puis « Sur l’écran d’accueil »'; button.hidden = false; }
button.onclick = async () => { if (!ask) return; const e = ask; ask = null; button.hidden = true; await e.prompt(); };
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(e => console.warn('Hors ligne indisponible', e));
}
