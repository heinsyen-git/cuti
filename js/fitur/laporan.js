/* Laporan cuti (cetak / email) */
"use strict";

/* ================= Laporan cuti (cetak / kirim email) ================= */
var MONTHS_ID=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
function buildReport(){
  if(!ui.rep)ui.rep={mode:"bulan",month:+todayIso().slice(5,7),dept:""};
  var r=ui.rep,y=+ui.year,from,to,period;
  if(r.mode==="tahun"){from=y+"-01-01";to=y+"-12-31";period="Tahun "+y}
  else{from=y+"-"+pad(r.month)+"-01";to=iso(new Date(y,r.month,0));period=MONTHS_ID[r.month-1]+" "+y}
  var rq=String(r.q||"").trim().toLowerCase();
  var emps=state.employees.filter(function(e){return e.active!==false&&(!r.dept||e.dept===r.dept)&&(!rq||[e.name,e.dept,e.title,e.empNo].join(" ").toLowerCase().indexOf(rq)>-1)}).sort(function(a,b){return (a.dept||"").localeCompare(b.dept||"","id")||byPos(a,b)});
  var inP=function(l){return l.status==="approved"&&l.start>=from&&l.start<=to};
  var heads=["No.","Nama","Divisi","Cuti tahunan","Izin tidak masuk","Izin sakit","Lainnya","Di luar tanggungan","Total hari","Izin per jam (kali)","Sisa cuti tahunan "+y,"Unpaid Leave "+y];
  var tot=[0,0,0,0,0,0,0,0,0],rows=[],sub=null,subDept=null,multi=!r.dept&&new Set(emps.map(function(e){return e.dept||""})).size>1;
  function pushSub(){if(sub&&multi)rows.push(["","Subtotal "+(subDept||"(Tanpa divisi)"),""].concat(sub.map(function(v){return fNum(r1(v))})))}
  emps.forEach(function(e,i){
    if((e.dept||"")!==subDept){pushSub();sub=[0,0,0,0,0,0,0,0,0];subDept=e.dept||""}
    var c={tahunan:0,izin:0,sakit:0,lain:0,lwop:0,kali:0};
    state.leaves.forEach(function(l){if(l.empId!==e.id||!inP(l))return;var d=+l.days||0,t=l.type;
      if(isTime(t)){c.kali++;return}
      if(t==="tahunan"||t==="bersama")c.tahunan+=d;else if(t==="izin")c.izin+=d;else if(t==="sakit")c.sakit+=d;else if(t==="tanpagaji")c.lwop+=d;else c.lain+=d});
    var total=c.tahunan+c.izin+c.sakit+c.lain+c.lwop,b=balanceOf(e,y),u=unpaidOf(e,y);
    var vals=[c.tahunan,c.izin,c.sakit,c.lain,c.lwop,total,c.kali,b.left,u.total];
    vals.forEach(function(v,k){tot[k]+=v;sub[k]+=v});
    rows.push([String(i+1),e.name,e.dept||"–"].concat(vals.map(fNum)));
  });
  pushSub();
  rows.push(["","Total",emps.length+" karyawan"].concat(tot.map(function(v){return fNum(r1(v))})));
  var empIds={};emps.forEach(function(e){empIds[e.id]=1});
  var dl=state.leaves.filter(function(l){var e=emp(l.empId);return inP(l)&&e&&(!r.dept||e.dept===r.dept)&&(!rq||empIds[l.empId])}).sort(function(a,b){return a.start<b.start?-1:a.start>b.start?1:0});
  var dHeads=["No.","Nama","Divisi","Jenis","Tanggal","Hari","Disetujui oleh","Keperluan"];
  var dRows=dl.map(function(l,i){var e=emp(l.empId);return [String(i+1),e.name,e.dept||"–",TYPES[l.type].label,whenText(l),fNum(l.days),(l.dirBy?l.dirBy+" (Director), ":"")+(l.approver||"–"),l.note||""]});
  var pending=state.leaves.filter(function(l){var e=emp(l.empId);return (isPend(l.status))&&l.start>=from&&l.start<=to&&e&&(!r.dept||e.dept===r.dept)}).length;
  return {title:"Laporan Cuti Karyawan",period:period,dept:(r.dept||"Semua divisi")+(rq?' (pencarian: "'+r.q.trim()+'")':''),heads:heads,rows:rows,dHeads:dHeads,dRows:dRows,numFrom:3,dNumFrom:5,lastIsTotal:true,pending:pending};
}
function repTable(h,rows,numFrom,lastTotal){
  return '<div class="list scroll"><table><thead><tr>'+h.map(function(x,i){return '<th'+(i>=numFrom&&i!==h.length+9?' class="num"':'')+'>'+esc(x)+'</th>'}).join("")+'</tr></thead><tbody>'+
    (rows.length?rows.map(function(r,k){return '<tr'+((lastTotal&&k===rows.length-1)||/^Subtotal /.test(r[1]||"")?' class="rep-total"':'')+'>'+r.map(function(x,i){return '<td'+(i>=numFrom?' class="num"':'')+'>'+esc(x)+'</td>'}).join("")+'</tr>'}).join(""):'<tr><td colspan="'+h.length+'"><div class="empty">Tidak ada data.</div></td></tr>')+'</tbody></table></div>';
}
function viewLaporan(){
  var R=buildReport(),r=ui.rep,made=fDate(todayIso())+", "+fTime(Date.now())+" oleh "+(me.name||me.username);
  return '<div class="page-head no-print"><div><h1>Laporan cuti</h1><p>Rekap cuti per karyawan dan rincian cuti yang disetujui. Bisa dicetak, disimpan sebagai PDF, atau dikirim lewat email.</p></div>'+
      '<div class="actions"><button class="btn" data-act="rep-print">Cetak / Simpan PDF</button><button class="btn btn-primary" data-act="rep-email">Kirim ke email</button></div></div>'+
    '<div class="filters no-print" style="align-items:center"><input id="rep-q" type="search" placeholder="Cari nama, divisi, atau jabatan" value="'+esc(r.q||"")+'" aria-label="Cari di laporan"><div class="seg" role="group" aria-label="Periode"><button data-rep-mode="bulan" aria-pressed="'+(r.mode!=="tahun")+'">Per bulan</button><button data-rep-mode="tahun" aria-pressed="'+(r.mode==="tahun")+'">Per tahun</button></div>'+
      (r.mode!=="tahun"?'<select id="rep-month" aria-label="Bulan">'+MONTHS_ID.map(function(m,i){return '<option value="'+(i+1)+'"'+(r.month===i+1?" selected":"")+'>'+m+'</option>'}).join("")+'</select>':'')+
      '<select id="rep-dept" aria-label="Divisi"><option value="">Semua divisi</option>'+depts().map(function(d){return '<option'+(r.dept===d?" selected":"")+'>'+esc(d)+'</option>'}).join("")+'</select>'+
      '<span class="sub">Tahun mengikuti pilihan di kanan atas ('+ui.year+')</span></div>'+
    '<div class="rep-head"><div class="t">Laporan Cuti Karyawan – Woori Consulting</div><div class="m">Periode: '+esc(R.period)+' · Divisi: '+esc(R.dept)+' · Dibuat: '+esc(made)+'</div></div>'+
    (R.pending?'<div class="banner warn no-print">'+R.pending+' pengajuan pada periode ini masih menunggu persetujuan dan belum masuk laporan.</div>':'')+
    '<div class="rep-sec">Rekap per karyawan</div>'+repTable(R.heads,R.rows,3,true)+
    '<div class="rep-sec">Rincian cuti yang disetujui ('+R.dRows.length+')</div>'+repTable(R.dHeads,R.dRows,5,false)+
    '<p class="sub" style="margin-top:10px">Cuti dihitung pada periode tanggal mulainya. Sisa cuti dan Unpaid Leave dihitung untuk satu tahun penuh.</p>';
}
async function sendReportEmail(){
  var mine=(state.users||[]).find(function(x){return x.username===me.username});
  var R=buildReport();
  var res=await askConfirm({title:"Kirim laporan ke email",message:"Laporan "+R.period+" ("+R.dept+") dikirim dengan lampiran PDF dan CSV.\n\nPisahkan dengan koma bila lebih dari satu alamat (maksimal 5).",input:"Alamat email tujuan",inputRequired:true,ok:"Kirim"});
  if(!res)return;
  setBusy(true);
  try{await call("sendReport",token,R,String(res).trim());toast("Laporan terkirim ke "+String(res).trim())}
  catch(x){toast(x.message)}finally{setBusy(false)}
}
