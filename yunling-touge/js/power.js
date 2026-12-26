/* ── 9b. 背景休眠 ──
   分頁看不到時不該佔資源：
   馬上：比賽暫停（線上對戰除外）、聲音引擎停止、各種計時器不做事。
   滿 1 分鐘：把模型與貼圖從顯示卡卸下；回來時自動重新載入，不影響進度。
   關掉分頁就完全結束，沒有安裝任何常駐程式。 */
const PWR={hid:false,z:0,deep:false,t:0};
const netRace=()=>opt.mode==='net'&&(state==='race'||state==='count');
function gpuDrop(){if(PWR.deep)return;PWR.deep=true;const tx=new Set(),gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of[].concat(o.material||[]))ms.add(m)});
 for(const m of ms){for(const k in m){const t=m[k];if(t?.isTexture)tx.add(t)}m.dispose()}for(const g of gs)g.dispose();/* 即時算出來的貼圖（反射、鏡子、陰影）不能卸，卸了不會自己回來 */for(const t of tx)if(!t.isRenderTargetTexture&&t.image)t.dispose();gl.renderLists.dispose()}
function onHide(){PWR.hid=true;keys.clear();ac?.suspend?.().catch(()=>{});clearTimeout(PWR.z);PWR.z=setTimeout(()=>{if(PWR.hid&&!netRace())gpuDrop()},60000)}
function onShow(){PWR.hid=false;clearTimeout(PWR.z);PWR.deep=false;PWR.back=1;last=performance.now();acc=0;ac?.resume?.().catch(()=>{})}
document.addEventListener('visibilitychange',()=>document.hidden?onHide():onShow());
addEventListener('pagehide',e=>{if(!e.persisted){try{ac?.close?.()}catch{}}});
