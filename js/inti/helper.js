/* Format tanggal & angka, hari kerja, urutan jabatan */
"use strict";

/* ================= Helper ================= */
function pad(n){return String(n).padStart(2,"0")}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
function parse(s){var p=String(s).split("-");return new Date(+p[0],+p[1]-1,+p[2])}
function validIso(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||"")&&iso(parse(s))===s}
function todayIso(){return TODAY||iso(new Date())}
function fDate(s){return s?parse(s).toLocaleDateString(LOCALE,{day:"numeric",month:"long",year:"numeric"}):"–"}
function fShort(s){return s?parse(s).toLocaleDateString(LOCALE,{day:"numeric",month:"short"}):"–"}
function fRange(a,b){return a===b?fDate(a):fShort(a)+" – "+fDate(b)}
function fTime(t){var d=new Date(t);return pad(d.getHours())+"."+pad(d.getMinutes())}
/* Tanggal diajukan + jam (dari waktu input). Bila diinput HRD di hari lain, tampilkan juga waktu inputnya. */
function hasTime(t){var d=new Date(t);return !!t&&(d.getHours()||d.getMinutes())}
function submittedHTML(l){
  if(!hasTime(l.createdAt))return fShort(l.submitted);
  var c=iso(new Date(l.createdAt));
  return fShort(l.submitted)+(c===l.submitted?', '+fTime(l.createdAt):'<div class="s">diinput '+fShort(c)+', '+fTime(l.createdAt)+'</div>');
}
function submittedText(l){return fShort(l.submitted)+(hasTime(l.createdAt)&&iso(new Date(l.createdAt))===l.submitted?", "+fTime(l.createdAt):"")}
function fStamp(t){if(!t)return "–";var d=new Date(t);return d.toLocaleDateString(LOCALE,{day:"numeric",month:"short",year:"numeric"})+", "+pad(d.getHours())+"."+pad(d.getMinutes())}
function r1(x){return Math.round((+x||0)*10)/10}
function fNum(x){return String(r1(x)).replace(".",",")}
function neg(x){return r1(x)?"−"+fNum(x):"0"}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function holSet(){var s={};state.holidays.forEach(function(h){s[h.date]=1});return s}
function workdays(a,b){
  if(!validIso(a)||!validIso(b))return 0;
  var s=parse(a),e=parse(b),n=0,H=holSet();if(e<s)return 0;
  for(var d=new Date(s);d<=e;d.setDate(d.getDate()+1)){var w=d.getDay();if(w!==0&&w!==6&&!H[iso(d)])n++}
  return n;
}
function emp(id){return state.employees.find(function(e){return e.id===id})||(state.team&&state.team.employees.find(function(e){return e.id===id}))||null}
function empName(id){var e=emp(id);return e?e.name:"(karyawan dihapus)"}
function depts(){var d={};state.employees.forEach(function(e){if(e.dept)d[e.dept]=1});return Object.keys(d).sort()}
function byName(a,b){return a.name.localeCompare(b.name,"id")}
/* Urutan jabatan dalam divisi: Direktur, Manager, Ass. Manager, Supervisor, Senior, Staff, Magang (sama dengan Kode.gs) */
function titleRank(t){t=String(t||"").toLowerCase();
  if(/direktur|director|presiden|^ceo\b/.test(t)&&!/staf|driver|sekretaris|secretary/.test(t))return 0;
  if(/magang|intern/.test(t))return 7;
  if(/ass(\.|t\.?|istant)?\s*\.?\s*man|asmen/.test(t))return 2;
  if(/manager|manajer/.test(t))return 1;
  if(/supervisor|\bspv\b|koordinator|coordinator/.test(t))return 3;
  if(/senior/.test(t))return 4;
  return 5}
function byPos(a,b){return titleRank(a.title)-titleRank(b.title)||byName(a,b)}
function activeEmployees(){return state.employees.filter(function(e){return e.active!==false}).sort(byPos)}
function canWrite(){return me&&(me.role==="it"||me.role==="hrd")}
function hasSample(){return state.employees.some(function(e){return e.sample})||state.leaves.some(function(l){return l.sample})||state.holidays.some(function(h){return h.sample})}
function userOfEmp(id){return state.users.find(function(u){return u.empId===id})||null}
var toastT;
function toast(m,stay){var el=document.getElementById("toast");el.textContent=m;el.classList.add("show");clearTimeout(toastT);if(!stay)toastT=setTimeout(function(){el.classList.remove("show")},3400)}
/* Penanda "Memproses..." tidak ditampilkan selama layar memuat (ikon daun besar) sedang terlihat, agar tidak dobel */
function syncBusy(){var b=document.getElementById("busy");if(b)b.hidden=!ui.busy||!!document.querySelector("#app .loading")}
function setBusy(on){ui.busy+=on?1:-1;if(ui.busy<0)ui.busy=0;syncBusy()}

function balanceOf(e,year,excludeId){
  var q=+e.quota||0,op=+((e.openingUsed||{})[year]||0),used=0,pend=0;
  state.leaves.concat(state.team?state.team.leaves:[]).forEach(function(l){
    if(l.empId!==e.id||l.id===excludeId||!TYPES[l.type]||!TYPES[l.type].quota||String(l.start).slice(0,4)!==String(year))return;
    if(l.status==="approved")used+=+l.days||0;else if(isPend(l.status))pend+=+l.days||0;
  });
  return {quota:q,opening:r1(op),used:r1(used),pending:r1(pend),left:r1(q-op-used-pend)};
}
/* Unpaid Leave: cuti tahunan disetujui di atas kuota + cuti di luar tanggungan yang disetujui (potong gaji) */
function unpaidOf(e,year){
  var b=balanceOf(e,year),excess=Math.max(0,r1(b.opening+b.used-b.quota)),lwop=0;
  state.leaves.forEach(function(l){if(l.empId===e.id&&l.type==="tanpagaji"&&l.status==="approved"&&String(l.start).slice(0,4)===String(year))lwop+=+l.days||0});
  return {excess:excess,lwop:r1(lwop),total:r1(excess+lwop)};
}
function sisaClass(left){return left<=0?"out":left<=2?"low":"ok"}

/* Urutan tabel */
ui.sort={saldo:{key:"posisi",dir:"asc"},riwayat:{key:"start",dir:"desc"},karyawan:{key:"posisi",dir:"asc"},libur:{key:"date",dir:"asc"},pengguna:{key:"role",dir:"asc"}};
function cmp(a,b){if(typeof a==="number"&&typeof b==="number")return a-b;return String(a==null?"":a).localeCompare(String(b==null?"":b),"id",{numeric:true,sensitivity:"base"})}
function sortBy(rows,table,get,tie){var st=ui.sort[table];if(!st.key)return rows;var m=st.dir==="desc"?-1:1;return rows.slice().sort(function(a,b){return m*cmp(get(a,st.key),get(b,st.key))||cmp(tie(a),tie(b))})}
function th(table,key,label,cls){
  var st=ui.sort[table],on=st.key===key,arrow=on?(st.dir==="asc"?"▲":"▼"):"↕";
  return '<th'+(cls?' class="'+cls+'"':'')+' aria-sort="'+(on?(st.dir==="asc"?"ascending":"descending"):"none")+'"><button class="th-sort'+(on?" on":"")+'" data-sort="'+table+':'+key+'" title="Urutkan">'+label+'<span class="arr" aria-hidden="true">'+arrow+'</span></button></th>';
}
function noTd(i){return '<td class="no">'+(i+1)+'</td>'}
