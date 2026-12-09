/* Riwayat pengajuan & hapus massal */
"use strict";

/* ================= Riwayat ================= */
function viewRiwayat(){
  var y=String(ui.year),q=ui.q.toLowerCase();
  var rows=state.leaves.filter(function(l){var e=emp(l.empId);
    return String(l.start).slice(0,4)===y&&(!ui.fStatus||l.status===ui.fStatus)&&(!ui.fType||(ui.fType==="quota"?TYPES[l.type].quota:ui.fType.indexOf("kind:")===0?kindOf(l.type)===ui.fType.slice(5):l.type===ui.fType))&&(!ui.dept||(e&&e.dept===ui.dept))&&(!q||[empName(l.empId),e?e.dept:"",TYPES[l.type].label,STATUS[l.status].label,l.note,l.approver,l.dirBy].join(" ").toLowerCase().indexOf(q)>-1)});
  rows=sortBy(rows,"riwayat",function(l,k){return k==="submitted"?l.submitted+" "+String(l.createdAt||0).padStart(15,"0"):k==="name"?empName(l.empId):k==="type"?TYPES[l.type].label:k==="days"?(+l.days||0):k==="status"?STATUS[l.status].label:k==="approver"?(l.approver||""):l.start},function(l){return l.start+" "+empName(l.empId)});
  var isIt=me.role==="it",visRows=(gview("riwayat")==="divisi"&&!q)?rows.filter(function(l){var e=emp(l.empId);return grpOpen("riwayat",(e&&e.dept)||"(Tanpa divisi)")}):rows,visIds=visRows.map(function(l){return l.id});
  pruneMarks("riwayat",state.leaves.map(function(l){return l.id}));
  ui.rwRows=rows;   // dipakai Ekspor Excel (mengikuti filter & pencarian yang aktif)
  return '<div class="page-head"><div><h1>Riwayat pengajuan '+y+'</h1><p>Semua pengajuan cuti dan izin yang sudah diinput. Klik nama untuk melihat saldo karyawan.</p></div><div class="row-btns">'+(canWrite()?'<button class="btn btn-excel" data-act="rw-export" title="Unduh data sesuai filter yang aktif">⬇ Ekspor Excel</button>':'')+'<button class="btn btn-primary" data-act="new-leave">＋ Ajukan cuti</button><button class="btn btn-izin" data-act="new-izin">＋ Ajukan izin</button></div></div>'+
    markBar("riwayat")+
    '<div class="filters" style="align-items:center"><input id="q" type="search" placeholder="Cari nama, divisi, jenis, catatan, atau penyetuju" value="'+esc(ui.q)+'" aria-label="Cari">'+
      '<select id="fstatus" aria-label="Filter status"><option value="">Semua status</option>'+Object.keys(STATUS).map(function(k){return '<option value="'+k+'"'+(ui.fStatus===k?" selected":"")+'>'+STATUS[k].label+'</option>'}).join("")+'</select>'+
      '<select id="ftype" aria-label="Filter jenis cuti"><option value="">Semua jenis</option><option value="kind:cuti"'+(ui.fType==="kind:cuti"?" selected":"")+'>Semua cuti</option><option value="kind:izin"'+(ui.fType==="kind:izin"?" selected":"")+'>Semua izin</option><option value="quota"'+(ui.fType==="quota"?" selected":"")+'>Memotong saldo cuti tahunan</option>'+
      '<optgroup label="Cuti">'+CUTI_TYPES.map(function(k){return '<option value="'+k+'"'+(ui.fType===k?" selected":"")+'>'+TYPES[k].label+'</option>'}).join("")+'</optgroup>'+
      '<optgroup label="Izin">'+IZIN_TYPES.map(function(k){return '<option value="'+k+'"'+(ui.fType===k?" selected":"")+'>'+TYPES[k].label+'</option>'}).join("")+'</optgroup>'+'</select>'+
      '<select id="dept" aria-label="Filter divisi"><option value="">Semua divisi</option>'+depts().map(function(d){return '<option'+(ui.dept===d?" selected":"")+'>'+esc(d)+'</option>'}).join("")+'</select>'+
      ((ui.fStatus||ui.fType||ui.dept||ui.q)?'<button class="btn btn-sm" data-act="clear-filters">Hapus filter</button>':'')+grpControls("riwayat",!!q)+'</div>'+
    '<p class="sub" id="rw-sum" style="margin:-4px 0 10px">'+rows.length+' data · '+fNum(rows.reduce(function(a,l){return a+(+l.days||0)},0))+' hari</p>'+
    '<div class="list scroll"><table><thead><tr>'+markTh("riwayat",visIds)+'<th class="no">No.</th>'+th("riwayat","submitted","Diajukan")+th("riwayat","name","Karyawan")+th("riwayat","type","Jenis")+th("riwayat","start","Tanggal")+th("riwayat","days","Hari","num")+th("riwayat","status","Status")+th("riwayat","approver","Diputuskan oleh")+'<th>Catatan</th><th>Bukti</th><th></th></tr></thead><tbody>'+
    (function(){
      var rowFn=function(l,i){var e=emp(l.empId);return '<tr'+markRow("riwayat",l.id)+'>'+markTd("riwayat",l.id)+noTd(i)+'<td style="white-space:nowrap">'+submittedHTML(l)+'</td>'+
      '<td><button class="link" data-emp="'+esc(l.empId)+'">'+esc(empName(l.empId))+'</button><div class="s">'+esc(e?e.dept||"":"")+'</div></td>'+
      '<td>'+esc(TYPES[l.type].label)+'</td><td>'+whenText(l)+'</td><td class="num">'+daysCell(l)+'</td>'+
      '<td>'+chipT(l)+'</td>'+
      '<td>'+decidedBy(l)+'</td>'+
      '<td class="note-cell"'+(l.note?' title="'+esc(l.note)+'"':'')+'>'+(l.note?'<span class="note-clamp">'+esc(l.note)+'</span>':'<span style="color:var(--ink-2)">–</span>')+'</td>'+
      '<td class="att-cell">'+(l.attach?'<button type="button" class="att-pill" data-attach="'+esc(l.id)+'" title="Lihat foto bukti">📎 Lihat</button>':'<span style="color:var(--ink-2)">–</span>')+'</td>'+
      '<td class="act-cell"><div class="act-grid">'+(l.status==="pending"?'<button class="btn btn-sm btn-primary" data-decide="approved" data-id="'+esc(l.id)+'">Setujui</button> <button class="btn btn-sm" data-decide="rejected" data-id="'+esc(l.id)+'">Tolak</button> ':'')+'<button class="btn btn-sm" data-edit-leave="'+esc(l.id)+'">Ubah</button>'+(isIt?' <button class="btn btn-sm btn-danger" data-del-leave="'+esc(l.id)+'">Hapus</button>':'')+'</div></td></tr>'};
      if(!rows.length)return null;
      if(gview("riwayat")!=="divisi")return rows.map(rowFn).join("");
      var gb=grpBody("riwayat",rows,function(l){var e=emp(l.empId);return e?e.dept:""},rowFn,isIt?12:11,function(arr){
        var d=0,pn=0;arr.forEach(function(l){d+=+l.days||0;if(isPend(l.status))pn++});
        return arr.length+' data · '+fNum(r1(d))+' hari'+(pn?' · '+pn+' menunggu':'');
      },!!q);
      return gb.html;
    })()||(
      '<tr><td colspan="12"><div class="empty">Belum ada data cuti di tahun '+y+' yang cocok dengan pencarian atau filter.</div></td></tr>')+
    '</tbody></table></div>';
}

