/* Reaksi klik tombol & perubahan isian */
"use strict";

/* ================= Event ================= */
document.addEventListener("keydown",function(ev){if(ev.key==="Enter"&&ev.target&&ev.target.id==="ul-pw"){ev.preventDefault();submitUnlock()}});
document.addEventListener("click",function(ev){
  var sl=ev.target.closest&&ev.target.closest('.settings a.mi');
  if(sl&&!unlocked()){ev.preventDefault();ev.stopPropagation();requireUnlock(function(){ui.menu=true;render();toast("Terbuka. Klik Google Sheets sekali lagi.")});return}
  var lb=ev.target.closest&&ev.target.closest("[data-lang]");
  if(lb){ev.preventDefault();ui.menu=false;setLang(lb.dataset.lang);if(me)render();else renderLogin();return}
  if(ui.menu&&!(ev.target.closest&&ev.target.closest(".settings"))){ui.menu=false;document.body.classList.remove("menu-open");var mm=document.querySelector(".settings .menu");if(mm)mm.remove();var sb=document.querySelector('[data-act="settings"]');if(sb)sb.setAttribute("aria-expanded","false")}
},true);
document.addEventListener("click",function(ev){
  var t=ev.target.closest("[data-sort],[data-act],[data-tab],[data-emp],[data-edit-emp],[data-edit-leave],[data-del-leave],[data-del-hol],[data-edit-user],[data-cancel-my],[data-decide],[data-dirview],[data-track],[data-libur-view],[data-cal-date],[data-grp],[data-emp-view],[data-rep-mode],[data-grpk],[data-gview],[data-gall],[data-paysub],[data-payedit],[data-payslip],[data-saledit],[data-otdel],[data-myslip],[data-module],[data-inkind],[data-iztype],[data-myiztype],[data-mykind],[data-mgrtab],[data-teamview],[data-attach],[data-sort-pos]");if(!t)return;
  if(t.dataset.sortPos){ui.sort[t.dataset.sortPos]={key:"posisi",dir:"asc"};render();return}
  if(t.dataset.attach){openAttachment(t.dataset.attach);return}
  if(t.dataset.mgrtab){ui.mgrTab=t.dataset.mgrtab;render();return}
  if(t.dataset.teamview){ui.teamView=t.dataset.teamview;render();return}
  if(t.dataset.mykind){if(kindOf(ui.myForm.type)!==t.dataset.mykind){var keep={start:ui.myForm.start,note:ui.myForm.note};ui.myForm=newMyForm(t.dataset.mykind);ui.myForm.start=keep.start;ui.myForm.end=keep.start;ui.myForm.note=keep.note}render();return}
  if(t.dataset.inkind){var dd=ui.draft||newDraft();if(kindOf(dd.type)!==t.dataset.inkind){ui.draft=newDraft(dd.empId,t.dataset.inkind)}render();return}
  if(t.dataset.iztype){ui.draft.type=t.dataset.iztype;if(isTime(ui.draft.type)){ui.draft.end=ui.draft.start;ui.draft.half=false;if(TYPES[ui.draft.type].time.detail&&!ui.draft.detail)ui.draft.detail=TYPES[ui.draft.type].time.detail[0]}render();return}
  if(t.dataset.myiztype){ui.myForm.type=t.dataset.myiztype;if(isTime(ui.myForm.type)){ui.myForm.end=ui.myForm.start;ui.myForm.half=false;if(TYPES[ui.myForm.type].time.detail&&!ui.myForm.detail)ui.myForm.detail=TYPES[ui.myForm.type].time.detail[0]}render();return}
  if(t.dataset.module){ui.module=t.dataset.module;ui.menu=false;render();return}
  if(t.dataset.paysub){ui.paySub=t.dataset.paysub;ui.payQ="";render();return}
  if(t.dataset.payedit){openPayManual(t.dataset.payedit);return}
  if(t.dataset.payslip){var ps=ui.pay.slips.find(function(x){return x.empId===t.dataset.payslip});if(ps)openSlip(ps);return}
  if(t.dataset.saledit){openSalaryForm(t.dataset.saledit);return}
  if(t.dataset.myslip){var ms=(ui.mySlips||[]).find(function(x){return x.period===t.dataset.myslip});if(ms)openSlip(ms);return}
  if(t.dataset.otdel){askConfirm({title:"Hapus lembur?",message:"Catatan lembur ini akan dihapus.",ok:"Hapus",danger:true}).then(function(ok){if(ok)payRun("deleteOvertime",[t.dataset.otdel,payPeriod()],"Lembur dihapus").catch(function(){})});return}
  if(t.dataset.grpk){var gk=t.dataset.grpk,gd=t.dataset.grpd,wasOpen=t.getAttribute("aria-expanded")==="true";if(!ui.grp)ui.grp={};if(!ui.grp[gk])ui.grp[gk]={};
    if(ui.grpBusy)return;
    if(!wasOpen){ui.grp[gk][gd]=true;ui.grpAnim=gk+"|"+gd;render();ui.grpAnim=null;return}
    grpCollapse(t,gk+"|"+gd,function(){ui.grp[gk][gd]=false;render()});return}
  if(t.dataset.gview){var gv=t.dataset.gview.split(":");if(!ui.gview)ui.gview={};ui.gview[gv[0]]=gv[1];render();return}
  if(t.dataset.gall){var ga=t.dataset.gall.split(":");if(!ui.grp)ui.grp={};
    var applyAll=function(){ui.grp[ga[0]]={};depts().concat(["(Tanpa divisi)"]).forEach(function(d){ui.grp[ga[0]][d]=ga[1]==="open"})};
    if(ga[1]==="open"){applyAll();ui.grpAnim="*"+ga[0];render();ui.grpAnim=null;return}
    grpCollapse(null,"*"+ga[0],function(){applyAll();render()});return}
  if(t.dataset.repMode){ui.rep.mode=t.dataset.repMode;render();return}
  if(t.dataset.grp){if(!ui.openDept)ui.openDept={};ui.openDept[t.dataset.grp]=!ui.openDept[t.dataset.grp];render();return}
  if(t.dataset.empView){ui.empView=t.dataset.empView;render();return}
  if(t.dataset.liburView){ui.liburView=t.dataset.liburView;render();return}
  if(t.dataset.calDate){var cd=t.dataset.calDate,ch=state.holidays.find(function(x){return x.date===cd});
    if(ch){toast(fDate(cd)+": "+ch.name);return}
    if(!canWrite())return;
    var hd=document.getElementById("h-date"),hn=document.getElementById("h-name");
    if(hd){hd.value=cd;hd.scrollIntoView({behavior:"smooth",block:"center"});if(hn)setTimeout(function(){hn.focus()},350);toast(fDate(cd)+" dipilih. Isi keterangan, lalu klik Tambah manual.")}
    return}
  if(t.dataset.track){openTrack(t.dataset.track);return}
  if(t.dataset.dirview){ui.dirView=t.dataset.dirview;render();return}
  if(t.dataset.cancelMy){var ml=state.leaves.find(function(x){return x.id===t.dataset.cancelMy});if(!ml)return;
    askConfirm({title:"Batalkan pengajuan?",message:TYPES[ml.type].label+", "+fRange(ml.start,ml.end),ok:"Batalkan pengajuan",cancel:"Kembali",danger:true}).then(function(ok){if(ok)run("cancelMyLeave",[ml.id],"Pengajuan dibatalkan").catch(function(x){toast(x.message)})});return}
  if(t.dataset.decide&&dlg.open&&dlg.contains(t))dlg.close();
  if(t.dataset.decide){var dl2=state.leaves.concat(state.team?state.team.leaves:[]).find(function(x){return x.id===t.dataset.id});if(!dl2)return;
    var appr=t.dataset.decide==="approved",info=empName(dl2.empId)+" – "+TYPES[dl2.type].label+", "+whenText(dl2)+(isTime(dl2.type)?"":" ("+fNum(dl2.days)+" hari)")+(dl2.note?"\n\nKeterangan: "+dl2.note:"");
    askConfirm(appr?{title:"Setujui pengajuan?",message:info,ok:"Setujui"}:{title:"Tolak pengajuan?",message:info,input:"Alasan penolakan (terlihat oleh karyawan)",inputRequired:true,ok:"Tolak",danger:true})
      .then(function(res){if(!res)return;run("decideLeave",[dl2.id,t.dataset.decide,appr?"":String(res).trim()],appr?"Pengajuan disetujui":"Pengajuan ditolak").catch(function(x){toast(x.message)})});return}
  if(t.dataset.sort){var sp=t.dataset.sort.split(":"),cur=ui.sort[sp[0]];if(cur.key===sp[1])cur.dir=cur.dir==="asc"?"desc":"asc";else{cur.key=sp[1];cur.dir="asc"}render();return}
  if(t.dataset.tab){ui.tab=t.dataset.tab;if(ui.tab!=="input"&&ui.editId){ui.editId=null;ui.draft=null}render();return}
  if(t.dataset.emp){openEmpDetail(t.dataset.emp);return}
  if(t.dataset.editEmp){openEmpForm(t.dataset.editEmp);return}
  if(t.dataset.editUser){openUserForm(t.dataset.editUser);return}
  if(t.dataset.editLeave){var l=state.leaves.find(function(x){return x.id===t.dataset.editLeave});if(!l)return;
    ui.editId=l.id;ui.draft={empId:l.empId,type:l.type,submitted:l.submitted,start:l.start,end:l.end,days:String(l.days),half:+l.days===0.5&&l.start===l.end,status:l.status,origStatus:l.status,approver:l.approver||"",approvedAt:l.approvedAt||todayIso(),note:l.note||"",t1:l.t1||"",t2:l.t2||"",detail:l.detail||"",attachId:l.attach||"",attachLeave:l.id,attach:"",removeAttach:false};
    ui.tab="input";render();return}
  if(t.dataset.delLeave){var dl=state.leaves.find(function(x){return x.id===t.dataset.delLeave});if(!dl)return;
    askConfirm({title:"Hapus data cuti?",message:empName(dl.empId)+" ("+fRange(dl.start,dl.end)+")\n\nSaldo karyawan akan dihitung ulang.",ok:"Hapus",danger:true}).then(function(ok){if(ok)run("deleteLeave",[dl.id],"Data cuti dihapus").catch(function(x){toast(x.message)})});return}
  if(t.dataset.delHol){var h=state.holidays.find(function(x){return x.date===t.dataset.delHol});if(!h)return;
    askConfirm({title:"Hapus hari libur?",message:h.name+" ("+fDate(h.date)+")",ok:"Hapus",danger:true}).then(function(ok){if(ok)run("deleteHoliday",[h.date],"Hari libur dihapus").catch(function(x){toast(x.message)})});return}
  switch(t.dataset.act){
    case "close":if(!forcedPw)dlg.close();break;
    case "logout":doLogout();break;
    case "pay-calc":payRun("calcPayroll",[payPeriod()],"Gaji dihitung").catch(function(){});break;
    case "pay-lock":askConfirm({title:"Kunci periode "+periodLabel(payPeriod())+"?",message:"Setelah dikunci, gaji tidak bisa dihitung ulang dan slip bisa dilihat karyawan.",ok:"Kunci"}).then(function(ok){if(ok)payRun("lockPayroll",[payPeriod()],"Periode dikunci").catch(function(){})});break;
    case "pay-unlock":askConfirm({title:"Buka kunci periode?",message:"Slip periode ini tidak tampil lagi di halaman karyawan sampai dikunci kembali.",ok:"Buka kunci",danger:true}).then(function(ok){if(ok)payRun("unlockPayroll",[payPeriod()],"Kunci dibuka").catch(function(){})});break;
    case "pay-print":window.print();break;
    case "slip-print":printSlip();break;
    case "pay-send":askConfirm({title:"Kirim slip gaji?",message:"Slip dikirim ke email setiap karyawan yang akunnya punya alamat email.",ok:"Kirim"}).then(function(ok){if(!ok)return;setBusy(true);call("sendSlips",token,payPeriod()).then(function(r){toast(r.sent+" slip terkirim"+(r.skipped.length?", "+r.skipped.length+" dilewati (belum ada email)":""),true)}).catch(function(e){toast(e.message)}).then(function(){setBusy(false)})});break;
    case "ot-add":openOtForm(undefined);break;
    case "ot-save":(function(){var g=function(id){return document.getElementById(id).value},err=document.getElementById("ot-err");
      if(!g("ot-emp")){err.textContent="Pilih karyawan.";return}
      if(String(g("ot-date")).slice(0,7)!==payPeriod()){err.textContent="Tanggal lembur harus di periode "+periodLabel(payPeriod())+".";return}
      payRun("saveOvertime",[{period:payPeriod(),empId:g("ot-emp"),date:g("ot-date"),hours:String(g("ot-h")).replace(",","."),note:g("ot-note")}],"Lembur disimpan").then(function(){dlg.close()}).catch(function(e){err.textContent=e.message})})();break;
    case "sal-save":(function(){var g=function(id){return document.getElementById(id).value},c=function(id){return document.getElementById(id).checked},err=document.getElementById("sl-err");
      payRun("saveSalary",[{period:payPeriod(),empId:t.dataset.empId,gp:g("sl-gp"),tt:g("sl-tt"),ttt:g("sl-ttt"),ptkp:g("sl-ptkp"),bank:g("sl-bank"),rek:g("sl-rek"),npwp:c("sl-npwp"),kes:c("sl-kes"),tk:c("sl-tk")}],"Data gaji disimpan").then(function(){dlg.close()}).catch(function(e){err.textContent=e.message})})();break;
    case "paym-save":(function(){var g=function(id){return document.getElementById(id).value},err=document.getElementById("pm-err");
      payRun("savePayrollManual",[payPeriod(),t.dataset.empId,{tunjLain:g("pm-tl"),potLain:g("pm-pl"),alpha:g("pm-al"),note:g("pm-note")}],"Gaji dihitung ulang").then(function(){dlg.close()}).catch(function(e){err.textContent=e.message})})();break;
    case "payset-save":(function(){var o={period:payPeriod(),PPH_METODE:document.getElementById("ps-PPH_METODE").value};
      Object.keys(PAY_SET_LABEL).forEach(function(k){o[k]=String(document.getElementById("ps-"+k).value).replace(/\./g,"").replace(",",".")});
      payRun("savePaySettings",[o],"Pengaturan disimpan. Klik Hitung ulang agar berlaku.").catch(function(e){document.getElementById("ps-err").textContent=e.message})})();break;
    case "rep-print":window.print();break;
    case "rep-email":sendReportEmail();break;
    case "grp-all-open":ui.openDept={};state.employees.forEach(function(e){ui.openDept[e.dept||"(Tanpa divisi)"]=true});render();break;
    case "grp-all-close":ui.openDept={};render();break;
    case "alert-close":ui.alertSeen=pendingForMe().length;var ab=document.getElementById("alert-pop");if(ab)ab.remove();break;
    case "alert-go":ui.alertSeen=pendingForMe().length;var ab2=document.getElementById("alert-pop");if(ab2)ab2.remove();
      if(me.role==="director"){ui.dirView="need"}else if(me.role==="manager"){ui.mgrTab="team";ui.teamView="need"}else{var pl=pendingForMe();ui.tab="riwayat";ui.fStatus="pending";ui.fType="";ui.q="";ui.dept="";
        if(pl.length&&!pl.some(function(l){return String(l.start).slice(0,4)===String(ui.year)}))ui.year=+String(pl[0].start).slice(0,4)}
      render();break;
    case "my-new-izin":ui.myForm=newMyForm("izin");ui.myFormEnter=true;render();break;
    case "my-new":ui.myForm=newMyForm();ui.myFormEnter=true;render();var mt=document.getElementById("m-type");if(mt)mt.focus();break;
    case "my-cancel-form":ui.myForm=null;render();break;
    case "my-submit":submitMyLeave();break;
    case "password":ui.menu=false;if(me&&me.role==="it")requireUnlock(function(){render();openPassword(false)});break;
    case "settings":ui.menu=!ui.menu;render();break;
    case "attach-clear":(function(){var ao=t.dataset.px==="f"?ui.draft:ui.myForm;if(!ao)return;ao.attach="";if(ao.attachId)ao.removeAttach=true;render()})();break;
    case "go-payroll":ui.menu=false;requireUnlock(function(){ui.module="gaji";ui.paySub="proses";render()});break;
    case "go-cuti":ui.menu=false;ui.module="cuti";render();break;
    case "go-users":ui.menu=false;requireUnlock(function(){ui.module="cuti";ui.tab="pengguna";render();toast("Pengaturan terbuka selama 10 menit")});break;
    case "ul-ok":submitUnlock();break;
    case "ul-cancel":ui.afterUnlock=null;cdlg.close();break;
    case "refresh":ui.pay=null;ui.mySlips=undefined;refresh(false);break;
    case "new-leave":ui.editId=null;ui.draft=newDraft();ui.pickDept="";ui.tab="input";render();break;
    case "rw-export":exportRiwayat();break;
    case "new-izin":ui.editId=null;ui.draft=newDraft("","izin");ui.pickDept="";ui.tab="input";render();break;
    case "leave-for":dlg.close();ui.editId=null;ui.draft=newDraft(t.dataset.id);ui.tab="input";render();break;
    case "go-karyawan":ui.tab="karyawan";render();break;
    case "go-pending":ui.tab="riwayat";ui.fStatus="pending";ui.fType="";render();break;
    case "go-used":ui.tab="riwayat";ui.fStatus="approved";ui.fType="quota";ui.q="";ui.dept="";render();break;
    case "clear-filters":ui.fStatus="";ui.fType="";ui.dept="";ui.q="";render();break;
    case "toggle-low":ui.lowOnly=!ui.lowOnly;render();break;
    case "reset-form":ui.draft=newDraft();render();break;
    case "unmark":ui.marks[t.dataset.t]={};render();break;
    case "del-marks":delMarks(t.dataset.t);break;
    case "cancel-edit":ui.editId=null;ui.draft=null;ui.tab="riwayat";render();break;
    case "save-leave":saveLeave();break;
    case "add-emp":openEmpForm(null);break;
    case "save-emp":saveEmp();break;
    case "del-emp":deleteEmp();break;
    case "paste-emp":openPaste();break;
    case "do-paste":doPaste();break;
    case "add-hol":addHoliday();break;
    case "fetch-hol":fetchHol();break;
    case "save-hol-picked":saveHolPicked();break;
    case "add-user":openUserForm(null);break;
    case "save-user":saveUser();break;
    case "del-user":deleteUser();break;
    case "open-clear":openClear();break;
    case "do-clear":doClear();break;
    case "load-sample":askConfirm({title:"Isi data contoh?",message:"Aplikasi akan diisi 13 karyawan dan 28 data cuti contoh. Data contoh bisa dihapus kapan saja.",ok:"Isi data contoh"}).then(function(ok){if(ok)run("loadSample",[],"Data contoh siap dicoba").then(function(){ui.year=2026;ui.tab="saldo";render()}).catch(function(x){toast(x.message)})});break;
    case "clear-sample":askConfirm({title:"Hapus data contoh?",message:"Semua data contoh dihapus. Data yang Anda input sendiri tidak ikut terhapus.",ok:"Hapus",danger:true}).then(function(ok){if(ok)run("clearSample",[],"Data contoh dihapus").catch(function(x){toast(x.message)})});break;
  }
});
document.addEventListener("submit",function(e){
  e.preventDefault();
  if(e.target.id==="login-form")doLogin();
  else if(e.target.id==="pw-form")savePassword();
});
dlg.addEventListener("cancel",function(e){if(forcedPw)e.preventDefault()});
dlg.addEventListener("click",function(e){if(e.target===dlg&&!forcedPw)dlg.close()});
function onField(ev){
  var t=ev.target;
  if(t.dataset&&t.dataset.f&&ui.draft){
    var f=t.dataset.f;ui.draft[f]=t.type==="checkbox"?t.checked:t.value;
    if(f==="start"&&validIso(t.value)&&(!validIso(ui.draft.end)||ui.draft.end<t.value)){ui.draft.end=t.value;var en=document.getElementById("f-end");if(en)en.value=t.value}
    updateCalc();return;
  }
  if(t.id==="u-role"||t.id==="u-emp"){toggleEmpField();return}
  if(t.dataset&&t.dataset.attachPx){if(ev.type!=="change")return;var ao=t.dataset.attachPx==="f"?ui.draft:ui.myForm,af=t.files&&t.files[0];if(!ao||!af)return;
    setBusy(true);compressImage(af).then(function(d){ao.attach=d;ao.removeAttach=false;render()}).catch(function(e){t.value="";toast(e.message)}).then(function(){setBusy(false)});return}
  if(t.dataset&&t.dataset.pickDept){if(ev.type!=="change")return;ui.pickDept=t.value;
    if(t.id==="f-pdept"&&ui.draft&&ui.draft.empId){var pe=emp(ui.draft.empId);if(pe&&t.value&&(pe.dept||"(Tanpa divisi)")!==t.value)ui.draft.empId=""}
    if(t.id==="ot-pdept"){var oe=document.getElementById("ot-emp");openOtForm(oe?oe.value:"");return}
    render();return}
  if(t.dataset&&t.dataset.m&&ui.myForm){var mf=t.dataset.m;ui.myForm[mf]=t.type==="checkbox"?t.checked:t.value;
    if(mf==="start"&&validIso(t.value)&&(!validIso(ui.myForm.end)||ui.myForm.end<t.value)){ui.myForm.end=t.value;var me2=document.getElementById("m-end");if(me2)me2.value=t.value}
    if(mf==="note"){var cc=document.getElementById("m-note-count"),ln=t.value.trim().length;if(cc){cc.textContent=ln+" karakter"+(ln<15?" (minimal 15)":"");cc.style.color=ln<15?"var(--red)":""}}
    updateMyCalc();return}
  if(ev.type==="change"&&t.dataset&&t.dataset.mark&&t.dataset.markT){var mm=mk(t.dataset.markT);if(t.checked)mm[t.dataset.mark]=1;else delete mm[t.dataset.mark];render();return}
  if(ev.type==="change"&&t.dataset&&t.dataset.markall){var tt=t.dataset.markall,m2=mk(tt);[].slice.call(document.querySelectorAll('[data-mark-t="'+tt+'"]')).forEach(function(c){if(c.disabled)return;if(t.checked)m2[c.dataset.mark]=1;else delete m2[c.dataset.mark]});render();return}
  if(t.id==="p-text"){pastePreview();return}
  if(t.id==="p-file"){if(ev.type!=="change")return;var pf=t.files&&t.files[0];if(!pf)return;setBusy(true);
    readExcelFile(pf).then(function(txt){document.getElementById("p-text").value=txt;pastePreview()}).catch(function(e){toast("File tidak bisa dibaca: "+(e.message||e))}).then(function(){setBusy(false)});return}
  if(ev.type==="input"&&t.id==="q"){ui.q=t.value;render();return}
  if(ev.type==="input"&&t.id==="kq"){ui.kq=t.value;render();return}
  if(ev.type==="input"&&t.id==="rep-q"){ui.rep.q=t.value;render();return}
  if(ev.type==="input"&&t.id==="pay-q"){ui.payQ=t.value;render();return}
  if(ev.type==="change"){
    if(t.id==="year"||t.id==="year-m"){ui.year=+t.value;ui.menu=false;render()}
    else if(t.id==="dept"){ui.dept=t.value;render()}
    else if(t.id==="fstatus"){ui.fStatus=t.value;render()}
    else if(t.id==="ftype"){ui.fType=t.value;render()}
    else if(t.id==="rep-month"){ui.rep.month=+t.value;render()}
    else if(t.id==="pay-month"){ui.payMonth=+t.value;render()}
    else if(t.id==="rep-dept"){ui.rep.dept=t.value;render()}
  }
}
document.addEventListener("input",onField);
document.addEventListener("change",onField);
/* Ambil data terbaru otomatis tiap 2 menit saat tidak sedang mengisi formulir */
setInterval(function(){if(me&&!dlg.open&&!ui.myForm&&ui.tab!=="input"&&document.visibilityState==="visible"&&!ui.busy)refresh(true)},120000);
