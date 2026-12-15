/* Menu atas, link email, kunci Pengaturan, pengingat, jam */
"use strict";

/* ================= Tampilan umum ================= */
function yearOptions(){
  var years={};years[todayIso().slice(0,4)]=1;years[+todayIso().slice(0,4)+1]=1;
  state.leaves.forEach(function(l){if(l.start)years[String(l.start).slice(0,4)]=1});
  return Object.keys(years).sort().reverse();
}
/* Penggajian sementara disembunyikan dari baris atas; dibuka lewat ⚙ Pengaturan (Administrator / IT). Ubah ke true untuk menampilkan lagi. */
var SHOW_PAYROLL_SWITCH=false;
function inPay(){return me&&(me.role==="payroll"||(me.role==="it"&&ui.module==="gaji"))}
function topbar(){
  var ys=yearOptions(),staff=isStaff(me.role)||me.role==="director";
  return '<header class="bar"><div class="wrap">'+
    '<div class="brand"><span class="brand-logo" role="img" aria-label="Woori Consulting"></span><span class="brand-sub">HR System</span></div>'+
    (SHOW_PAYROLL_SWITCH&&me.role==="it"?'<div class="seg mod-switch" role="group" aria-label="Modul"><button data-module="cuti" aria-pressed="'+(!inPay())+'">Cuti &amp; Izin</button><button data-module="gaji" aria-pressed="'+inPay()+'">Penggajian</button></div>':'')+
    '<div class="bar-right">'+
      '<span class="who hide-m">'+esc(me.name||me.username)+'</span><span class="role hide-m'+(staff?" user":"")+'">'+ROLE[me.role]+'</span>'+
      '<label for="year" class="hide-m">Tahun</label><select id="year" class="hide-m">'+ys.map(function(y){return '<option value="'+y+'"'+(String(ui.year)===y?" selected":"")+'>'+y+'</option>'}).join("")+'</select>'+
      '<button class="icon-btn" data-act="refresh" title="Ambil data terbaru" aria-label="Muat ulang"><span class="ic only-m" aria-hidden="true">⟳</span><span class="tx">Muat ulang</span></button>'+
      '<div class="settings"><button class="icon-btn" data-act="settings" aria-haspopup="menu" aria-expanded="'+(!!ui.menu)+'" aria-label="Menu"><span class="ic-m only-m" aria-hidden="true">☰</span><span class="hide-m">⚙ <span>Pengaturan</span></span></button>'+
      (ui.menu?'<div class="menu" role="menu">'+
        '<div class="mi-user only-m"><b>'+esc(me.name||me.username)+'</b><span>'+ROLE[me.role]+'</span></div>'+
        '<div class="mi-year only-m"><label for="year-m">Tahun</label><select id="year-m">'+ys.map(function(y){return '<option value="'+y+'"'+(String(ui.year)===y?" selected":"")+'>'+y+'</option>'}).join("")+'</select></div>'+
        '<div class="mi-sep only-m"></div>'+
        (canWrite()?'<button class="mi'+(unlocked()?'':' locked')+'" role="menuitem" data-act="go-users">Pengguna</button>':'')+
        (me.role==="it"&&sheetUrl?'<a class="mi'+(unlocked()?'':' locked')+'" role="menuitem" href="'+esc(sheetUrl)+'" target="_blank" rel="noopener" title="Buka spreadsheet database (perlu akses ke file)">Google Sheets</a>':'')+
        (me.role==="it"?'<button class="mi'+(unlocked()?'':' locked')+'" role="menuitem" data-act="password">Ganti password</button>':'')+
        (me.role==="it"&&!SHOW_PAYROLL_SWITCH?(inPay()?'<button class="mi" role="menuitem" data-act="go-cuti">← Kembali ke Cuti &amp; Izin</button>':'<button class="mi'+(unlocked()?'':' locked')+'" role="menuitem" data-act="go-payroll">Penggajian <span class="mi-tag">beta</span></button>'):'')+
        (canWrite()||me.role==="it"?'<div class="mi-sep"></div>':'')+
        '<div class="mi-label">Bahasa</div>'+
        '<button class="mi" role="menuitemradio" data-lang="id" aria-checked="'+(LANG==="id")+'">Bahasa Indonesia</button>'+
        '<button class="mi" role="menuitemradio" data-lang="ko" aria-checked="'+(LANG==="ko")+'">한국어</button>'+
      '<div class="mi-sep only-m"></div><button class="mi mi-out only-m" role="menuitem" data-act="logout">Keluar</button>'+'</div>':'')+'</div>'+
      '<button class="icon-btn hide-m" data-act="logout">Keluar</button>'+
    '</div></div></header>';
}
function banner(){
  if(!canWrite()||!hasSample())return "";
  return '<div class="banner" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span>Aplikasi sedang berisi <b>data contoh</b> untuk dicoba. '+(me.role==="it"?'Hapus data contoh sebelum mulai memakai data karyawan sungguhan.</span><button class="btn btn-sm" data-act="clear-sample">Hapus data contoh</button>':'Minta Administrator / IT menghapusnya sebelum memakai data sungguhan.</span>')+'</div>';
}
function tabsHTML(){
  var t=[{id:"saldo",l:"Saldo karyawan"},{id:"input",l:ui.editId?"Ubah pengajuan":"Input pengajuan"},{id:"riwayat",l:"Riwayat pengajuan"},{id:"laporan",l:"Laporan"},{id:"karyawan",l:"Data karyawan"},{id:"libur",l:"Hari libur"}];
  if(inPay()){var sub=ui.paySub||"proses";
    return '<div class="tabs" role="tablist">'+PAY_SUBS.map(function(x){return '<button class="tab" role="tab" data-paysub="'+x[0]+'" aria-selected="'+(sub===x[0])+'">'+x[1]+'</button>'}).join("")+clockHTML()+'</div>'}
  var pn=pendingForMe().length;
  return '<div class="tabs" role="tablist">'+t.map(function(x){return '<button class="tab" role="tab" data-tab="'+x.id+'" aria-selected="'+(ui.tab===x.id)+'">'+x.l+(x.id==="riwayat"&&pn?'<span class="tab-badge" title="'+pn+' pengajuan menunggu keputusan">'+pn+'</span>':'')+'</button>'}).join("")+clockHTML()+'</div>';
}
/* Menu Pengaturan selalu muat di layar (di HP tombolnya bisa berada di kiri) */
function fitMenu(){
  var m=document.querySelector(".settings .menu");if(!m)return;
  m.style.left="";m.style.right="";
  var r=m.getBoundingClientRect(),vw=document.documentElement.clientWidth;
  if(r.left<8){m.style.right="auto";m.style.left="0"}
  r=m.getBoundingClientRect();
  if(r.right>vw-8){m.style.left="auto";m.style.right="0"}
}
window.addEventListener("resize",function(){fitMenu()});
/* ---- Link dari email (#req-ID): buka langsung detail pengajuan setelah login ---- */
var DEEP_KEY="woori_deep_req";
function captureDeepLink(){
  var take=function(h){var m=String(h||"").match(/^#?req-(.+)$/);if(m){try{sessionStorage.setItem(DEEP_KEY,decodeURIComponent(m[1]))}catch(e){}}};
  try{take(location.hash)}catch(e){}
  try{if(window.google&&google.script&&google.script.url)google.script.url.getLocation(function(loc){take(loc&&loc.hash)})}catch(e){}
}
function handleDeepLink(){
  var id=null;try{id=sessionStorage.getItem(DEEP_KEY)}catch(e){}
  if(!id||!me)return;
  try{sessionStorage.removeItem(DEEP_KEY)}catch(e){}
  try{if(location.hash&&history.replaceState)history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  var l=state.leaves.concat(state.team?state.team.leaves:[]).find(function(x){return x.id===id});
  if(!l){toast("Pengajuan dari email tidak ditemukan atau bukan wewenang akun ini.");return}
  ui.year=+String(l.start).slice(0,4)||ui.year;
  if(me.role==="manager"&&l.empId!==me.empId){ui.mgrTab="team";ui.teamView=l.status==="pending_mgr"?"need":"all"}
  else if(me.role==="director")ui.dirView=l.status==="pending_dir"?"need":"all";
  else if(me.role==="it"||me.role==="hrd"){ui.module="cuti";ui.tab="riwayat"}
  ui.alertSeen=pendingForMe().length;var apop=document.getElementById("alert-pop");if(apop)apop.remove();   // pengingat tidak perlu: pengajuannya langsung dibuka
  render();setTimeout(function(){var ap2=document.getElementById("alert-pop");if(ap2)ap2.remove();openTrack(id)},250);
}
captureDeepLink();
window.addEventListener("hashchange",function(){captureDeepLink();handleDeepLink()});
/* ---- Kunci menu Pengaturan: perlu password akun yang sedang login ---- */
function unlocked(){return Date.now()<(ui.elevUntil||0)}
function requireUnlock(next){
  if(unlocked()){next();return}
  ui.menu=false;render();
  cdlg.innerHTML='<div class="dlg-body" style="padding-top:22px"><h2 id="cdlg-title" style="font-size:18px;font-weight:700;margin-bottom:8px">🔒 Masukkan password</h2>'+
    '<p class="sub" style="margin:0 0 14px">Pengaturan akun dilindungi. Masukkan password akun Anda (<b>'+esc(me.username)+'</b>). Setelah benar, pengaturan terbuka selama 10 menit.</p>'+
    '<div class="field"><label for="ul-pw">Password</label><input id="ul-pw" type="password" autocomplete="current-password"></div>'+
    '<div class="err" id="ul-err" role="alert"></div><div class="form-actions"><button class="btn" data-act="ul-cancel">Batal</button><button class="btn btn-primary" data-act="ul-ok">Buka</button></div></div>';
  ui.afterUnlock=next;cdlg.showModal();setTimeout(function(){var f=document.getElementById("ul-pw");if(f)f.focus()},50);
}
async function submitUnlock(){
  var f=document.getElementById("ul-pw"),err=document.getElementById("ul-err"),b=cdlg.querySelector('[data-act="ul-ok"]');
  if(!f.value){err.textContent="Isi password.";f.focus();return}
  b.disabled=true;b.textContent="Memeriksa...";
  try{var r=await call("unlockSettings",token,f.value);ui.elevUntil=Date.now()+(r.minutes||10)*60000-5000;cdlg.close();var n=ui.afterUnlock;ui.afterUnlock=null;if(n)n()}
  catch(e){err.textContent=e.message;f.value="";f.focus();b.disabled=false;b.textContent="Buka"}
}
/* ---- Animasi tutup grup divisi: baris memudar, panah berputar balik, lalu tampilan diperbarui ---- */
function grpCollapse(btn,gid,done){
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rows=[].slice.call(document.querySelectorAll("tr[data-grpof]")).filter(function(r){var g=r.getAttribute("data-grpof");return gid.charAt(0)==="*"?g.indexOf(gid.slice(1)+"|")===0:g===gid});
  if(reduce||!rows.length){done();return}
  ui.grpBusy=true;
  var btns=btn?[btn]:[].slice.call(document.querySelectorAll('.grp-btn[data-grpk="'+gid.slice(1)+'"][aria-expanded="true"]'));
  btns.forEach(function(b){b.setAttribute("aria-expanded","false")});
  var n=Math.min(rows.length,14);
  rows.forEach(function(r,i){r.style.setProperty("--go",(Math.min(n-1,rows.length-1-i)*14)+"ms");r.classList.add("grp-out")});
  setTimeout(function(){ui.grpBusy=false;done()},170+n*14);
}
/* ---- Pengajuan yang menunggu keputusan akun yang login ---- */
function pendingForMe(){
  if(!me)return [];
  if(me.role==="manager")return (state.team?state.team.leaves:[]).filter(function(l){return l.status==="pending_mgr"});
  if(me.role==="director")return state.leaves.filter(function(l){return l.status==="pending_dir"});
  if(me.role==="it"||me.role==="hrd")return state.leaves.filter(function(l){return l.status==="pending"});
  return [];
}
function updateAlert(){
  var box=document.getElementById("alert-pop"),list=pendingForMe(),n=list.length;
  if(!me||!n){if(box)box.remove();ui.alertSeen=n;return}
  if(n<(ui.alertSeen||0))ui.alertSeen=n;
  if(n<=(ui.alertSeen||0)){if(box&&n!==+box.dataset.n)box.remove();return}
  if(box&&+box.dataset.n===n)return;
  if(box)box.remove();
  var names=list.slice(0,3).map(function(l){return empName(l.empId)}).join(", ")+(n>3?" dan "+(n-3)+" lainnya":"");
  box=document.createElement("div");box.className="alert-pop";box.id="alert-pop";box.dataset.n=n;box.setAttribute("role","alert");
  box.innerHTML='<div class="ico" aria-hidden="true">!</div><div><b>'+n+' pengajuan perlu ditindaklanjuti</b><p>'+esc(names)+(me.role==="director"?' menunggu persetujuan Anda sebagai Director.':me.role==="manager"?' menunggu persetujuan Anda sebagai Manager.':' menunggu keputusan Admin HRD.')+'</p><button class="go" data-act="alert-go">Lihat sekarang</button></div><button class="cls" data-act="alert-close" aria-label="Tutup">×</button>';
  document.body.appendChild(box);
}
/* ---- Jam dan tanggal berjalan (sesuai jam perangkat) ---- */
function clockParts(){
  var d=new Date();
  var time=pad(d.getHours())+"."+pad(d.getMinutes())+"."+pad(d.getSeconds());
  var date=d.toLocaleDateString(LOCALE,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
  return {time:time,date:date};
}
/* Ukur tinggi bar atas agar menu tab bisa terkunci tepat di bawahnya */
function watchBar(){
  var b=document.querySelector(".bar");if(!b)return;
  var set=function(){document.documentElement.style.setProperty("--bar-h",b.offsetHeight+"px")};set();
  if(window.ResizeObserver){if(watchBar.ro)watchBar.ro.disconnect();watchBar.ro=new ResizeObserver(set);watchBar.ro.observe(b)}
  if(!watchBar.on){watchBar.on=1;var tick=0;window.addEventListener("scroll",function(){if(tick)return;tick=1;requestAnimationFrame(function(){tick=0;document.documentElement.classList.toggle("scrolled",window.scrollY>40)})},{passive:true})}
}
function clockHTML(){var c=clockParts();return '<div class="clock" id="clock" aria-live="off"><b id="clock-time">'+esc(c.time)+'</b><span id="clock-date">'+esc(c.date)+'</span></div>'}
setInterval(function(){
  if(me&&ui.tab==="pengguna"&&!unlocked()&&!(me.role==="payroll")&&!dlg.open){ui.tab="saldo";render();toast("Halaman Pengguna dikunci kembali")}
},5000);
setInterval(function(){var tEl=document.getElementById("clock-time");if(!tEl)return;var c=clockParts();tEl.textContent=c.time;var dEl=document.getElementById("clock-date");if(dEl&&dEl.textContent!==c.date)dEl.textContent=c.date},1000);
function versionWarn(){
  if(!ui.serverVersion||ui.serverVersion===CLIENT_VERSION)return "";
  return '<div class="banner warn"><b>Versi aplikasi tidak sinkron.</b> Tampilan: '+CLIENT_VERSION+', server: '+esc(ui.serverVersion)+'. Administrator perlu mengganti Kode.gs dan Index.html dengan file terbaru, lalu menerbitkan Versi baru.</div>';
}
function render(){
  if(!me){renderLogin();return}
  var a=document.activeElement,aid=a&&a.id,sel=null;
  try{if(a&&typeof a.selectionStart==="number")sel=[a.selectionStart,a.selectionEnd]}catch(e){}
  var viewKey=me.role+":"+(isStaff(me.role)?(me.role==="manager"?"m-"+(ui.mgrTab||"saya")+"-"+(ui.teamView||""):"saya"):me.role==="director"?"dir-"+(ui.dirView||"need"):inPay()?"gaji-"+(ui.paySub||"proses"):ui.tab);
  var changed=ui.lastView!==viewKey;ui.lastView=viewKey;
  if(isStaff(me.role)){
    var mt=me.role==="manager"?(ui.mgrTab||"saya"):"saya",np=me.role==="manager"?pendingForMe().length:0;
    var mtabs=me.role==="manager"?'<div class="tabs" role="tablist"><button class="tab" role="tab" data-mgrtab="saya" aria-selected="'+(mt==="saya")+'">Saldo saya</button><button class="tab" role="tab" data-mgrtab="team" aria-selected="'+(mt==="team")+'">Persetujuan tim'+(np?'<span class="tab-badge">'+np+'</span>':'')+'</button>'+clockHTML()+'</div>':'';
    app.innerHTML=topbar()+'<main><div class="wrap">'+versionWarn()+mtabs+'<div id="view">'+(mt==="team"?viewTeam():viewUser())+'</div></div></main>';if(ui.myForm&&mt!=="team")updateMyCalc();}
  else if(me.role==="director"){app.innerHTML=topbar()+'<main><div class="wrap">'+versionWarn()+'<div id="view">'+viewDirector()+'</div></div></main>';}
  else if(inPay()){app.innerHTML=topbar()+'<main><div class="wrap">'+versionWarn()+tabsHTML()+'<div id="view">'+viewGaji()+'</div></div></main>';
    if(changed){var st2=app.querySelector('.tab[aria-selected="true"]');if(st2)st2.classList.add("tab-enter")}}
  else{
    var v=ui.tab==="input"?viewInput():ui.tab==="riwayat"?viewRiwayat():ui.tab==="karyawan"?viewKaryawan():ui.tab==="libur"?viewLibur():ui.tab==="laporan"?viewLaporan():ui.tab==="pengguna"?viewPengguna():viewSaldo();
    app.innerHTML=topbar()+'<main><div class="wrap">'+versionWarn()+banner()+tabsHTML()+'<div id="view">'+v+'</div></div></main>';
    if(changed){var st=app.querySelector('.tab[aria-selected="true"]');if(st)st.classList.add("tab-enter")}
    if(ui.tab==="input")updateCalc();
  }
  if(changed){var vw=document.getElementById("view");if(vw){vw.classList.add("view-enter");setTimeout(function(){vw.classList.remove("view-enter")},700)}
    if(window.scrollY>140){try{window.scrollTo({top:0,behavior:"smooth"})}catch(e){window.scrollTo(0,0)}}}
  updateAlert();
  document.body.classList.toggle("menu-open",!!ui.menu);
  syncBusy();
  watchBar();
  fitMenu();if(ui.menu){requestAnimationFrame(fitMenu);setTimeout(fitMenu,60)}   // ulangi setelah teks diterjemahkan
  if(aid){var el=document.getElementById(aid);if(el&&el!==document.body){el.focus();if(sel)try{el.setSelectionRange(sel[0],sel[1])}catch(e){}}}
}
