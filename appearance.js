// Only appearance assets can survive a page reload. The history key is never stored.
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
function pickHistory() {
  const file=document.createElement("input");
  file.type="file";
  file.accept=".json,application/json";
  file.onchange=async()=>{
    const chosen=file.files[0];
    if(!chosen) return;
    const main=document.querySelector("main");
    try {
      if(chosen.size>4000000) throw Error();
      const data=JSON.parse(await chosen.text());
      if(data.finny!==1 || !/^[A-Za-z0-9_-]{43}$/.test(data.access)) throw Error();
      if(!main.isConnected)return;
      if(page!=="start") go("exit");
      historyKey=data.access;
      render("update");
      await openExport();
      if(profile && tx.length && historyKey===data.access && data.appearance){
        try {
          await applyAppearance(data.appearance);
          localStorage.setItem(themeSlot,JSON.stringify(data.appearance));
        } catch { /* Font or storage restrictions must not block history. */ }
      }
    } catch {
      const status=main.querySelector(".previewNotice,.accessMessage");
      if(status)status.textContent="Choose your Finny-Access.json file.";
    }
  };
  file.click();
}
