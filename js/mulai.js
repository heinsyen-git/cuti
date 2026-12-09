/* Menjalankan aplikasi saat halaman dibuka */
"use strict";

/* ================= Mulai ================= */
(async function start(){
  if(!token){renderLogin();return}
  var snap=loadSnap();
  if(snap){   // tampil seketika dari data terakhir, lalu segarkan diam-diam
    try{apply(snap);ui.year=+todayIso().slice(0,4);render()}catch(e){snap=null}
    if(snap){try{setBusy(true);apply(await call("getData",token));render();if(me.mustChange)openPassword(true);else handleDeepLink();flushMailSoon()}
      catch(e){forceLogout(e.message==="Sesi berakhir."?"Sesi Anda sudah berakhir. Silakan masuk lagi.":"")}
      finally{setBusy(false)}
      return}
  }
  app.innerHTML='<div class="loading" role="status"><span class="woori-icon" aria-hidden="true"></span><span class="sr-only">Memuat data</span></div>';
  try{setBusy(true);apply(await call("getData",token));ui.year=+todayIso().slice(0,4);render();if(me.mustChange)openPassword(true);else handleDeepLink()}
  catch(e){forceLogout(e.message==="Sesi berakhir."?"Sesi Anda sudah berakhir. Silakan masuk lagi.":"")}
  finally{setBusy(false)}
})();
