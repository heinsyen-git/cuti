/* Akun pengguna, detail karyawan, hapus data */
"use strict";

/* ================= Pengguna ================= */
function viewPengguna(){
  pruneMarks("pengguna",state.users.map(function(u){return u.username}));
  var list=sortBy(state.users,"pengguna",function(u,k){return k==="username"?u.username:k==="name"?u.name:k==="role"?({it:0,hrd:1,director:2,manager:3,user:4}[u.role]):k==="emp"?(u.empId?empName(u.empId):""):k==="status"?(u.active?0:1):(u.lastLogin||0)},function(u){return u.name||u.username});
  return '<div class="page-head"><div><h1>Pengguna</h1><p>Akun untuk masuk ke aplikasi. '+(me.role==="it"?'Administrator / IT bisa membuat semua jenis akun.':'Anda bisa membuat akun karyawan dan mengatur ulang password-nya. Akun admin dikelola oleh Administrator / IT.')+'</p></div>'+
    '<button class="btn btn-primary" data-act="add-user">Tambah akun</button></div>'+
    markBar("pengguna")+
    '<div class="list scroll"><table><thead><tr>'+markTh("pengguna",list.filter(function(u){return !userBlocked(u)}).map(function(u){return u.username}))+'<th class="no">No.</th>'+th("pengguna","username","Username")+th("pengguna","name","Nama")+th("pengguna","role","Peran")+th("pengguna","emp","Terhubung ke karyawan")+th("pengguna","status","Status")+th("pengguna","last","Terakhir masuk")+'<th></th></tr></thead><tbody>'+
    (list.length?list.map(function(u,i){var editable=me.role==="it"||u.role==="user";return '<tr'+markRow("pengguna",u.username)+'>'+markTd("pengguna",u.username,userBlocked(u))+noTd(i)+'<td><b>'+esc(u.username)+'</b>'+(u.username===me.username?' <span class="s" style="color:var(--ink-2);font-size:12px">(Anda)</span>':'')+'</td><td>'+esc(u.name)+(u.email?'<div class="s">'+esc(u.email)+'</div>':'<div class="s" style="color:var(--amber)">Belum ada email</div>')+'</td><td>'+ROLE[u.role]+'</td>'+
      '<td>'+(u.empId?esc(empName(u.empId)):'–')+'</td><td>'+(u.active?'<span class="chip st-ok">Aktif</span>':'<span class="chip st-off">Nonaktif</span>')+(u.mustChange?'<div class="s">Belum ganti password awal</div>':'')+'</td>'+
      '<td>'+fStamp(u.lastLogin)+'</td><td>'+(editable?'<button class="btn btn-sm" data-edit-user="'+esc(u.username)+'">Ubah</button>':'')+'</td></tr>'}).join(""):
      '<tr><td colspan="9"><div class="empty">Belum ada akun.</div></td></tr>')+
    '</tbody></table></div>'+
    '<div class="help"><h3>Tingkat akses</h3><ol>'+
      '<li><b>Administrator / IT:</b> semua fitur, termasuk mengelola dan menghapus akun Admin HRD maupun Karyawan, serta hapus data massal. Akun Administrator / IT tidak bisa dihapus, hanya bisa dinonaktifkan.</li>'+
      '<li><b>Director:</b> tahap 1 persetujuan untuk pengajuan para manager. Hanya melihat data manager.</li>'+
      '<li><b>Manager:</b> seperti Karyawan, tetapi pengajuannya disetujui berjenjang: Director, lalu Admin HRD.</li>'+
      '<li><b>Admin HRD:</b> input dan ubah data cuti, karyawan, dan hari libur, serta membuat dan mengatur ulang password akun karyawan. Tidak bisa membuat akun admin maupun menghapus akun.</li>'+
      '<li><b>Karyawan:</b> hanya melihat saldo dan riwayat cutinya sendiri. Akun karyawan langsung bisa dipakai; data karyawannya dibuat atau dicocokkan otomatis dari nama akun.</li>'+
    '</ol></div>';
}
function openUserForm(username){
  var u=username?state.users.find(function(x){return x.username===username}):null,isNew=!u;
  var roles=me.role==="it"?["it","hrd","payroll","director","manager","user"]:["user","manager"];
  var linked={};state.users.forEach(function(x){if(x.empId&&(!u||x.username!==u.username))linked[x.empId]=x.username});
  var emps=state.employees.slice().sort(byName);
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">'+(isNew?"Tambah akun":"Ubah akun "+esc(u.username))+'</h2><div class="s">'+(isNew?"Akun langsung bisa dipakai. Berikan username dan password ini kepada pengguna.":"Isi password hanya bila ingin mengatur ulang. Password baru langsung berlaku.")+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div class="grid2">'+
    (isNew?'<div class="field"><label for="u-username">Username</label><input id="u-username" autocapitalize="none" spellcheck="false" placeholder="contoh: dewi.lestari"></div>':'')+
    '<div class="field"><label for="u-name">Nama tampilan</label><input id="u-name" maxlength="100" value="'+esc(u?u.name:"")+'"></div>'+
    '<div class="field"><label for="u-email">Email (untuk notifikasi)</label><input id="u-email" type="email" maxlength="120" autocomplete="off" placeholder="nama@perusahaan.com" value="'+esc(u?u.email||"":"")+'"><span class="hint">Pemberitahuan pengajuan dan keputusan cuti dikirim ke email ini.</span></div>'+
    '<div class="field"><label for="u-role">Peran</label><select id="u-role">'+roles.map(function(r){return '<option value="'+r+'"'+((u?u.role:"user")===r?" selected":"")+'>'+ROLE[r]+'</option>'}).join("")+'</select></div>'+
    (isNew?'':'<div class="field" id="u-emp-wrap"><label for="u-emp">Data karyawan</label><select id="u-emp">'+
      '<option value=""'+(!u.empId?" selected":"")+'>Dibuat otomatis saat login</option>'+
      (emps.length?'<optgroup label="Hubungkan ke data yang sudah ada">'+emps.map(function(e){return '<option value="'+esc(e.id)+'"'+(u&&u.empId===e.id?" selected":"")+(linked[e.id]?" disabled":"")+'>'+esc(e.name)+(linked[e.id]?' (sudah punya akun)':'')+'</option>'}).join("")+'</optgroup>':'')+
    '</select><span class="hint" id="u-emp-hint"></span></div>')+
    (isNew?'<div class="field full" id="u-new-wrap"><div class="grid2">':'<div class="field full" id="u-new-wrap" hidden><div class="grid2">')+
      '<div class="field"><label for="u-dept">Divisi</label><input id="u-dept" maxlength="100" list="u-dept-list"><datalist id="u-dept-list">'+depts().map(function(d){return '<option value="'+esc(d)+'">'}).join("")+'</datalist></div>'+
      '<div class="field"><label for="u-title">Jabatan</label><input id="u-title" maxlength="100"></div>'+
      '<div class="field"><label for="u-quota">Kuota cuti tahunan (hari)</label><input id="u-quota" type="number" min="0" max="365" step="0.5" value="12"></div>'+
      '<div class="field"><label for="u-empno">No. karyawan (opsional)</label><input id="u-empno" maxlength="30"></div>'+
    '</div></div>'+
    '<div class="field"><label for="u-pass">'+(isNew?"Password awal":"Atur ulang password (opsional)")+'</label><input id="u-pass" type="text" autocomplete="off" placeholder="Minimal 8 karakter"></div>'+
    (isNew?'':'<div class="field full"><label class="check"><input type="checkbox" id="u-active"'+(u.active?" checked":"")+'> Akun aktif</label></div>')+
  '</div><div class="err" id="u-err" role="alert"></div>'+
  '<div class="form-actions">'+(!isNew&&me.role==="it"&&u.role!=="it"&&u.username!==me.username?'<button class="btn btn-danger" data-act="del-user" style="margin-right:auto">Hapus akun</button>':'')+'<button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="save-user" id="u-btn">'+(isNew?"Simpan akun":"Simpan perubahan")+'</button></div></div>';
  dlg.dataset.username=username||"";
  if(!dlg.open)dlg.showModal();
  toggleEmpField();
}
async function deleteUser(){
  var un=dlg.dataset.username,err=document.getElementById("u-err");if(!un)return;
  if(!(await askConfirm({title:"Hapus akun "+un+"?",message:"Pengguna ini tidak bisa login lagi. Data cuti karyawannya tetap tersimpan.",ok:"Hapus akun",danger:true})))return;
  try{await run("deleteUser",[un],"Akun "+un+" dihapus");dlg.close()}catch(x){err.textContent=x.message}
}
function toggleEmpField(){
  var r=document.getElementById("u-role");if(!r)return;
  var isUser=isStaff(r.value),isNew=!dlg.dataset.username;
  var w=document.getElementById("u-emp-wrap"),nw=document.getElementById("u-new-wrap"),sel=document.getElementById("u-emp"),hint=document.getElementById("u-emp-hint");
  if(w)w.style.display=isUser?"":"none";
  if(nw){nw.hidden=!(isUser&&isNew);nw.style.display=isUser&&isNew?"":"none"}
  if(hint&&sel)hint.textContent=sel.value?"Akun memakai data karyawan ini.":"Data karyawan dibuat otomatis dari nama akun saat pertama kali login.";
}
async function saveUser(){
  var orig=dlg.dataset.username||"",g=function(x){var el=document.getElementById(x);return el?el.value.trim():""},err=document.getElementById("u-err"),btn=document.getElementById("u-btn");
  var o={original:orig,username:g("u-username"),name:g("u-name"),email:g("u-email"),role:g("u-role"),empId:g("u-emp"),password:g("u-pass"),active:orig?document.getElementById("u-active").checked:true,
    dept:g("u-dept"),title:g("u-title"),quota:g("u-quota"),empNo:g("u-empno")};
  if(!orig&&!o.username){err.textContent="Isi username.";return}
  if(o.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email)){err.textContent="Format email tidak valid.";return}
  if(o.role==="user"&&!orig&&!o.name){err.textContent="Isi Nama tampilan; nama ini dipakai sebagai nama karyawan.";return}
  if((!orig||o.password)&&o.password.length<8){err.textContent="Password minimal 8 karakter.";return}
  btn.disabled=true;
  try{await run("saveUser",[o],orig?"Akun "+orig+" diperbarui":"Akun "+o.username+" dibuat");dlg.close()}
  catch(x){err.textContent=x.message;btn.disabled=false}
}

