/* Lampiran bukti foto & ekspor Excel */
"use strict";

/* ================= Lampiran bukti izin (foto) ================= */
var ATTACH_TYPES=["iz_telat","iz_telatpulang","sakit"];
function attachFieldHTML(o,px){
  if(ATTACH_TYPES.indexOf(o.type)<0)return "";
  var keep=o.attachId&&!o.removeAttach;
  return '<div class="field full"><label for="'+px+'-attach">Lampiran bukti <span class="opt-note">(opsional)</span></label>'+
    (o.attach||keep?'<div class="att-prev">'+(o.attach?'<img src="'+o.attach+'" alt="Pratinjau lampiran">':'<button type="button" class="btn btn-sm" data-attach="'+esc(o.attachLeave||"")+'">📎 Lihat lampiran tersimpan</button>')+
      '<button type="button" class="btn btn-sm" data-act="attach-clear" data-px="'+px+'">Hapus lampiran</button></div>':
      '<input type="file" id="'+px+'-attach" accept="image/*" data-attach-px="'+px+'">')+
    '<span class="hint">Foto bukti kendala, misalnya kondisi lalu lintas atau surat dokter. Format JPG/PNG, otomatis diperkecil.</span></div>';
}
function compressImage(file){
  return new Promise(function(res,rej){
    if(!file||!/^image\//.test(file.type)){rej(new Error("Pilih file gambar (JPG atau PNG)."));return}
    if(file.size>20*1024*1024){rej(new Error("Ukuran gambar terlalu besar (maksimal 20 MB)."));return}
    var u=URL.createObjectURL(file),img=new Image();
    img.onload=function(){var sc=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);
      var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      var d=c.toDataURL("image/jpeg",0.82);if(d.length>6.5*1024*1024){rej(new Error("Gambar masih terlalu besar setelah diperkecil."));return}res(d)};
    img.onerror=function(){URL.revokeObjectURL(u);rej(new Error("Gambar tidak bisa dibaca. Coba foto lain."))};img.src=u});
}
function attachBtn(l){return l.attach?'<div><button type="button" class="att-pill" data-attach="'+esc(l.id)+'" title="Lihat foto bukti">📎 Lihat bukti</button></div>':''}
async function openAttachment(id){
  var l=state.leaves.concat(state.team?state.team.leaves:[]).find(function(x){return x.id===id});
  setBusy(true);
  try{var r=await call("getAttachment",token,id),src="data:"+r.mime+";base64,"+r.data;
    dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Lampiran bukti</h2><div class="s">'+(l?esc(empName(l.empId))+' · '+esc(TYPES[l.type].label)+' · '+esc(whenText(l)):'')+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
      '<div class="dlg-body"><img class="att-full" src="'+src+'" alt="Lampiran bukti"><div class="form-actions"><a class="btn" href="'+src+'" download="'+esc(r.name||"lampiran.jpg")+'">Unduh</a><button class="btn btn-primary" data-act="close">Tutup</button></div></div>';
    dlg.showModal()}
  catch(e){toast(e.message)}finally{setBusy(false)}
}

/* ================= Ekspor Riwayat pengajuan ke Excel (.xlsx) ================= */
var XLSX_URL="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
function loadXlsx(){return new Promise(function(res,rej){if(window.XLSX){res(window.XLSX);return}
  var sc=document.createElement("script");sc.src=XLSX_URL;sc.onload=function(){window.XLSX?res(window.XLSX):rej(new Error("Pustaka Excel gagal dimuat."))};sc.onerror=function(){rej(new Error("Pustaka Excel gagal dimuat. Periksa koneksi internet."))};document.head.appendChild(sc)})}
async function exportRiwayat(){
  if(!canWrite())return;
  var rows=(ui.rwRows||[]).slice().sort(function(a,b){return a.start<b.start?-1:a.start>b.start?1:0});
  if(!rows.length){toast("Tidak ada data untuk diekspor. Ubah filter terlebih dulu.");return}
  setBusy(true);
  try{
    var X=await loadXlsx();
    var head=["No.","Tanggal Pengajuan","Waktu Input","Nama","Divisi","Jabatan","Kelompok","Jenis","Tanggal Mulai","Tanggal Selesai","Jam","Detail","Jumlah Hari","Status","Disetujui Director","Diputuskan Oleh","Tanggal Keputusan","Catatan","Lampiran"];
    var dt=function(s){if(!s)return "";var p=String(s).split("-");return new Date(+p[0],+p[1]-1,+p[2])};
    var data=[head].concat(rows.map(function(l,i){var e=emp(l.empId)||{};return [i+1,dt(l.submitted),l.createdAt?new Date(l.createdAt):"",e.name||empName(l.empId),e.dept||"",e.title||"",kindOf(l.type)==="izin"?"Izin":"Cuti",TYPES[l.type].label,dt(l.start),isTime(l.type)?"":dt(l.end),timesText(l),l.detail||"",isTime(l.type)?"":+l.days||0,STATUS[l.status].label,l.dirBy||"",isPend(l.status)?"":(l.approver||""),isPend(l.status)?"":dt(l.approvedAt),l.note||"",l.attach?"Ada":""]}));
    var ws=X.utils.aoa_to_sheet(data,{cellDates:true,dateNF:"dd/mm/yyyy"});
    for(var r=1;r<data.length;r++){[1,8,9,16].forEach(function(c){var a=X.utils.encode_cell({r:r,c:c});if(ws[a]&&ws[a].t==="d")ws[a].z="dd/mm/yyyy"});var w=X.utils.encode_cell({r:r,c:2});if(ws[w]&&ws[w].t==="d")ws[w].z="dd/mm/yyyy hh:mm"}
    ws["!cols"]=[5,14,16,24,16,18,9,30,13,13,26,20,10,20,18,18,15,50,10].map(function(w){return {wch:w}});
    ws["!autofilter"]={ref:X.utils.encode_range({s:{r:0,c:0},e:{r:data.length-1,c:head.length-1}})};
    ws["!freeze"]={xSplit:0,ySplit:1};
    var wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,"Riwayat "+ui.year);
    var info=[["Riwayat Pengajuan Cuti & Izin – Woori Consulting"],["Tahun",String(ui.year)],["Filter status",ui.fStatus?STATUS[ui.fStatus].label:"Semua"],["Filter jenis",ui.fType?(ui.fType==="quota"?"Memotong saldo":ui.fType==="kind:cuti"?"Semua cuti":ui.fType==="kind:izin"?"Semua izin":TYPES[ui.fType].label):"Semua"],["Filter divisi",ui.dept||"Semua"],["Pencarian",ui.q||"–"],["Jumlah data",rows.length],["Diekspor",new Date().toLocaleString("id-ID")+" oleh "+(me.name||me.username)]];
    var wi=X.utils.aoa_to_sheet(info);wi["!cols"]=[{wch:18},{wch:50}];X.utils.book_append_sheet(wb,wi,"Info");
    var fn="Riwayat-Pengajuan-"+ui.year+(ui.fStatus||ui.fType||ui.dept||ui.q?"-terfilter":"")+".xlsx";
    X.writeFile(wb,fn,{compression:true});
    toast(rows.length+" data diekspor ke "+fn);
  }catch(e){toast(e.message||"Ekspor gagal.")}finally{setBusy(false)}
}
