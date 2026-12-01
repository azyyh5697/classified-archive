const directories = {
  world:{code:"01",title:"世界觀資料庫",en:"WORLD DATABASE",table:"worlds",images:"world_images",fk:"world_id",prefix:"WORLD",fields:[
    ["name","名稱","text",1],["name_en","英文名稱","text"],["code","檔案編號","text"],["category","分類","text"],["parent_id","上層世界 ID（選填）","text"],["summary","摘要","textarea",0,1],["content","詳細內容","textarea",0,1],["sort_order","排序","number"]]},
  species:{code:"02",title:"種族索引",en:"SPECIES INDEX",table:"species",images:"species_images",fk:"species_id",prefix:"BIO",fields:[
    ["name","名稱","text",1],["name_en","英文名稱","text"],["code","檔案編號","text"],["category","分類","text"],["origin","起源","textarea",0,1],["summary","摘要","textarea",0,1],["physiology","生理特徵","textarea",0,1],["appearance","外觀","textarea",0,1],["habits","習性","textarea",0,1],["ecology","生態","textarea",0,1],["sort_order","排序","number"]]},
  characters:{code:"03",title:"人物檔案",en:"CHARACTER FILES",table:"characters",images:"character_images",fk:"character_id",prefix:"CHR",fields:[
    ["name","姓名","text",1],["name_en","英文名稱","text"],["code","檔案編號","text"],["gender","性別","text"],["age","年齡","text"],["height","身高","text"],["species","種族","text"],["summary","摘要","textarea",0,1],["appearance","外貌","textarea",0,1],["personality","性格","textarea",0,1],["background","背景","textarea",0,1],["sort_order","排序","number"]]},
  organizations:{code:"04",title:"組織資料",en:"ORGANIZATIONS",table:"organizations",images:"organization_images",fk:"organization_id",prefix:"ORG",fields:[
    ["name","名稱","text",1],["name_en","英文名稱","text"],["code","檔案編號","text"],["category","分類","text"],["summary","摘要","textarea",0,1],["content","詳細內容","textarea",0,1],["sort_order","排序","number"]]},
  records:{code:"05",title:"研究紀錄",en:"RESEARCH RECORDS",table:"research_records",images:"research_record_images",fk:"research_record_id",prefix:"RCD",fields:[
    ["title","標題","text",1],["record_code","紀錄編號","text"],["record_type","紀錄類型","text"],["research_subject","研究對象","text"],["purpose","研究目的","textarea",0,1],["process","研究過程","textarea",0,1],["observations","觀察結果","textarea",0,1],["conclusion","結論","textarea",0,1],["sort_order","排序","number"]]},
  independent:{code:"06",title:"獨立作品檔案",en:"INDEPENDENT ARCHIVES",table:"independent_works",images:"independent_work_images",fk:"independent_work_id",prefix:"IND",fields:[
    ["title","作品名稱","text",1],["title_en","英文名稱","text"],["code","作品編號","text"],["category","分類","text"],["summary","摘要","textarea",0,1],["content","作品內容","textarea",0,1],["sort_order","排序","number"]]}
};
const navItems=[...document.querySelectorAll(".nav-item")],homeView=document.getElementById("view-home"),directoryView=document.getElementById("view-directory"),adminView=document.getElementById("view-admin"),crumb=document.getElementById("crumb"),sidebar=document.getElementById("sidebar"),searchInput=document.getElementById("searchInput"),grid=document.getElementById("recordGrid"),toast=document.getElementById("toast");
let currentKey="home",cache={},toastTimer=null,adminKey="world",editingRecord=null,editingImages=[];
const $=id=>document.getElementById(id);
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),3500);}
function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function titleOf(row){return row.name||row.title||"未命名檔案";}
function codeOf(row,data){return row.code||row.record_code||`${data.prefix}-${String(row.sort_order??"000").padStart(3,"0")}`;}
function summaryOf(row){return row.summary||row.description||row.abstract||row.purpose||row.research_subject||row.origin||row.content||row.appearance||row.physiology||"尚無摘要資料。";}
function tagOf(row,data){return row.category||row.record_type||data.en;}
async function loadRecords(key,force=false,admin=false){
  const cacheKey=admin?`${key}_admin`:key;if(cache[cacheKey]&&!force)return cache[cacheKey];
  const d=directories[key];if(!window.archiveSupabase)throw new Error("Supabase 尚未初始化。");
  let q=window.archiveSupabase.from(d.table).select("*").order("sort_order",{ascending:true});
  if(!admin)q=q.eq("status","published");
  const {data,error}=await q;if(error)throw error;cache[cacheKey]=data||[];return cache[cacheKey];
}
function renderRecords(records){
  const query=searchInput.value.trim().toLowerCase(),filtered=records.filter(row=>Object.values(row).some(v=>String(v??"").toLowerCase().includes(query)));
  grid.innerHTML=filtered.map(row=>{const d=directories[currentKey];return `<article class="record-card"><div class="record-id">${escapeHTML(codeOf(row,d))}</div><h3>${escapeHTML(titleOf(row))}</h3><p>${escapeHTML(summaryOf(row))}</p><span class="tag">${escapeHTML(tagOf(row,d))}</span></article>`;}).join("");
  $("resultCount").textContent=`${filtered.length} RECORD${filtered.length===1?"":"S"}`;$("emptyState").hidden=filtered.length!==0;
}
async function showView(key){
  currentKey=key;navItems.forEach(b=>b.classList.toggle("active",b.dataset.view===key));sidebar.classList.remove("open");
  homeView.classList.toggle("active-view",key==="home");directoryView.classList.toggle("active-view",key!=="home"&&key!=="admin");adminView.classList.toggle("active-view",key==="admin");
  if(key==="home"){crumb.textContent="OVERVIEW";window.scrollTo({top:0,behavior:"smooth"});return;}
  if(key==="admin"){crumb.textContent="ADMINISTRATION";await refreshAdminSession();window.scrollTo({top:0,behavior:"smooth"});return;}
  const d=directories[key];if(!d)return;crumb.textContent=d.en;$("dir-code").textContent=d.code;$("dir-title").textContent=d.title;$("dir-subtitle").textContent=d.en;searchInput.value="";
  grid.innerHTML='<div class="empty-state">正在讀取資料庫……<br><span>CONNECTING TO ARCHIVE</span></div>';$("emptyState").hidden=true;$("resultCount").textContent="LOADING";
  window.scrollTo({top:0,behavior:"smooth"});
  try{renderRecords(await loadRecords(key,true));}catch(e){console.error(e);grid.innerHTML="";$("emptyState").hidden=false;$("emptyState").innerHTML='目前無法讀取資料。<br><span>請稍後再試，或確認 Supabase 資料表設定。</span>';$("resultCount").textContent="CONNECTION ERROR";notify("資料庫連線失敗，請檢查設定或資料表權限。");}
}
navItems.forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.querySelectorAll("[data-jump]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.jump)));
searchInput.addEventListener("input",()=>{if(currentKey!=="home"&&currentKey!=="admin")renderRecords(cache[currentKey]||[]);});
$("menuToggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
$("adminToggle").addEventListener("click",()=>showView("admin"));
function updateClock(){$("clock").textContent=new Intl.DateTimeFormat("zh-TW",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}).format(new Date());}
updateClock();setInterval(updateClock,1000);

async function refreshAdminSession(){
  const {data:{session}}=await window.archiveSupabase.auth.getSession();
  if(!session){$("adminLogin").hidden=false;$("adminWorkspace").hidden=true;return;}
  const {data:membership,error}=await window.archiveSupabase.from("admin_users").select("user_id").eq("user_id",session.user.id).maybeSingle();
  if(error||!membership){await window.archiveSupabase.auth.signOut();$("adminLogin").hidden=false;$("adminWorkspace").hidden=true;$("adminLoginMessage").textContent=error?`權限確認失敗：${error.message}`:"此帳號尚未登記為網站管理員。";return;}
  $("adminLogin").hidden=true;$("adminWorkspace").hidden=false;$("adminIdentity").textContent=session.user.email||"VERIFIED ADMINISTRATOR";renderAdminCategories();await selectAdminCategory(adminKey);
}
function showRecoveryForm(){
  currentKey="admin";navItems.forEach(b=>b.classList.toggle("active",b.dataset.view==="admin"));
  homeView.classList.remove("active-view");directoryView.classList.remove("active-view");adminView.classList.add("active-view");
  crumb.textContent="PASSWORD RECOVERY";$("adminLogin").hidden=false;$("adminWorkspace").hidden=true;
  $("adminLoginForm").hidden=true;$("passwordRecoveryForm").hidden=false;$("recoveryMessage").textContent="請設定至少 8 個字元的新密碼。";
  window.scrollTo({top:0,behavior:"smooth"});
}
function showLoginForm(message=""){
  $("adminLogin").hidden=false;$("adminWorkspace").hidden=true;
  $("adminLoginForm").hidden=false;$("passwordRecoveryForm").hidden=true;
  $("adminLoginMessage").textContent=message;$("recoveryPassword").value="";$("recoveryPasswordConfirm").value="";
}
$("forgotPasswordButton").addEventListener("click",async()=>{
  const email=$("adminEmail").value.trim();
  if(!email){$("adminLoginMessage").textContent="請先輸入帳號電子郵件，再點選忘記密碼。";$("adminEmail").focus();return;}
  $("adminLoginMessage").textContent="正在寄送重設郵件……";
  const {error}=await window.archiveSupabase.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+"/"});
  $("adminLoginMessage").textContent=error?`寄送失敗：${error.message}`:"如果此電子郵件已註冊，Supabase 將寄送密碼重設連結。請查看收件匣及垃圾郵件。";
});
$("cancelRecoveryButton").addEventListener("click",()=>showLoginForm("請使用新密碼登入。"));
$("passwordRecoveryForm").addEventListener("submit",async e=>{
  e.preventDefault();const password=$("recoveryPassword").value,confirmPassword=$("recoveryPasswordConfirm").value;
  if(password.length<8){$("recoveryMessage").textContent="新密碼至少需要 8 個字元。";return;}
  if(password!==confirmPassword){$("recoveryMessage").textContent="兩次輸入的密碼不一致。";return;}
  $("recoveryMessage").textContent="正在更新密碼……";
  const {error}=await window.archiveSupabase.auth.updateUser({password});
  if(error){$("recoveryMessage").textContent=`更新失敗：${error.message}`;return;}
  await window.archiveSupabase.auth.signOut();showLoginForm("密碼已更新成功，請使用新密碼登入。");
});
$("adminLoginForm").addEventListener("submit",async e=>{
  e.preventDefault();$("adminLoginMessage").textContent="正在驗證……";
  const {error}=await window.archiveSupabase.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});
  if(error){$("adminLoginMessage").textContent=`登入失敗：${error.message}`;return;}
  await refreshAdminSession();
});
$("adminLogout").addEventListener("click",async()=>{await window.archiveSupabase.auth.signOut();cache={};editingRecord=null;refreshAdminSession();notify("已登出管理控制台。");});
function renderAdminCategories(){
  $("adminCategories").innerHTML=Object.entries(directories).map(([key,d])=>`<button type="button" class="admin-category-btn ${key===adminKey?"active":""}" data-admin-key="${key}">${d.title}<small>${d.en}</small></button>`).join("");
  document.querySelectorAll("[data-admin-key]").forEach(b=>b.addEventListener("click",()=>selectAdminCategory(b.dataset.adminKey)));
}
async function selectAdminCategory(key){
  adminKey=key;renderAdminCategories();const d=directories[key];$("adminCategoryTitle").textContent=d.title;$("adminRecordForm").hidden=true;$("adminRecordList").innerHTML="正在讀取……";
  try{const rows=await loadRecords(key,true,true);$("adminRecordList").innerHTML=rows.map(row=>`<div class="admin-record-row"><div><strong>${escapeHTML(titleOf(row))}</strong><small>${escapeHTML(codeOf(row,d))} · ${escapeHTML(row.status||"draft")}</small></div><div class="admin-row-actions"><span class="admin-status ${row.status==="published"?"published":""}">${row.status==="published"?"PUBLISHED":"DRAFT"}</span><button type="button" data-edit="${row.id}">編輯</button></div></div>`).join("")||'<div class="empty-state">此分類尚無資料。</div>';
    document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>openRecordEditor(rows.find(r=>r.id===b.dataset.edit))));
  }catch(e){console.error(e);$("adminRecordList").textContent=`讀取失敗：${e.message}`;}
}
$("adminNewRecord").addEventListener("click",()=>openRecordEditor(null));
$("adminCancelEdit").addEventListener("click",()=>{$("adminRecordForm").hidden=true;editingRecord=null;});
function openRecordEditor(row){
  editingRecord=row?{...row}:null;editingImages=[];
  const d=directories[adminKey];$("adminFormTitle").textContent=row?`編輯：${titleOf(row)}`:"新增資料";$("adminFormMessage").textContent="";$("adminDelete").hidden=!row;
  $("adminFields").innerHTML=d.fields.map(([key,label,type,required,wide])=>{const value=row?.[key]??(key==="sort_order"?0:"");const cls=wide?"wide":"";return `<label class="${cls}">${label}${required?" *":""}${type==="textarea"?`<textarea name="${key}" ${required?"required":""}>${escapeHTML(value)}</textarea>`:`<input name="${key}" type="${type==="number"?"number":"text"}" value="${escapeHTML(value)}" ${required?"required":""}>`}</label>`;}).join("")+`<label>發布狀態<select name="status"><option value="draft" ${row?.status!=="published"?"selected":""}>草稿 / DRAFT</option><option value="published" ${row?.status==="published"?"selected":""}>已發布 / PUBLISHED</option></select></label>`;
  $("adminImageFiles").value="";renderExistingImages([]);$("adminRecordForm").hidden=false;$("adminRecordForm").scrollIntoView({behavior:"smooth",block:"start"});
  if(row)loadExistingImages(row.id);
}
async function loadExistingImages(parentId){
  const d=directories[adminKey];const {data,error}=await window.archiveSupabase.from(d.images).select("*").eq(d.fk,parentId).order("sort_order",{ascending:true});
  if(error){$("adminFormMessage").textContent=`圖片讀取失敗：${error.message}`;return;}renderExistingImages(data||[]);
}
function renderExistingImages(images){
  $("adminExistingImages").innerHTML=images.map(img=>`<div class="admin-image-item"><img src="${escapeHTML(img.image_url)}" alt=""><button type="button" data-remove-image="${img.id}">移除圖片 ×</button></div>`).join("")||'<span class="admin-panel-kicker">NO ATTACHMENTS</span>';
  document.querySelectorAll("[data-remove-image]").forEach(b=>b.addEventListener("click",async()=>{if(!confirm("確定移除此圖片？"))return;const {error}=await window.archiveSupabase.from(directories[adminKey].images).delete().eq("id",b.dataset.removeImage);if(error){$("adminFormMessage").textContent=error.message;return;}notify("圖片已移除。");if(editingRecord)loadExistingImages(editingRecord.id);}));
}
async function saveRecord(status){
  const d=directories[adminKey],form=$("adminRecordForm"),fd=new FormData(form),payload={};
  for(const [key] of d.fields){const v=fd.get(key);payload[key]=key==="sort_order"?(Number(v)||0):(v?.toString().trim()||null);}
  payload.status=status;
  if(adminKey==="characters"&&!payload.status)payload.status=status;
  $("adminFormMessage").textContent="正在儲存……";
  let result;
  if(editingRecord)result=await window.archiveSupabase.from(d.table).update(payload).eq("id",editingRecord.id).select().single();
  else result=await window.archiveSupabase.from(d.table).insert(payload).select().single();
  if(result.error){$("adminFormMessage").textContent=`儲存失敗：${result.error.message}`;return;}
  const saved=result.data;editingRecord=saved;
  const files=[...$("adminImageFiles").files];
  for(const file of files){
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_"),path=`${d.table}/${saved.id}/${crypto.randomUUID()}-${safeName}`;
    const up=await window.archiveSupabase.storage.from("archive-images").upload(path,file,{upsert:false});
    if(up.error){$("adminFormMessage").textContent=`資料已儲存，但圖片上傳失敗：${up.error.message}`;return;}
    const {data:publicData}=window.archiveSupabase.storage.from("archive-images").getPublicUrl(path);
    const imagePayload={[d.fk]:saved.id,image_url:publicData.publicUrl,image_type:"gallery",title:file.name,description:"",sort_order:0};
    const ins=await window.archiveSupabase.from(d.images).insert(imagePayload);
    if(ins.error){$("adminFormMessage").textContent=`資料已儲存，但圖片資料寫入失敗：${ins.error.message}`;return;}
  }
  cache={};$("adminFormMessage").textContent=status==="published"?"已儲存並發布。":"已儲存為草稿。";notify($("adminFormMessage").textContent);
  await selectAdminCategory(adminKey);editingRecord=saved;await loadExistingImages(saved.id);
  $("adminFormTitle").textContent=`編輯：${titleOf(saved)}`;$("adminDelete").hidden=false;$("adminImageFiles").value="";
}
$("adminSaveDraft").addEventListener("click",()=>saveRecord("draft"));
$("adminPublish").addEventListener("click",()=>saveRecord("published"));
$("adminDelete").addEventListener("click",async()=>{
  if(!editingRecord||!confirm("確定刪除此檔案？此操作無法復原。"))return;
  const {error}=await window.archiveSupabase.from(directories[adminKey].table).delete().eq("id",editingRecord.id);
  if(error){$("adminFormMessage").textContent=`刪除失敗：${error.message}`;return;}
  cache={};editingRecord=null;$("adminRecordForm").hidden=true;notify("檔案已刪除。");await selectAdminCategory(adminKey);
});
(async function initArchive(){
  const config=window.ARCHIVE_SUPABASE_CONFIG;
  if(!config?.url||!config?.publishableKey||!window.supabase){notify("Supabase 設定尚未完成。");return;}
  window.archiveSupabase=window.supabase.createClient(config.url,config.publishableKey);
  document.querySelector(".side-version").textContent="BUILD 0.3.0 // SUPABASE CONNECTED";
  try{await Promise.all(Object.keys(directories).map(k=>loadRecords(k)));}catch(e){console.error("Archive initialization:",e);}
  const total=Object.values(cache).reduce((n,rows)=>n+rows.length,0),label=document.querySelector(".bottom-strip > div:nth-child(2) strong");
  if(label)label.innerHTML=`${total} <small>REGISTERED FILES</small>`;
  window.archiveSupabase.auth.onAuthStateChange((event)=>{
    if(event==="PASSWORD_RECOVERY"){showRecoveryForm();return;}
    if(currentKey==="admin")setTimeout(refreshAdminSession,0);
  });
})();
