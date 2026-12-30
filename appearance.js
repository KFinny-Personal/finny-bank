// Appearance assets are stored separately from What-if inputs. The history key is never stored.
const themeSlot = 'finny-bank:local-appearance:1';
let localFaces = [], sceneURL;
async function applyAppearance(assets) {
  if (!Array.isArray(assets) || assets.length!==5) return;
  const bytes = assets.map(text => Uint8Array.from(atob(text), x=>x.charCodeAt(0)));
  const faces = await Promise.all([300,400,600,700].map((weight,index)=>
    new FontFace("Localsans",bytes[index],{weight:String(weight)}).load()));
  for (const face of localFaces) document.fonts.delete(face);
  for (const face of faces) document.fonts.add(face);
  localFaces=faces;
  if(sceneURL) URL.revokeObjectURL(sceneURL);
  sceneURL=URL.createObjectURL(new Blob([bytes[4]],{type:"image/png"}));
  document.documentElement.style.setProperty("--scene",'url("'+sceneURL+'")');
  document.documentElement.classList.add("personalStyle");
}
try {
  applyAppearance(JSON.parse(localStorage.getItem(themeSlot))).catch(()=>{});
} catch {}
