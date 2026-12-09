/* Input cuti oleh admin, pemilih karyawan per divisi */
"use strict";

/* ================= Input cuti ================= */
function newDraft(empId,kind){return {empId:empId||"",type:kind==="izin"?"sakit":"tahunan",submitted:todayIso(),start:"",end:"",days:"",half:false,status:"approved",approver:"",approvedAt:todayIso(),note:"",t1:"",t2:"",detail:""}}
function viewInput(){
  if(!ui.draft)ui.draft=newDraft();
  var d=ui.draft,list=activeEmployees();
  if(d.empId&&!list.some(function(e){return e.id===d.empId})){var ex=emp(d.empId);if(ex)list=list.concat([ex])}
  if(!state.employees.length)return '<div class="list"><div class="empty"><b>Belum ada data karyawan.</b><br>Tambahkan karyawan dulu sebelum menginput cuti.<br><button class="btn btn-primary" data-act="go-karyawan">Tambah data karyawan</button></div></div>';
  var editing=!!ui.editId;
  var dk=kindOf(d.type),tm=isTime(d.type);
  return '<div class="page-head"><div><h1>'+(editing?"Ubah pengajuan":"Input pengajuan karyawan")+'</h1><p>Isi dari formulir atau pesan pengajuan karyawan. Pilih <b>Cuti</b> atau <b>Izin</b>; jumlah hari dan sisa saldo terhitung otomatis.</p></div></div>'+
  (editing?'':kindSeg(dk,"data-inkind"))+
  '<div class="layout-input"><section class="panel kind-panel kp-'+dk+'" aria-labelledby="f-title"><h2 id="f-title">Data pengajuan</h2><div class="grid2">'+
    empPickerHTML(list,d.empId,"f-emp",'data-f="empId"',"f-pdept")+
    (dk==="izin"?'<div class="field full"><label>Kategori izin</label>'+izGrid(d.type,"data-iztype")+'</div>':
      '<div class="field"><label for="f-type">Jenis cuti</label><select id="f-type" data-f="type">'+CUTI_TYPES.concat(d.type==="bersama"?["bersama"]:[]).map(function(k){return '<option value="'+k+'"'+(d.type===k?" selected":"")+'>'+TYPES[k].label+(TYPES[k].quota?' (memotong saldo)':'')+'</option>'}).join("")+'</select></div>')+
    '<div class="field"><label for="f-sub">Tanggal pengajuan</label><input type="date" id="f-sub" data-f="submitted" value="'+esc(d.submitted)+'"></div>'+
    (tm?timeFieldsHTML(d,"f","data-f"):
    '<div class="field"><label for="f-start">Tanggal mulai cuti</label><input type="date" id="f-start" data-f="start" value="'+esc(d.start)+'"></div>'+
    '<div class="field"><label for="f-end">Tanggal selesai cuti</label><input type="date" id="f-end" data-f="end" value="'+esc(d.end)+'"></div>'+
    '<div class="field"><label for="f-days">Jumlah hari kerja</label><input id="f-days" readonly tabindex="-1" style="background:var(--grey-soft);cursor:not-allowed" value="'+esc(daysText(d))+'" placeholder="Pilih tanggal dulu">'+
      '<label class="check" style="margin-top:4px;font-size:13px"><input type="checkbox" id="f-half" data-f="half"'+(d.half?" checked":"")+(d.start&&d.start===d.end?"":" disabled")+'> Setengah hari</label><span class="hint" id="f-half-hint">'+halfHint(d)+'</span><span class="hint">Jumlah hari terhitung otomatis dari tanggal (tanpa Sabtu, Minggu, dan hari libur).</span></div>')+
    '<div class="field"><label for="f-status">Status</label><select id="f-status" data-f="status">'+Object.keys(STATUS).map(function(k){return '<option value="'+k+'"'+(d.status===k?" selected":"")+'>'+STATUS[k].label+(k==="pending_mgr"?" (Manager divisi)":k==="pending_dir"?" (Director)":k==="pending"?" (Admin HRD)":"")+'</option>'}).join("")+'</select></div>'+
    '<div class="field"><label for="f-appr">Disetujui / diputuskan oleh</label><input id="f-appr" readonly tabindex="-1" style="background:var(--grey-soft);cursor:not-allowed" value="'+esc(apprDisplay(d))+'"><span class="hint">Terkunci, otomatis sesuai akun yang login.</span></div>'+
    '<div class="field"><label for="f-apprat">Tanggal keputusan</label><input type="date" id="f-apprat" data-f="approvedAt" value="'+esc(d.approvedAt)+'"></div>'+
    attachFieldHTML(d,"f")+
    '<div class="field full"><label for="f-note">Catatan (terlihat oleh karyawan)</label><textarea id="f-note" data-f="note" maxlength="1000" placeholder="Alasan cuti, pengganti selama cuti, atau alasan penolakan">'+esc(d.note)+'</textarea></div>'+
  '</div><div id="f-warn"></div><div class="err" id="f-err" role="alert"></div>'+
  '<div class="form-actions">'+(editing?'<button class="btn" data-act="cancel-edit">Batal</button>':'<button class="btn" data-act="reset-form">Kosongkan</button>')+
    '<button class="btn btn-primary" data-act="save-leave" id="f-save">'+(editing?"Simpan perubahan":dk==="izin"?"Simpan data izin":"Simpan data cuti")+'</button></div></section>'+
  '<aside class="panel side" id="side" aria-live="polite"></aside></div>';
}
/* Pilih karyawan per divisi: pilih Divisi dulu (opsional), lalu Karyawan dikelompokkan per divisi */
function empPickerHTML(list,cur,id,attr,deptId){
  var NONE="(Tanpa divisi)",ce=cur?list.find(function(e){return e.id===cur}):null;
  if(ui.pickDept===undefined||(ce&&ui.pickDept&&(ce.dept||NONE)!==ui.pickDept))ui.pickDept=ce?(ce.dept||NONE):"";
  var pd=ui.pickDept,groups={};
  list.forEach(function(e){var g=e.dept||NONE;(groups[g]=groups[g]||[]).push(e)});
  var names=Object.keys(groups).sort(function(a,b){return a===NONE?1:b===NONE?-1:a.localeCompare(b,"id")});
  if(pd&&!groups[pd]){pd=ui.pickDept=""}
  var shown=pd?names.filter(function(g){return g===pd}):names;
  var cnt=pd?groups[pd].length:list.length;
  return '<div class="field"><label for="'+deptId+'">Divisi</label><select id="'+deptId+'" data-pick-dept="1"><option value="">Semua divisi ('+list.length+')</option>'+
      names.map(function(g){return '<option value="'+esc(g)+'"'+(pd===g?" selected":"")+'>'+esc(g)+' ('+groups[g].length+')</option>'}).join("")+'</select></div>'+
    '<div class="field"><label for="'+id+'">Karyawan</label><select id="'+id+'" '+attr+'><option value="">Pilih karyawan ('+cnt+')</option>'+
      shown.map(function(g){var opts=groups[g].slice().sort(byPos).map(function(e){return '<option value="'+esc(e.id)+'"'+(cur===e.id?" selected":"")+'>'+esc(e.name)+(e.title?' · '+esc(e.title):'')+'</option>'}).join("");
        return pd?opts:'<optgroup label="'+esc(g)+'">'+opts+'</optgroup>'}).join("")+'</select></div>';
}

