/* Komunikasi ke Apps Script, tampilan instan, salinan data */
"use strict";

/* ================= Server (Google Apps Script) ================= */
function call(fn){
  var args=[].slice.call(arguments,1);
  return new Promise(function(res,rej){
    if(!(window.google&&google.script&&google.script.run)){rej(new Error("Buka aplikasi ini lewat link Web App dari Google Apps Script."));return}
    var r=google.script.run.withSuccessHandler(res).withFailureHandler(function(e){
      var m=String((e&&e.message)||e||"Terjadi kesalahan.");
      if(m.indexOf("SESI_HABIS")>-1){forceLogout("Sesi Anda sudah berakhir. Silakan masuk lagi.");rej(new Error("Sesi berakhir."));return}
      if(m.indexOf("KUNCI_PENGATURAN")>-1){ui.elevUntil=0;rej(new Error("Akses pengaturan sudah berakhir. Buka lagi lewat ⚙ Pengaturan dan masukkan password."));return}
      rej(new Error(m.replace(/^(Error|Exception):\s*/,"")));
    });
    if(typeof r[fn]!=="function"){rej(new Error("Fungsi server \""+fn+"\" belum tersedia. Administrator perlu memperbarui Kode.gs lalu menerbitkan Versi baru."));return}
    r[fn].apply(r,args);
  });
}
function apply(p){
  state.employees=p.employees||[];state.leaves=p.leaves||[];state.team=p.team||null;state.holidays=p.holidays||[];state.users=p.users||[];state.managerIds=p.managerIds||[];
  me=p.me;sheetUrl=p.sheetUrl||"";TODAY=p.today||TODAY;ui.serverVersion=p.version||"(lama)";
  saveSnap(p);
}
/* Salinan data terakhir di tab ini (sessionStorage, hilang saat tab ditutup atau keluar):
   saat halaman dimuat ulang, data langsung tampil lalu diperbarui dari server di latar belakang. */
var SNAP_KEY="woori_snap",snapTimer=null;
function saveSnap(p){if(!token||!p||!p.me)return;clearTimeout(snapTimer);snapTimer=setTimeout(function(){try{sessionStorage.setItem(SNAP_KEY,JSON.stringify({t:token,at:Date.now(),p:p}))}catch(e){try{sessionStorage.removeItem(SNAP_KEY)}catch(x){}}},300)}
function loadSnap(){try{var o=JSON.parse(sessionStorage.getItem(SNAP_KEY)||"null");if(o&&o.t===token&&o.p&&Date.now()-o.at<12*3600e3)return o.p}catch(e){}return null}
function dropSnap(){clearTimeout(snapTimer);try{sessionStorage.removeItem(SNAP_KEY)}catch(e){}}
/* Perubahan langsung tampil (optimistis); server disinkronkan di latar belakang. Bila server menolak, data dimuat ulang. */
var MUT_SEQ=0,MAIL_FNS={submitLeave:1,decideLeave:1};
var OPTIMISTIC={
  deleteLeave:function(id){state.leaves=state.leaves.filter(function(l){return l.id!==id})},
  deleteLeaves:function(ids){var w={};ids.forEach(function(i){w[i]=1});state.leaves=state.leaves.filter(function(l){return !w[l.id]})},
  cancelMyLeave:function(id){state.leaves=state.leaves.filter(function(l){return l.id!==id})},
  deleteHoliday:function(d){state.holidays=state.holidays.filter(function(h){return h.date!==d})},
  deleteHolidaysBulk:function(ds){var w={};ds.forEach(function(i){w[i]=1});state.holidays=state.holidays.filter(function(h){return !w[h.date]})},
  saveHoliday:function(o){state.holidays=state.holidays.filter(function(h){return h.date!==o.date}).concat([{date:o.date,name:o.name}])},
  deleteEmployee:function(id){state.employees=state.employees.filter(function(e){return e.id!==id});state.leaves=state.leaves.filter(function(l){return l.empId!==id})},
  deleteEmployees:function(ids){var w={};ids.forEach(function(i){w[i]=1});state.employees=state.employees.filter(function(e){return !w[e.id]});state.leaves=state.leaves.filter(function(l){return !w[l.empId]})},
  deleteUser:function(un){state.users=(state.users||[]).filter(function(u){return u.username!==un})},
  deleteUsers:function(uns){var w={};uns.forEach(function(i){w[i]=1});state.users=(state.users||[]).filter(function(u){return !w[u.username]})},
  decideLeave:function(id,dec,note){state.leaves.concat(state.team?state.team.leaves:[]).forEach(function(l){if(l.id!==id)return;var who=me.name||me.username,today=TODAY,fin=function(){l.status=dec;l.approver=who;l.approvedAt=today;l.decidedTs=Date.now()};
    if(me.role==="manager"){l.mgrBy=who;l.mgrAt=today;l.mgrTs=Date.now();if(dec==="approved")l.status="pending_dir";else fin()}
    else if(me.role==="director"){l.dirBy=who;l.dirAt=today;l.dirTs=Date.now();if(dec==="approved"&&HRD_FINAL)l.status="pending";else fin()}
    else fin();
    if(note)l.note=(l.note?l.note+" | ":"")+"Alasan ditolak: "+note})}
};
function flushMailSoon(){setTimeout(function(){if(token)call("flushMail",token).catch(function(){})},400)}
async function run(fn,args,okMsg){
  var seq=++MUT_SEQ,opt=OPTIMISTIC[fn];
  if(opt){try{opt.apply(null,args||[]);render();if(okMsg)toast(okMsg)}catch(e){opt=null}}
  setBusy(true);
  try{
    var p=await call.apply(null,[fn,token].concat(args||[]));
    if(seq===MUT_SEQ){apply(p);render()}   // hanya hasil permintaan terakhir yang ditampilkan
    if(!opt&&okMsg)toast(okMsg);
    if(MAIL_FNS[fn])flushMailSoon();
    return p;
  }
  catch(e){if(opt)refresh(true);throw e}
  finally{setBusy(false)}
}
async function refresh(silent){
  if(!token||!me)return;
  try{setBusy(true);apply(await call("getData",token));render();if(!silent)toast("Data diperbarui");flushMailSoon()}
  catch(e){if(!silent)toast(e.message)}finally{setBusy(false)}
}
function forceLogout(msg){
  ui.pay=null;ui.mySlips=undefined;ui.slipPrint=null;ui.module="cuti";ui.paySub="proses";ui.elevUntil=0;
  var apb=document.getElementById("alert-pop");if(apb)apb.remove();ui.alertSeen=0;
  token=null;me=null;try{sessionStorage.removeItem(TOKEN_KEY)}catch(e){}dropSnap();
  forcedPw=false;if(dlg.open)dlg.close();renderLogin(msg||"");
}
