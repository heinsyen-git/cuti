/* Jendela konfirmasi, login, keluar, ganti password */
"use strict";

/* ================= Jendela konfirmasi (pengganti confirm bawaan browser) ================= */
var cdlg=document.getElementById("cdlg");
function askConfirm(o){
  return new Promise(function(resolve){
    var body=String(o.message||"").split(/\n\n/).filter(Boolean).map(function(par){
      var lines=par.split("\n");
      if(lines.every(function(l){return /^- /.test(l)||/^\.\.\./.test(l)}))return '<ul class="cf-list">'+lines.map(function(l){return '<li>'+esc(l.replace(/^- /,""))+'</li>'}).join("")+'</ul>';
      return '<p>'+lines.map(esc).join("<br>")+'</p>';
    }).join("");
    cdlg.innerHTML='<div class="dlg-body" style="padding-top:22px"><h2 id="cdlg-title" style="font-size:18px;font-weight:700;margin-bottom:10px">'+esc(o.title||"Konfirmasi")+'</h2><div class="cf-msg">'+body+'</div>'+
      (o.input?'<div class="field"><label for="cf-input">'+esc(o.input)+'</label><textarea id="cf-input" maxlength="500"></textarea></div><div class="err" id="cf-err" role="alert"></div>':'')+
      '<div class="form-actions"><button class="btn" data-cf="0">'+esc(o.cancel||"Batal")+'</button><button class="btn '+(o.danger?"btn-danger-solid":"btn-primary")+'" data-cf="1">'+esc(o.ok||"Ya")+'</button></div></div>';
    function done(v){cdlg.removeEventListener("click",onClick);cdlg.removeEventListener("cancel",onCancel);if(cdlg.open)cdlg.close();resolve(v)}
    function onClick(e){var b=e.target.closest("[data-cf]");
      if(b){
        if(b.dataset.cf==="1"&&o.input){var v=document.getElementById("cf-input").value.trim();if(o.inputRequired&&!v){document.getElementById("cf-err").textContent="Wajib diisi.";return}done(v||" ");return}
        done(b.dataset.cf==="1");return}
      if(e.target===cdlg)done(false)}
    function onCancel(e){e.preventDefault();done(false)}
    cdlg.addEventListener("click",onClick);cdlg.addEventListener("cancel",onCancel);
    cdlg.showModal();var focusEl=document.getElementById("cf-input")||cdlg.querySelector('[data-cf="1"]');if(focusEl)focusEl.focus();
  });
}

/* ================= Login ================= */
function renderLogin(msg){
  app.innerHTML='<div class="login"><div class="login-box">'+
    '<div class="brand"><span class="brand-logo" role="img" aria-label="Woori Consulting"></span><span class="brand-sub">HR System</span></div>'+
    '<h1>Masuk</h1><p class="lead">Gunakan username dan password yang diberikan tim HRD atau IT.</p>'+
    '<form id="login-form" novalidate>'+
      '<div class="field"><label for="l-user">Username</label><input id="l-user" autocomplete="username" autocapitalize="none" spellcheck="false"></div>'+
      '<div class="field"><label for="l-pass">Password</label><input id="l-pass" type="password" autocomplete="current-password"></div>'+
      '<div class="err" id="l-err" role="alert">'+esc(msg||"")+'</div>'+
      '<button class="btn btn-primary" type="submit" id="l-btn">Masuk</button>'+
    '</form><p class="foot">Lupa password? Hubungi Admin HRD atau tim IT untuk mengatur ulang.</p><p class="foot" style="margin-top:4px;opacity:.7">Versi '+CLIENT_VERSION+'</p>'+
    '<div class="lang-switch" role="group" aria-label="Bahasa"><button type="button" data-lang="id" aria-pressed="'+(LANG==="id")+'">Bahasa Indonesia</button><button type="button" data-lang="ko" aria-pressed="'+(LANG==="ko")+'">한국어</button></div>'+
  '</div></div>';
  var u=document.getElementById("l-user");if(u)u.focus();
}
async function doLogin(){
  var u=document.getElementById("l-user").value.trim(),p=document.getElementById("l-pass").value,err=document.getElementById("l-err"),btn=document.getElementById("l-btn");
  if(!u||!p){err.textContent="Isi username dan password.";return}
  btn.disabled=true;btn.textContent="Memeriksa...";err.textContent="";
  try{
    var res=await call("login",u,p);
    token=res.token;try{sessionStorage.setItem(TOKEN_KEY,token)}catch(e){}
    apply(res.data);ui.tab="saldo";ui.year=+todayIso().slice(0,4);render();
    if(me.mustChange)openPassword(true);else handleDeepLink();
  }catch(e){err.textContent=e.message;btn.disabled=false;btn.textContent="Masuk"}
}
async function doLogout(){
  if(!(await askConfirm({title:"Keluar dari aplikasi?",message:"Anda perlu memasukkan username dan password lagi untuk masuk kembali.",ok:"Keluar"})))return;
  var t=token;forceLogout("");
  if(t)try{await call("logout",t)}catch(e){}
  toast("Anda sudah keluar");
}
function openPassword(forced){
  forcedPw=!!forced;
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Ganti password</h2><div class="s">'+(forced?"Demi keamanan, ganti password awal Anda sebelum melanjutkan.":"Password baru minimal 8 karakter.")+'</div></div>'+(forced?'':'<button class="x" data-act="close" aria-label="Tutup">×</button>')+'</div>'+
  '<form class="dlg-body" id="pw-form" novalidate>'+
    '<div class="field"><label for="p-cur">Password saat ini</label><input id="p-cur" type="password" autocomplete="current-password"></div>'+
    '<div class="field" style="margin-top:12px"><label for="p-new">Password baru</label><input id="p-new" type="password" autocomplete="new-password"></div>'+
    '<div class="field" style="margin-top:12px"><label for="p-new2">Ulangi password baru</label><input id="p-new2" type="password" autocomplete="new-password"></div>'+
    '<div class="err" id="p-err" role="alert"></div>'+
    '<div class="form-actions">'+(forced?'<button class="btn" type="button" data-act="logout">Keluar</button>':'<button class="btn" type="button" data-act="close">Batal</button>')+'<button class="btn btn-primary" type="submit" id="p-btn">Simpan password</button></div>'+
  '</form>';
  if(!dlg.open)dlg.showModal();
  document.getElementById("p-cur").focus();
}
async function savePassword(){
  var c=document.getElementById("p-cur").value,n=document.getElementById("p-new").value,n2=document.getElementById("p-new2").value,err=document.getElementById("p-err"),btn=document.getElementById("p-btn");
  if(n.length<8){err.textContent="Password baru minimal 8 karakter.";return}
  if(n!==n2){err.textContent="Ulangi password baru dengan isi yang sama.";return}
  btn.disabled=true;
  try{await run("changePassword",[c,n]);forcedPw=false;dlg.close();toast("Password berhasil diganti")}
  catch(e){err.textContent=e.message;btn.disabled=false}
}