/* ---- Tandai data untuk dihapus sekaligus (Administrator / IT) ---- */
var MARK_LABEL={riwayat:"data cuti",karyawan:"karyawan",libur:"hari libur",pengguna:"akun"};
function mk(t){return ui.marks[t]}
function pruneMarks(t,validIds){var ok={},m=mk(t);validIds.forEach(function(id){ok[id]=1});Object.keys(m).forEach(function(id){if(!ok[id])delete m[id]})}
function markBar(t){
  var n=Object.keys(mk(t)).length;if(me.role!=="it"||!n)return "";
  return '<div class="banner warn" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span><b>'+n+' '+MARK_LABEL[t]+' ditandai</b> untuk dihapus.</span><span class="actions"><button class="btn btn-sm" data-act="unmark" data-t="'+t+'">Batal tandai</button><button class="btn btn-sm btn-danger" data-act="del-marks" data-t="'+t+'">Hapus yang ditandai</button></span></div>';
}
function markTh(t,ids){
  if(me.role!=="it")return "";
  var all=ids.length&&ids.every(function(id){return mk(t)[id]});
  return '<th style="width:40px"><input type="checkbox" data-markall="'+t+'" title="Tandai semua yang tampil" aria-label="Tandai semua"'+(all?' checked':'')+' style="width:auto"></th>';
}
function markTd(t,id,blockedReason){
  if(me.role!=="it")return "";
  return '<td><input type="checkbox" data-mark-t="'+t+'" data-mark="'+esc(id)+'" aria-label="Tandai"'+(mk(t)[id]?' checked':'')+(blockedReason?' disabled title="'+esc(blockedReason)+'"':'')+' style="width:auto"></td>';
}
function markRow(t,id){return mk(t)[id]?' style="background:var(--red-soft)"':''}
function empBlocked(e){return state.leaves.some(function(l){return l.empId===e.id})?"Punya data cuti; nonaktifkan saja":""}
function userBlocked(u){return u.role==="it"?"Akun Administrator / IT tidak bisa dihapus":u.username===me.username?"Akun Anda sendiri":""}
async function delMarks(t){
  var ids=Object.keys(mk(t));if(!ids.length||me.role!=="it")return;
  var lines,fn,msg;
  if(t==="riwayat"){lines=ids.map(function(id){var l=state.leaves.find(function(x){return x.id===id});return l?empName(l.empId)+" ("+whenText(l)+")":""});fn="deleteLeaves";msg="Saldo karyawan akan dihitung ulang."}
  else if(t==="karyawan"){lines=ids.map(function(id){var e=emp(id);return e?e.name:""});fn="deleteEmployees";msg="Akun login yang terhubung akan dilepas dari data karyawannya."}
  else if(t==="libur"){lines=ids.map(function(d){var h=state.holidays.find(function(x){return x.date===d});return h?fDate(h.date)+" – "+h.name:""});fn="deleteHolidaysBulk";msg="Data cuti yang sudah tersimpan tidak berubah."}
  else{lines=ids.slice();fn="deleteUsers";msg="Pengguna tersebut tidak bisa login lagi. Data cutinya tetap tersimpan."}
  lines=lines.filter(Boolean);
  if(!(await askConfirm({title:"Hapus "+ids.length+" "+MARK_LABEL[t]+"?",message:"- "+lines.slice(0,15).join("\n- ")+(lines.length>15?"\n...dan "+(lines.length-15)+" lainnya":"")+"\n\n"+msg,ok:"Hapus",danger:true})))return;
  try{await run(fn,[ids],ids.length+" "+MARK_LABEL[t]+" dihapus");ui.marks[t]={};render()}catch(x){toast(x.message)}
}