/* ================= Detail karyawan ================= */
function openEmpDetail(id){
  var e=emp(id);if(!e)return;
  var y=ui.year,b=balanceOf(e,y),q=b.quota||1,u=userOfEmp(id);
  var list=state.leaves.filter(function(l){return l.empId===id&&String(l.start).slice(0,4)===String(y)}).sort(function(a,b){return a.start<b.start?1:-1});
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">'+esc(e.name)+'</h2><div class="s">'+esc([e.title,e.dept,e.empNo].filter(Boolean).join(" · "))+(u?' · akun: '+esc(u.username):'')+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body">'+
    '<div class="bal-big">'+fNum(b.left)+' <small>dari '+fNum(b.quota)+' hari tersisa di '+y+'</small></div>'+
    '<div class="meter"><i style="width:'+Math.min(100,(b.opening+b.used)/q*100)+'%;background:var(--pine)"></i><i style="width:'+Math.min(100,b.pending/q*100)+'%;background:var(--amber)"></i></div>'+
    '<div class="legend"><span style="--c:var(--pine)">Terpakai '+fNum(b.opening+b.used)+' hari'+(b.opening?' (termasuk '+fNum(b.opening)+' sebelum dicatat)':'')+'</span><span style="--c:var(--amber)">Menunggu '+fNum(b.pending)+' hari</span></div>'+
    (function(){var up=unpaidOf(e,y);return up.total>0?'<div class="warn bad" style="margin-top:14px"><b>Unpaid Leave '+fNum(up.total)+' hari</b> terkena potongan gaji'+(up.excess?' ('+fNum(up.excess)+' hari melebihi kuota cuti tahunan'+(up.lwop?', ':')'):' (')+(up.lwop?fNum(up.lwop)+' hari cuti di luar tanggungan)':'')+'.</div>':''})()+
    '<h3 style="font-size:14px;margin:22px 0 8px">Riwayat cuti & izin '+y+' ('+list.length+')</h3>'+
    (list.length?'<div class="list scroll"><table><thead><tr><th class="no">No.</th><th>Tanggal</th><th>Jenis</th><th class="num">Hari</th><th>Status</th></tr></thead><tbody>'+
      list.map(function(l,i){return '<tr>'+noTd(i)+'<td>'+whenText(l)+(l.note?'<div class="s">'+esc(l.note)+'</div>':'')+'</td><td>'+esc(TYPES[l.type].label)+attachBtn(l)+'</td><td class="num">'+daysCell(l)+'</td><td>'+chipT(l)+'<div class="s">Diinput '+fStamp(l.updatedAt||l.createdAt)+(l.updatedBy||l.createdBy?' oleh '+esc(l.updatedBy||l.createdBy):'')+'</div></td></tr>'}).join("")+'</tbody></table></div>':
      '<p class="sub">Belum ada data cuti di tahun ini.</p>')+
    '<div class="form-actions"><button class="btn btn-primary" data-act="leave-for" data-id="'+esc(id)+'">Input cuti untuk '+esc(e.name.split(" ")[0])+'</button></div>'+
  '</div>';
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}

