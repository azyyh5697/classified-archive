const directories = {
  world: {code:"01",title:"世界觀資料庫",en:"WORLD DATABASE",records:[
    ["WORLD-001","主要世界觀","收錄核心世界的背景、歷史、地理與運作規則。","FOUNDATION"],
    ["WORLD-002","歷史年表","依照時間整理重要事件與文明變遷。","TIMELINE"],
    ["WORLD-003","世界規則","記錄能力、科技、自然法則與特殊現象。","PROTOCOL"]
  ]},
  species: {code:"02",title:"種族索引",en:"SPECIES INDEX",records:[
    ["BIO-001","種族與生命形態","收錄智慧生命、異種生物及其生理特徵。","LIFEFORM"],
    ["BIO-002","起源與演化","記錄物種起源、演化路徑與分支。","ORIGIN"],
    ["BIO-003","生態與習性","整理棲地、行為模式及族群關係。","ECOLOGY"]
  ]},
  characters: {code:"03",title:"人物檔案",en:"CHARACTER FILES",records:[
    ["CHR-001","沈青岑","人物檔案範例。可在後續填入外貌、性格、背景、能力及關係。","PERSONNEL"],
    ["CHR-002","高算力個體","人物檔案範例。可建立獨立人物頁面與關聯紀錄。","PERSONNEL"],
    ["CHR-003","新增人物","此處預留人物資料欄位，之後可擴充成完整角色資料庫。","UNASSIGNED"]
  ]},
  organizations: {code:"04",title:"組織資料",en:"ORGANIZATIONS",records:[
    ["ORG-001","研究機構","收錄組織架構、研究方向、權限制度與成員。","INSTITUTION"],
    ["ORG-002","勢力與陣營","整理各勢力的立場、目標與相互關係。","FACTION"]
  ]},
  records: {code:"05",title:"研究紀錄",en:"RESEARCH RECORDS",records:[
    ["RCD-001","實驗紀錄","記錄研究目的、實驗過程、觀察結果與結論。","EXPERIMENT"],
    ["RCD-002","事件報告","記錄重大事件、時間、地點與相關人物。","INCIDENT"],
    ["RCD-003","未解明現象","暫存尚未確認成因的特殊現象。","ANOMALY"]
  ]},
  independent: {code:"06",title:"獨立作品檔案",en:"INDEPENDENT ARCHIVES",records:[
    ["IND-001","作品檔案 A","獨立作品的專屬空間，與主要世界觀分開管理。","SEPARATE UNIVERSE"],
    ["IND-002","作品檔案 B","可依作品新增人物、世界規則與事件紀錄。","SEPARATE UNIVERSE"]
  ]}
};
const navItems = [...document.querySelectorAll(".nav-item")];
const homeView = document.getElementById("view-home");
const directoryView = document.getElementById("view-directory");
const crumb = document.getElementById("crumb");
const sidebar = document.getElementById("sidebar");
const searchInput = document.getElementById("searchInput");
let currentKey = "home";

function showView(key){
  currentKey = key;
  navItems.forEach(btn=>btn.classList.toggle("active",btn.dataset.view===key));
  sidebar.classList.remove("open");
  if(key==="home"){
    homeView.classList.add("active-view"); directoryView.classList.remove("active-view");
    crumb.textContent="OVERVIEW";
    window.scrollTo({top:0,behavior:"smooth"});
    return;
  }
  const data=directories[key];
  if(!data) return;
  homeView.classList.remove("active-view"); directoryView.classList.add("active-view");
  crumb.textContent=data.en;
  document.getElementById("dir-code").textContent=data.code;
  document.getElementById("dir-title").textContent=data.title;
  document.getElementById("dir-subtitle").textContent=data.en;
  searchInput.value="";
  renderRecords(data.records);
  window.scrollTo({top:0,behavior:"smooth"});
}
function renderRecords(records){
  const grid=document.getElementById("recordGrid");
  const query=searchInput.value.trim().toLowerCase();
  const filtered=records.filter(r=>r.join(" ").toLowerCase().includes(query));
  grid.innerHTML=filtered.map(r=>`<article class="record-card"><div class="record-id">${escapeHTML(r[0])}</div><h3>${escapeHTML(r[1])}</h3><p>${escapeHTML(r[2])}</p><span class="tag">${escapeHTML(r[3])}</span></article>`).join("");
  document.getElementById("resultCount").textContent=`${filtered.length} RECORD${filtered.length===1?"":"S"}`;
  document.getElementById("emptyState").hidden=filtered.length!==0;
}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
navItems.forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.view)));
document.querySelectorAll("[data-jump]").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.jump)));
searchInput.addEventListener("input",()=>{if(currentKey!=="home")renderRecords(directories[currentKey].records);});
document.getElementById("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
function updateClock(){document.getElementById("clock").textContent=new Intl.DateTimeFormat("zh-TW",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date());}
updateClock();setInterval(updateClock,1000);
