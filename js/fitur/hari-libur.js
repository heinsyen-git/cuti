/* Hari libur & ambil dari Google Kalender */
"use strict";

/* ================= Hari libur ================= */
function viewLibur(){
  var y=String(ui.year),list=state.holidays.filter(function(h){return h.date.slice(0,4)===y}).sort(function(a,b){return a.date<b.date?-1:1});
  list=sortBy(list,"libur",function(h,k){return k==="name"?h.name:h.date},function(h){return h.date});
  pruneMarks("libur",state.holidays.map(function(h){return h.date}));
  return '<div class="page-head"><div><h1>Hari libur '+y+'</h1><p>Tanggal di sini tidak dihitung sebagai hari kerja saat menginput cuti baru. Isi sesuai libur nasional dan cuti bersama yang berlaku. Data cuti yang sudah tersimpan tidak berubah otomatis.</p></div></div>'+
    '<div class="panel" style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap"><div><b>Ambil otomatis dari kalender Google</b><p class="sub" style="margin:4px 0 0">Libur nasional dan cuti bersama '+y+' dari kalender resmi "Hari Libur di Indonesia". Anda bisa memilih tanggal mana yang ditambahkan.</p></div><button class="btn btn-primary" data-act="fetch-hol" id="fh-btn">Ambil hari libur '+y+'</button></div>'+
    '<div class="panel" style="margin-bottom:18px"><div class="grid2 hol-form">'+
      '<div class="field"><label for="h-date">Tanggal</label><input type="date" id="h-date"></div>'+
      '<div class="field"><label for="h-name">Keterangan</label><input id="h-name" maxlength="150" placeholder="Contoh: Hari Raya Natal"></div>'+
      '<button class="btn" data-act="add-hol" id="h-btn">Tambah manual</button></div><div class="err" id="h-err" role="alert"></div></div>'+
    '<div style="display:flex;justify-content:space-between;align-items:center;margin:0 0 12px"><h2 style="font-size:17px">'+(ui.liburView==="daftar"?"Daftar hari libur":"Kalender "+y)+'</h2><div class="seg" role="group" aria-label="Tampilan"><button data-libur-view="kalender" aria-pressed="'+(ui.liburView!=="daftar")+'">Kalender</button><button data-libur-view="daftar" aria-pressed="'+(ui.liburView==="daftar")+'">Daftar</button></div></div>'+
    (ui.liburView==="daftar"?'':calendarYear(y))+
    (ui.liburView==="daftar"?markBar("libur")+'<div class="list scroll"><table><thead><tr>'+markTh("libur",list.map(function(h){return h.date}))+'<th class="no">No.</th>'+th("libur","date","Tanggal")+'<th>Hari</th>'+th("libur","name","Keterangan")+'<th></th></tr></thead><tbody>'+
    (list.length?list.map(function(h,i){return '<tr'+markRow("libur",h.date)+'>'+markTd("libur",h.date)+noTd(i)+'<td>'+fDate(h.date)+'</td><td>'+parse(h.date).toLocaleDateString(LOCALE,{weekday:"long"})+'</td><td>'+esc(h.name)+'</td><td>'+(me.role==="it"?'<button class="btn btn-sm btn-danger" data-del-hol="'+h.date+'">Hapus</button>':'')+'</td></tr>'}).join(""):
      '<tr><td colspan="6"><div class="empty">Belum ada hari libur untuk tahun '+y+'.</div></td></tr>')+
    '</tbody></table></div>':'');
}
/* Kalender 12 bulan: tanggal merah = libur nasional, oranye = cuti bersama */
function calendarYear(y){
  var H={};state.holidays.forEach(function(h){if(h.date.slice(0,4)===String(y))H[h.date]=h});
  var months=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  var wds=["Min","Sen","Sel","Rab","Kam","Jum","Sab"],today=todayIso(),edit=canWrite();
  var total=0,weekday=0;Object.keys(H).forEach(function(k){total++;var w=parse(k).getDay();if(w&&w!==6)weekday++});
  var html='<div class="cal-head"><div class="cal-legend"><span><i style="background:var(--red)"></i>Libur nasional</span><span><i style="background:var(--amber)"></i>Cuti bersama</span><span><i style="background:none;border:1px solid var(--red)"></i>Minggu (teks merah)</span><span><i style="box-shadow:inset 0 0 0 2px var(--pine)"></i>Hari ini</span></div>'+
    '<div class="sub">'+total+' hari libur di '+y+' · '+weekday+' jatuh di hari kerja</div></div><div class="cal-year">';
  for(var m=0;m<12;m++){
    var first=new Date(+y,m,1),days=new Date(+y,m+1,0).getDate(),start=first.getDay(),cells="",items=[],cnt=0;
    for(var b=0;b<start;b++)cells+='<span></span>';
    for(var d=1;d<=days;d++){
      var iso_=y+"-"+pad(m+1)+"-"+pad(d),w=(start+d-1)%7,h=H[iso_],cls="d";
      if(w===0)cls+=" sun";else if(w===6)cls+=" sat";
      if(h){cls+=/cuti bersama/i.test(h.name)?" cb":" hol";items.push('<li><b>'+d+'</b><span>'+esc(h.name)+'</span></li>');cnt++}
      else if(edit)cls+=" pick";
      if(iso_===today)cls+=" today";
      cells+='<button class="'+cls+'" data-cal-date="'+iso_+'"'+(h?' title="'+esc(fDate(iso_)+" – "+h.name)+'"':(edit?' title="Klik untuk menambah hari libur di tanggal ini"':''))+'>'+d+'</button>';
    }
    html+='<div class="cal-m"><h3>'+months[m]+(cnt?'<span>'+cnt+' libur</span>':'')+'</h3><div class="cal-g">'+wds.map(function(x,i){return '<div class="wd'+(i===0?" sun":"")+'">'+x+'</div>'}).join("")+cells+'</div>'+(items.length?'<ul class="cal-list">'+items.join("")+'</ul>':'')+'</div>';
  }
  return html+'</div>';
}
async function addHoliday(){
  var d=document.getElementById("h-date").value,n=document.getElementById("h-name").value.trim(),err=document.getElementById("h-err");
  if(!validIso(d)){err.textContent="Pilih tanggal.";return}
  if(!n){err.textContent="Isi keterangan hari libur.";return}
  try{await run("saveHoliday",[{date:d,name:n}],"Hari libur ditambahkan")}catch(x){err.textContent=x.message}
}