/* ================= Hapus data (Administrator / IT) ================= */
function openClear(){
  if(me.role!=="it"){toast("Hapus data hanya bisa dilakukan oleh Administrator / IT");return}
  var y=String(ui.year),nYear=state.leaves.filter(function(l){return String(l.start).slice(0,4)===y}).length;
  function opt(v,title,desc,checked){return '<label class="opt"><input type="radio" name="clr" value="'+v+'"'+(checked?" checked":"")+'><div><b>'+title+'</b><span>'+desc+'</span></div></label>'}
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Hapus data</h2><div class="s">Data yang dihapus tidak bisa dikembalikan dari aplikasi. Riwayat versi tetap tersedia di Google Sheets (File → Histori versi).</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body">'+
    opt("year","Data cuti tahun "+y+" saja",nYear+" data cuti di tahun "+y+". Data karyawan, hari libur, dan data cuti tahun lain tetap ada.",true)+
    opt("leaves","Semua data cuti",state.leaves.length+" data cuti dari semua tahun. Data karyawan dan hari libur tetap ada, saldo kembali penuh.",false)+
    opt("all","Semua data aplikasi",state.employees.length+" karyawan, "+state.leaves.length+" data cuti, dan "+state.holidays.length+" hari libur. Akun login tetap ada.",false)+
    '<div class="field" style="margin-top:14px"><label for="clr-confirm">Ketik HAPUS untuk konfirmasi</label><input id="clr-confirm" autocomplete="off" placeholder="HAPUS"></div>'+
    '<div class="err" id="clr-err" role="alert"></div>'+
    '<div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-danger" data-act="do-clear" id="clr-btn">Hapus permanen</button></div>'+
  '</div>';
  if(!dlg.open)dlg.showModal();
}
async function doClear(){
  var sel=document.querySelector('input[name="clr"]:checked'),mode=sel?sel.value:"year",err=document.getElementById("clr-err"),btn=document.getElementById("clr-btn"),cf=document.getElementById("clr-confirm").value;
  if(cf.trim().toUpperCase()!=="HAPUS"){err.textContent="Ketik HAPUS di kolom konfirmasi untuk melanjutkan.";return}
  btn.disabled=true;btn.textContent="Menghapus...";
  try{await run("clearData",[mode,ui.year,cf],mode==="year"?"Data cuti "+ui.year+" dihapus":mode==="leaves"?"Semua data cuti dihapus":"Semua data aplikasi dihapus");ui.draft=null;ui.editId=null;dlg.close();render()}
  catch(x){err.textContent=x.message;btn.disabled=false;btn.textContent="Hapus permanen"}
}
