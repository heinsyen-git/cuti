/* Data karyawan & impor dari Excel */
"use strict";

/* ================= Data karyawan ================= */
function viewKaryawan(){
  var list=state.employees.slice().sort(function(a,b){return ((b.active!==false)-(a.active!==false))||byName(a,b)});
  list=sortBy(list,"karyawan",function(e,k){return k==="posisi"?titleRank(e.title):k==="name"?e.name:k==="empNo"?(e.empNo||""):k==="dept"?(e.dept||""):k==="title"?(e.title||""):k==="quota"?(+e.quota||0):k==="opening"?(+((e.openingUsed||{})[ui.year]||0)):(e.active===false?1:0)},function(e){return e.name});
  pruneMarks("karyawan",state.employees.map(function(e){return e.id}));
  var q=(ui.kq||"").trim().toLowerCase();
  if(q)list=list.filter(function(e){return [e.name,e.empNo,e.dept,e.title].join(" ").toLowerCase().indexOf(q)>-1||((userOfEmp(e.id)||{}).username||"").indexOf(q)>-1});
  var grouped=ui.empView!=="semua",cols=(me.role==="it"?1:0)+10;
  function row(e,i){var u=userOfEmp(e.id);return '<tr'+markRow("karyawan",e.id)+'>'+markTd("karyawan",e.id,empBlocked(e))+noTd(i)+'<td><b>'+esc(e.name)+'</b></td><td>'+esc(e.empNo||"–")+'</td><td>'+esc(e.dept||"–")+'</td><td>'+esc(e.title||"–")+'</td>'+
      '<td class="num">'+fNum(e.quota)+'</td><td class="num">'+fNum((e.openingUsed||{})[ui.year]||0)+'</td>'+
      '<td>'+(e.active===false?'<span class="chip st-off">Nonaktif</span>':'<span class="chip st-ok">Aktif</span>')+'</td>'+
      '<td>'+(u?'<span class="chip st-ok">'+esc(u.username)+'</span>':'<span style="font-size:13px;color:var(--ink-2)">Belum ada</span>')+'</td>'+
      '<td class="act-cell"><button class="btn btn-sm" data-edit-emp="'+esc(e.id)+'">Ubah</button></td></tr>'}
  var body="",visible=[];
  if(!list.length)body='<tr><td colspan="'+cols+'"><div class="empty">'+(q?'Tidak ada karyawan yang cocok dengan pencarian.':'Belum ada data karyawan.<br><button class="btn btn-primary" data-act="add-emp">Tambah karyawan</button>')+'</div></td></tr>';
  else if(!grouped){body=list.map(row).join("");visible=list}
  else{
    var groups={},order=[];
    list.forEach(function(e){var g=e.dept||"(Tanpa divisi)";if(!groups[g]){groups[g]=[];order.push(g)}groups[g].push(e)});
    order.sort(function(a,b){return a==="(Tanpa divisi)"?1:b==="(Tanpa divisi)"?-1:a.localeCompare(b,"id")});
    if(!ui.openDept)ui.openDept={};
    order.forEach(function(g){
      var arr=groups[g],open=q?true:!!ui.openDept[g],act=arr.filter(function(e){return e.active!==false}).length,acc=arr.filter(function(e){return userOfEmp(e.id)}).length;
      body+='<tr class="grp-row"><td colspan="'+cols+'"><button class="grp-btn" data-grp="'+esc(g)+'" aria-expanded="'+open+'"><span class="grp-arrow" aria-hidden="true">'+(open?"▾":"▸")+'</span><b>'+esc(g)+'</b><span class="grp-meta">'+arr.length+' karyawan'+(act<arr.length?' · '+(arr.length-act)+' nonaktif':'')+' · '+acc+' punya akun login</span></button></td></tr>';
      if(open){body+=arr.map(row).join("");visible=visible.concat(arr)}
    });
  }
  var nDept={};state.employees.forEach(function(e){nDept[e.dept||"(Tanpa divisi)"]=1});
  return '<div class="page-head"><div><h1>Data karyawan</h1><p>Kuota cuti per karyawan dan cuti yang sudah terpakai sebelum mulai dicatat di aplikasi ini.</p></div>'+
    '<div class="actions">'+(state.employees.length?'':'<button class="btn" data-act="load-sample">Isi data contoh</button>')+'<button class="btn" data-act="paste-emp">Impor dari Excel</button><button class="btn btn-primary" data-act="add-emp">Tambah karyawan</button></div></div>'+
    '<div class="filters" style="align-items:center"><input id="kq" type="search" placeholder="Cari nama, divisi, jabatan, atau username" value="'+esc(ui.kq||"")+'" aria-label="Cari karyawan">'+
      '<div class="seg" role="group" aria-label="Tampilan"><button data-emp-view="divisi" aria-pressed="'+grouped+'">Per divisi</button><button data-emp-view="semua" aria-pressed="'+(!grouped)+'">Semua</button></div>'+
      (grouped&&!q?'<button class="btn btn-sm" data-act="grp-all-open">Buka semua</button><button class="btn btn-sm" data-act="grp-all-close">Tutup semua</button>':'')+posReset("karyawan")+
      '<span class="sub" style="margin-left:auto">'+state.employees.length+' karyawan · '+Object.keys(nDept).length+' divisi</span></div>'+
    markBar("karyawan")+
    '<div class="list scroll"><table><thead><tr>'+markTh("karyawan",visible.filter(function(e){return !empBlocked(e)}).map(function(e){return e.id}))+'<th class="no">No.</th>'+th("karyawan","name","Nama")+th("karyawan","empNo","No. Kary.")+th("karyawan","dept","Divisi")+th("karyawan","title","Jabatan")+th("karyawan","quota","Kuota","num")+th("karyawan","opening","Terpakai awal "+ui.year,"num")+th("karyawan","status","Status")+'<th>Akun login</th>'+'<th></th></tr></thead><tbody>'+
    body+'</tbody></table></div>'+
    (me.role==="it"?'<div class="help danger-zone"><div><h3>Hapus data</h3><p class="sub">Kosongkan data cuti per tahun, semua data cuti, atau seluruh isi aplikasi. Tindakan ini tidak bisa dibatalkan.</p></div><button class="btn btn-danger" data-act="open-clear">Hapus data...</button></div>':
      '<p class="sub" style="margin-top:16px">Penghapusan data massal hanya bisa dilakukan oleh Administrator / IT.</p>');
}
function openEmpForm(id){
  var e=id?emp(id):null,isNew=!e,y=ui.year;
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">'+(isNew?"Tambah karyawan":"Ubah data "+esc(e.name))+'</h2><div class="s">Kuota berlaku per tahun kalender.</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div class="grid2">'+
    '<div class="field"><label for="e-name">Nama lengkap</label><input id="e-name" maxlength="100" value="'+esc(e?e.name:"")+'"></div>'+
    '<div class="field"><label for="e-no">No. karyawan (opsional)</label><input id="e-no" maxlength="30" value="'+esc(e?e.empNo||"":"")+'"></div>'+
    '<div class="field"><label for="e-dept">Divisi</label><input id="e-dept" maxlength="100" list="dept-list" value="'+esc(e?e.dept||"":"")+'"><datalist id="dept-list">'+depts().map(function(d){return '<option value="'+esc(d)+'">'}).join("")+'</datalist></div>'+
    '<div class="field"><label for="e-title">Jabatan</label><input id="e-title" maxlength="100" value="'+esc(e?e.title||"":"")+'"></div>'+
    '<div class="field"><label for="e-quota">Kuota cuti tahunan (hari)</label><input id="e-quota" type="number" min="0" max="365" step="0.5" value="'+(e?e.quota:12)+'"></div>'+
    '<div class="field"><label for="e-open">Sudah terpakai di '+y+' sebelum dicatat</label><input id="e-open" type="number" min="0" max="365" step="0.5" value="'+((e&&e.openingUsed&&e.openingUsed[y])||0)+'"><span class="hint">Isi bila karyawan sudah cuti di '+y+' sebelum aplikasi ini dipakai.</span></div>'+
    (isNew?'':'<div class="field full"><label class="check"><input type="checkbox" id="e-active"'+(e.active===false?"":" checked")+'> Karyawan aktif (nonaktifkan untuk karyawan yang sudah keluar)</label></div>')+
  '</div><div class="err" id="e-err" role="alert"></div>'+
  '<div class="form-actions">'+(isNew||me.role!=="it"?'':'<button class="btn btn-danger" data-act="del-emp" style="margin-right:auto">Hapus</button>')+'<button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="save-emp" id="e-save">'+(isNew?"Simpan karyawan":"Simpan perubahan")+'</button></div></div>';
  dlg.dataset.empId=id||"";
  if(!dlg.open)dlg.showModal();
  document.getElementById("e-name").focus();
}
async function saveEmp(){
  var id=dlg.dataset.empId||"",g=function(x){return document.getElementById(x).value.trim()},err=document.getElementById("e-err"),btn=document.getElementById("e-save");
  var name=g("e-name");if(!name){err.textContent="Nama wajib diisi.";return}
  if(!id&&state.employees.some(function(x){return x.name.toLowerCase()===name.toLowerCase()})&&!(await askConfirm({title:"Nama sudah ada",message:"Sudah ada karyawan bernama "+name+".\n\nTetap tambahkan sebagai karyawan baru?",ok:"Tetap tambahkan"})))return;
  btn.disabled=true;
  try{
    await run("saveEmployee",[{id:id,name:name,empNo:g("e-no"),dept:g("e-dept"),title:g("e-title"),quota:g("e-quota"),opening:g("e-open")||0,year:ui.year,active:id?document.getElementById("e-active").checked:true}],id?"Data "+name+" diperbarui":name+" ditambahkan");
    dlg.close();
  }catch(x){err.textContent=x.message;btn.disabled=false}
}
async function deleteEmp(){
  var id=dlg.dataset.empId,e=emp(id),err=document.getElementById("e-err");if(!e)return;
  var n=state.leaves.filter(function(l){return l.empId===id}).length;
  if(n){err.textContent=e.name+" punya "+n+" data cuti. Nonaktifkan saja (hilangkan centang \"Karyawan aktif\") agar riwayatnya tetap tersimpan.";return}
  if(!(await askConfirm({title:"Hapus karyawan?",message:e.name+" akan dihapus dari daftar karyawan.",ok:"Hapus",danger:true})))return;
  try{await run("deleteEmployee",[id],e.name+" dihapus");dlg.close()}catch(x){err.textContent=x.message}
}
function openPaste(){
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Impor data karyawan</h2><div class="s">Tambah karyawan baru sekaligus perbarui No. karyawan, divisi, dan jabatan yang lama.</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><p class="sub">Kolom berurutan <b>Nama | Divisi | Jabatan | Kuota | No. karyawan</b> (kuota kosong dianggap 12). Pilih file Excel, atau salin baris dari Excel/Google Sheets lalu tempel di bawah.</p>'+
  '<div class="field"><label for="p-file">File Excel <span class="opt-note">(opsional)</span></label><input type="file" id="p-file" accept=".xlsx,.xls,.csv"></div>'+
  '<div class="field"><label for="p-text">Data karyawan</label><textarea id="p-text" style="min-height:160px;font-family:ui-monospace,Consolas,monospace;font-size:13px"></textarea></div>'+
  '<div id="p-preview" class="imp-prev" aria-live="polite"></div><div class="err" id="p-err" role="alert"></div>'+
  '<div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="do-paste" id="p-btn">Simpan</button></div></div>';
  if(!dlg.open)dlg.showModal();
  document.getElementById("p-text").focus();
}
function normName(v){return String(v||"").toLowerCase().replace(/\s+/g," ").trim()}
/* Baca baris tempelan; tandai baru / diperbarui / sama (dicocokkan lewat No. karyawan, lalu nama) */
function parsePaste(text){
  var rows=[],seen={},byNo={},byNm={};
  state.employees.forEach(function(e){if(e.empNo)byNo[String(e.empNo).toLowerCase()]=e;byNm[normName(e.name)]=e});
  String(text||"").split(/\r?\n/).forEach(function(line){
    if(!line.trim())return;
    var c=(line.indexOf("\t")>-1?line.split("\t"):line.split(/;|,(?=\s*\S)/)).map(function(x){return x.trim()});
    if(/^nama$/i.test(c[0]))return;
    var name=(c[0]||"").replace(/\s+/g," ");if(!name||seen[normName(name)])return;seen[normName(name)]=1;
    var no=(c[4]||"").trim();if(no==="-")no="";
    var quota=c[3]!==undefined&&c[3]!==""?r1(String(c[3]).replace(",",".")):12;if(!(quota>=0&&quota<=365))quota=12;
    var o={name:name,dept:c[1]||"",title:c[2]||"",quota:quota,empNo:no};
    var ex=(no&&byNo[no.toLowerCase()])||byNm[normName(name)];
    if(!ex)o.st="new";
    else{var ch=[];if(no&&String(ex.empNo||"")!==no)ch.push("No. karyawan");if(o.dept&&(ex.dept||"")!==o.dept)ch.push("divisi "+(ex.dept||"–")+" → "+o.dept);if(o.title&&(ex.title||"")!==o.title)ch.push("jabatan");
      o.st=ch.length?"upd":"same";o.ch=ch;o.old=ex.name}
    rows.push(o);
  });
  return {rows:rows,added:rows.filter(function(r){return r.st==="new"}),updated:rows.filter(function(r){return r.st==="upd"}),same:rows.filter(function(r){return r.st==="same"})};
}
function pastePreview(){
  var t=document.getElementById("p-text"),el=document.getElementById("p-preview");if(!t||!el)return;
  var p=parsePaste(t.value);if(!p.rows.length){el.innerHTML="";return}
  var li=function(arr,fn){return arr.slice(0,200).map(fn).join("")};
  el.innerHTML='<div class="imp-sum"><span class="chip st-ok">'+p.added.length+' baru</span><span class="chip st-wait">'+p.updated.length+' diperbarui</span><span class="chip st-off">'+p.same.length+' tidak berubah</span></div>'+
    (p.added.length?'<details open><summary>Karyawan baru ('+p.added.length+')</summary><ul>'+li(p.added,function(r){return '<li><b>'+esc(r.name)+'</b> · '+esc(r.dept||"–")+' · '+esc(r.title||"–")+(r.empNo?' · '+esc(r.empNo):'')+'</li>'})+'</ul></details>':'')+
    (p.updated.length?'<details><summary>Diperbarui ('+p.updated.length+')</summary><ul>'+li(p.updated,function(r){return '<li><b>'+esc(r.name)+'</b>: '+esc(r.ch.join(", "))+'</li>'})+'</ul></details>':'')+
    (p.added.length?'<p class="sub" style="margin:8px 0 0">Periksa daftar <b>Karyawan baru</b>: bila ada nama yang sebenarnya sudah terdaftar dengan ejaan berbeda, samakan dulu namanya agar tidak tercatat dua kali.</p>':'');
}
async function readExcelFile(f){
  var X=await loadXlsx(),buf=await f.arrayBuffer(),wb=X.read(buf,{type:"array"}),ws=wb.Sheets[wb.SheetNames[0]];
  var rows=X.utils.sheet_to_json(ws,{header:1,raw:false,defval:""});
  return rows.filter(function(r){return r.some(function(v){return String(v).trim()})}).map(function(r){return r.slice(0,5).map(function(v){return String(v).replace(/[\t\r\n]+/g," ").trim()}).join("\t")}).join("\n");
}
async function doPaste(){
  var p=parsePaste(document.getElementById("p-text").value),err=document.getElementById("p-err"),btn=document.getElementById("p-btn");
  if(!p.rows.length){err.textContent="Belum ada data yang bisa dibaca. Pilih file Excel atau tempel baris dari Excel terlebih dulu.";return}
  if(!p.added.length&&!p.updated.length){err.textContent="Semua data sudah sama dengan daftar karyawan. Tidak ada yang perlu disimpan.";return}
  btn.disabled=true;btn.textContent="Menyimpan...";
  try{var r=await run("importEmployees",[p.rows.filter(function(x){return x.st!=="same"}).map(function(x){return {name:x.name,dept:x.dept,title:x.title,quota:x.quota,empNo:x.empNo}})]);
    var res=(r&&r.importResult)||{added:p.added.length,updated:p.updated.length};dlg.close();toast(res.added+" karyawan ditambahkan, "+res.updated+" diperbarui")}
  catch(x){err.textContent=x.message;btn.disabled=false;btn.textContent="Simpan"}
}