/* ---- Ambil hari libur dari kalender Google ---- */
var holCandidates=[];
async function fetchHol(){
  var btn=document.getElementById("fh-btn");btn.disabled=true;btn.textContent="Mengambil...";
  try{setBusy(true);holCandidates=await call("fetchHolidays",token,ui.year);openHolPicker()}
  catch(e){toast(e.message)}
  finally{setBusy(false);btn.disabled=false;btn.textContent="Ambil hari libur "+ui.year}
}
function openHolPicker(){
  var list=holCandidates,y=ui.year;
  var label={"libur nasional":"Libur nasional","cuti bersama":"Cuti bersama","peringatan":"Hari peringatan (bukan libur)"};
  var rows=list.length?list.map(function(h,i){
    return '<label class="opt hol" style="margin-bottom:6px;'+(h.exists?'opacity:.55;cursor:default':'')+'"><input type="checkbox" data-hol-i="'+i+'"'+(h.exists?' disabled checked':(h.suggested?' checked':''))+'>'+
      '<div><b>'+fDate(h.date)+' – '+esc(h.name)+'</b><span>'+label[h.kind]+(h.weekend?' · jatuh di akhir pekan':'')+(h.exists?' · sudah ada di daftar':'')+'</span></div></label>';
  }).join(""):'<p class="sub">Kalender Google belum memuat hari libur untuk tahun '+y+'. Biasanya tersedia setelah pemerintah menetapkan SKB libur nasional.</p>';
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Hari libur '+y+' dari kalender Google</h2><div class="s">Centang tanggal yang ingin ditambahkan. Hari peringatan sengaja tidak dicentang karena bukan hari libur.</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body">'+rows+
  '<div class="warn">Periksa kembali dengan SKB libur nasional dan cuti bersama yang berlaku. Bila kebijakan kantor menganggap cuti bersama memotong cuti tahunan, jangan centang cuti bersama di sini; catat sebagai Cuti tahunan pada tanggal tersebut untuk setiap karyawan.</div>'+
  '<div class="err" id="hp-err" role="alert"></div>'+
  '<div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="save-hol-picked" id="hp-btn">Tambahkan yang dicentang</button></div></div>';
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
}
async function saveHolPicked(){
  var picked=[].slice.call(document.querySelectorAll("[data-hol-i]")).filter(function(c){return c.checked&&!c.disabled}).map(function(c){var h=holCandidates[+c.dataset.holI];return {date:h.date,name:h.name}});
  var err=document.getElementById("hp-err"),btn=document.getElementById("hp-btn");
  if(!picked.length){err.textContent="Belum ada tanggal baru yang dicentang.";return}
  btn.disabled=true;btn.textContent="Menyimpan...";
  try{await run("addHolidays",[picked],picked.length+" hari libur ditambahkan");dlg.close()}
  catch(x){err.textContent=x.message;btn.disabled=false;btn.textContent="Tambahkan yang dicentang"}
}
