// Preserve the scene from older local themes. The same four font weights now
// ship with the app, independent of local storage and the private history link.
const themeSlot = 'finny-bank:local-appearance:1';
let sceneURL;
async function applyAppearance(assets) {
  if (!Array.isArray(assets) || assets.length !== 5 || typeof assets[4] !== 'string') return;
  const bytes = Uint8Array.from(atob(assets[4]), x => x.charCodeAt(0));
  if (sceneURL) URL.revokeObjectURL(sceneURL);
  sceneURL = URL.createObjectURL(new Blob([bytes], {type:"image/png"}));
  document.documentElement.style.setProperty("--scene", 'url("'+sceneURL+'")');
}
try {
  applyAppearance(JSON.parse(localStorage.getItem(themeSlot))).catch(()=>{});
} catch {}
