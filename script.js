const directories = {
  world: {code:"01",title:"世界觀資料庫",en:"WORLD DATABASE",table:"worlds",prefix:"WORLD"},
  species: {code:"02",title:"種族索引",en:"SPECIES INDEX",table:"species",prefix:"BIO"},
  characters: {code:"03",title:"人物檔案",en:"CHARACTER FILES",table:"characters",prefix:"CHR"},
  organizations: {code:"04",title:"組織資料",en:"ORGANIZATIONS",table:"organizations",prefix:"ORG"},
  records: {code:"05",title:"研究紀錄",en:"RESEARCH RECORDS",table:"research_records",prefix:"RCD"},
  independent: {code:"06",title:"獨立作品檔案",en:"INDEPENDENT ARCHIVES",table:"independent_works",prefix:"IND"}
};
const navItems = [...document.querySelectorAll(".nav-item")];
const homeView = document.getElementById("view-home");
const directoryView = document.getElementById("view-directory");
const crumb = document.getElementById("crumb");
const sidebar = document.getElementById("sidebar");
const searchInput = document.getElementById("searchInput");
const grid = document.getElementById("recordGrid");
const toast = document.getElementById("toast");
let currentKey = "home";
let cache = {};
let toastTimer;

function notify(message){
  toast.textContent=message; toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),3500);
}
function escapeHTML(value){return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function getTitle(row){return row.name || row.title || row.world_name || row.character_name || row.organization_name || "未命名檔案";}
function getCode(row,data){return row.code || row.record_code || `${data.prefix}-${String(row.sort_order ?? row.id ?? "000").slice(-3)}`;}
function getSummary(row){return row.summary || row.description || row.abstract || row.purpose || row.research_subject || row.origin || row.content || row.appearance || row.physiology || "尚無摘要資料。";}
function getTag(row,data){return row.category || row.record_type || row.type || data.en;}

async function loadRecords(key,force=false){
  if(cache[key] && !force) return cache[key];
  const data=directories[key];
  if(!window.archiveSupabase) throw new Error("Supabase 尚未初始化，請確認設定檔。");
  const {data:rows,error}=await window.archiveSupabase.from(data.table).select("*").eq("status","published").order("sort_order",{ascending:true});
  if(error) throw error;
  cache[key]=rows || [];
  return cache[key];
}
function renderRecords(records){
  const query=searchInput.value.trim().toLowerCase();
  const filtered=records.filter(row=>Object.values(row).some(value=>String(value ?? "").toLowerCase().includes(query)));
  grid.innerHTML=filtered.map(row=>{
    const data=directories[currentKey];
    return `<article class="record-card"><div class="record-id">${escapeHTML(getCode(row,data))}</div><h3>${escapeHTML(getTitle(row))}</h3><p>${escapeHTML(getSummary(row))}</p><span class="tag">${escapeHTML(getTag(row,data))}</span></article>`;
  }).join("");
  document.getElementById("resultCount").textContent=`${filtered.length} RECORD${filtered.length===1?"":"S"}`;
  document.getElementById("emptyState").hidden=filtered.length!==0;
}
async function showView(key){
  currentKey=key;
  navItems.forEach(btn=>btn.classList.toggle("active",btn.dataset.view===key));
  sidebar.classList.remove("open");
  if(key==="home"){
    homeView.classList.add("active-view"); directoryView.classList.remove("active-view"); crumb.textContent="OVERVIEW";
    window.scrollTo({top:0,behavior:"smooth"}); return;
  }
  const data=directories[key]; if(!data) return;
  homeView.classList.remove("active-view"); directoryView.classList.add("active-view");
  crumb.textContent=data.en;
  document.getElementById("dir-code").textContent=data.code;
  document.getElementById("dir-title").textContent=data.title;
  document.getElementById("dir-subtitle").textContent=data.en;
  searchInput.value="";
  grid.innerHTML='<div class="empty-state">正在讀取資料庫……<br><span>CONNECTING TO ARCHIVE</span></div>';
  document.getElementById("emptyState").hidden=true;
  document.getElementById("resultCount").textContent="LOADING";
  window.scrollTo({top:0,behavior:"smooth"});
  try{renderRecords(await loadRecords(key));}
  catch(error){
    console.error(error);
    grid.innerHTML="";
    document.getElementById("emptyState").hidden=false;
    document.getElementById("emptyState").innerHTML='目前無法讀取資料。<br><span>請稍後再試，或確認 Supabase 資料表設定。</span>';
    document.getElementById("resultCount").textContent="CONNECTION ERROR";
    notify("資料庫連線失敗，請檢查設定或資料表權限。");
  }
}
navItems.forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.view)));
document.querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.jump)));
searchInput.addEventListener("input",()=>{if(currentKey!=="home")renderRecords(cache[currentKey] || []);});
document.getElementById("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
function updateClock(){document.getElementById("clock").textContent=new Intl.DateTimeFormat("zh-TW",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date());}
updateClock();setInterval(updateClock,1000);

(async function initArchive(){
  const config=window.ARCHIVE_SUPABASE_CONFIG;
  if(!config?.url || !config?.publishableKey || !window.supabase){
    notify("Supabase 設定尚未完成。"); return;
  }
  window.archiveSupabase=window.supabase.createClient(config.url,config.publishableKey);
  document.querySelector(".side-version").textContent="BUILD 0.2.0 // SUPABASE CONNECTED";
  // 預先讀取六個分類的已發布資料，供首頁統計與快速切換使用。
  try{await Promise.all(Object.keys(directories).map(key=>loadRecords(key)));}
  catch(error){console.error("Archive initialization:",error);}
  const total=Object.values(cache).reduce((sum,rows)=>sum+rows.length,0);
  const countLabel=document.querySelector(".bottom-strip > div:nth-child(2) strong");
  if(countLabel) countLabel.innerHTML=`${total} <small>REGISTERED FILES</small>`;
})();