function apprDisplay(d){
  if(isPend(d.status))return "Belum diputuskan";
  if(ui.editId&&d.origStatus===d.status&&d.approver)return d.approver;
  return me.name||me.username;
}
function updateCalc(){
  var d=ui.draft;if(!d)return;
  var ap=document.getElementById("f-appr");if(ap)ap.value=apprDisplay(d);
  var daysEl=document.getElementById("f-days");
  d.days=String(calcDays(d)||"");if(daysEl)daysEl.value=daysText(d);
  var hcf=document.getElementById("f-half");if(hcf){hcf.disabled=!(d.start&&d.start===d.end);hcf.checked=!!d.half}
  var hhf=document.getElementById("f-half-hint");if(hhf){hhf.textContent=halfHint(d);hhf.style.color=d.start&&d.end&&d.start!==d.end?"var(--amber)":""}
  var side=document.getElementById("side"),warnEl=document.getElementById("f-warn");if(!side)return;
  var e=d.empId?emp(d.empId):null;
  if(!e){side.innerHTML='<h2>Saldo karyawan</h2><p class="sub">Pilih karyawan untuk melihat sisa saldonya.</p>';if(warnEl)warnEl.innerHTML="";return}
  var year=validIso(d.start)?+d.start.slice(0,4):ui.year,b=balanceOf(e,year,ui.editId),n=r1(d.days),t=TYPES[d.type];
  var counts=t&&t.quota&&d.status!=="rejected"&&n>0,after=r1(b.left-(counts?n:0));
  var recent=state.leaves.filter(function(l){return l.empId===e.id&&l.id!==ui.editId}).sort(function(a,b){return a.start<b.start?1:-1}).slice(0,4);
  side.innerHTML='<h2>'+esc(e.name)+'</h2><p class="sub">'+esc(e.title||"")+(e.dept?' · '+esc(e.dept):'')+'</p>'+
    '<div class="bal-big">'+fNum(b.left)+' <small>hari tersisa ('+year+')</small></div>'+
    '<dl class="kv"><dt>Kuota tahunan</dt><dd>'+fNum(b.quota)+'</dd>'+(b.opening?'<dt>Terpakai sebelum dicatat</dt><dd>'+neg(b.opening)+'</dd>':'')+
    '<dt>Cuti disetujui</dt><dd>'+neg(b.used)+'</dd><dt>Menunggu persetujuan</dt><dd>'+neg(b.pending)+'</dd>'+
    '<dt class="tot">Sisa saat ini</dt><dd class="tot">'+fNum(b.left)+'</dd></dl>'+
    (counts?'<div class="after'+(after<0?" bad":"")+'">Setelah data ini disimpan: <b>'+fNum(after)+' hari</b>'+(after<0?' (melebihi kuota)':'')+'</div>':
      (n>0&&t?'<div class="after">'+(d.status==="rejected"?"Status ditolak, saldo tidak berubah.":t.label+" tidak memotong saldo cuti tahunan.")+'</div>':''))+
    (recent.length?'<ul class="mini-list">'+recent.map(function(l){return '<li><span>'+whenText(l)+'<br><span style="color:var(--ink-2);font-size:12px">'+esc(TYPES[l.type].label)+', '+fNum(l.days)+' hari</span></span>'+chipL(l)+'</li>'}).join("")+'</ul>':'');
  var w="";
  if(validIso(d.start)&&validIso(d.end)&&d.end>=d.start){
    var clash=state.leaves.filter(function(l){return l.empId===e.id&&l.id!==ui.editId&&l.status!=="rejected"&&!(l.end<d.start||l.start>d.end)});
    if(clash.length)w+='<div class="warn">Perhatian: '+esc(e.name)+' sudah punya data cuti di tanggal yang beririsan ('+clash.map(function(l){return whenText(l)}).join(", ")+').</div>';
  }
  if(counts&&after<0)w+='<div class="warn bad">Saldo tidak cukup: sisa '+fNum(b.left)+' hari, diajukan '+fNum(n)+' hari. Bila disetujui, '+fNum(Math.min(n,-after))+' hari dihitung <b>Unpaid Leave</b> (potong gaji).</div>';
  if(warnEl)warnEl.innerHTML=w;
}
async function saveLeave(){
  var d=ui.draft,err=document.getElementById("f-err"),btn=document.getElementById("f-save");
  function fail(m){err.textContent=m}
  if(!d.empId)return fail("Pilih karyawan.");
  var tmS=isTime(d.type);if(tmS){d.end=d.start;var tc=timeCheck(d,false);if(tc)return fail(tc)}
  if(!validIso(d.start)||!validIso(d.end))return fail("Isi tanggal mulai dan tanggal selesai cuti.");
  if(d.end<d.start)return fail("Tanggal selesai tidak boleh sebelum tanggal mulai.");
  var n=tmS?0:r1(d.days);if(!tmS&&!(n>0))return fail("Jumlah hari kerja harus lebih dari 0.");
  if(!validIso(d.submitted))return fail("Isi tanggal pengajuan.");
  var e=emp(d.empId),t=TYPES[d.type],b=balanceOf(e,+d.start.slice(0,4),ui.editId);
  if(t.quota&&d.status!=="rejected"&&b.left-n<0&&!(await askConfirm({title:"Saldo tidak cukup",message:"Sisa cuti tahunan "+e.name+" tinggal "+fNum(b.left)+" hari, sedangkan yang diinput "+fNum(n)+" hari. Kelebihan "+fNum(Math.min(n,r1(n-b.left)))+" hari akan dihitung Unpaid Leave (potong gaji).\n\nTetap simpan?",ok:"Tetap simpan"})))return;
  var clash=!tmS&&state.leaves.some(function(l){return l.empId===e.id&&l.id!==ui.editId&&l.status!=="rejected"&&!isTime(l.type)&&!(l.end<d.start||l.start>d.end)});
  if(clash&&!(await askConfirm({title:"Tanggal bentrok",message:e.name+" sudah punya data cuti di tanggal yang beririsan.\n\nTetap simpan?",ok:"Tetap simpan"})))return;
  btn.disabled=true;btn.textContent="Menyimpan...";
  var wasEdit=!!ui.editId;
  try{
    setBusy(true);
    var p=await call("saveLeave",token,{id:ui.editId||"",empId:d.empId,type:d.type,submitted:d.submitted,start:d.start,end:d.end,days:n,status:d.status,approver:d.approver,approvedAt:d.approvedAt,note:d.note,t1:d.t1,t2:d.t2,detail:d.detail,attach:d.attach||"",removeAttach:!!d.removeAttach});
    apply(p);
    var after=balanceOf(emp(d.empId)||e,+d.start.slice(0,4)).left;
    ui.draft=newDraft();ui.editId=null;if(wasEdit)ui.tab="riwayat";
    render();toast(tmS?(wasEdit?"Perubahan disimpan.":"Data izin "+e.name+" tersimpan."+(d.type==="iz_lembur"&&d.status==="approved"?" Jam lembur tercatat di Penggajian.":"")):(wasEdit?"Perubahan disimpan. ":"Data cuti "+e.name+" tersimpan. ")+"Sisa saldo: "+fNum(after)+" hari");
  }catch(x){btn.disabled=false;btn.textContent=wasEdit?"Simpan perubahan":"Simpan data cuti";fail(x.message)}
  finally{setBusy(false)}
}
