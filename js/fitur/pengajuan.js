/* Halaman karyawan & formulir pengajuan cuti/izin */
"use strict";

/* ================= Karyawan (User) ================= */
function viewUser(){
  var e=state.employees[0];
  if(!e)return '<div class="list"><div class="empty"><b>Akun Anda belum terhubung ke data karyawan.</b><br>Minta tim HRD menghubungkan akun Anda. Setelah itu, saldo dan riwayat cuti Anda akan muncul di sini.</div></div>';
  var y=String(ui.year),b=balanceOf(e,y),q=b.quota||1;
  var list=state.leaves.filter(function(l){return String(l.start).slice(0,4)===y}).sort(function(a,b){return a.start<b.start?1:-1});
  return '<div class="page-head"><div><h1>Halo, '+esc(String(e.name).split(" ")[0])+'</h1><p>'+esc([e.title,e.dept,e.empNo].filter(Boolean).join(" · "))+'</p></div>'+
    (ui.myForm?'':'<div class="row-btns"><button class="btn btn-primary" data-act="my-new">Ajukan cuti</button><button class="btn btn-izin" data-act="my-new-izin">Ajukan izin</button></div>')+'</div>'+
    (ui.myForm?myFormHTML():'')+
    '<section class="user-hero" aria-label="Saldo cuti tahunan">'+
      '<div><div class="bal-big"><span class="sisa '+sisaClass(b.left)+'" style="font-size:inherit">'+fNum(b.left)+'</span> <small>hari tersisa</small></div><div class="sub" style="margin:6px 0 0">Sisa cuti tahunan '+y+'</div></div>'+
      '<div><div class="meter" style="margin-top:0"><i style="width:'+Math.min(100,(b.opening+b.used)/q*100)+'%;background:var(--pine)"></i><i style="width:'+Math.min(100,b.pending/q*100)+'%;background:var(--amber)"></i></div>'+
      '<div class="legend"><span style="--c:var(--pine)">Terpakai '+fNum(b.opening+b.used)+' hari</span><span style="--c:var(--amber)">Menunggu persetujuan '+fNum(b.pending)+' hari</span><span style="--c:var(--grey-soft)">Kuota '+fNum(b.quota)+' hari</span></div></div>'+
    '</section>'+
    (function(){var up=unpaidOf(e,y);return up.total>0?'<div class="warn bad" style="margin:-8px 0 20px"><b>Unpaid Leave '+fNum(up.total)+' hari</b> pada '+y+'. Hari-hari ini tidak ditanggung cuti tahunan dan terkena potongan gaji.</div>':''})()+
    '<h2 style="font-size:17px;margin:0 0 12px">Riwayat cuti & izin '+y+'</h2>'+
    '<div class="list scroll rt"><table><thead><tr><th class="no">No.</th><th>Tanggal</th><th>Jenis</th><th class="num">Hari</th><th>Status</th><th>Diputuskan oleh</th><th>Catatan</th><th></th></tr></thead><tbody>'+
    (list.length?list.map(function(l,i){return '<tr>'+noTd(i)+'<td class="rt-title"><b class="only-m">'+esc(TYPES[l.type].label)+attachBtn(l)+'</b>'+whenText(l)+'<div class="s">Diajukan '+submittedText(l)+'</div></td><td class="hide-m">'+esc(TYPES[l.type].label)+attachBtn(l)+'</td><td class="num'+(isTime(l.type)?' hide-m':'')+'" data-label="Jumlah hari">'+daysCell(l)+'</td>'+
      '<td data-label="Status">'+chipT(l)+'</td><td data-label="Diputuskan oleh">'+decidedBy(l)+'</td><td data-label="Catatan" class="rt-block">'+esc(l.note||"–")+'</td><td class="rt-act">'+(isPend(l.status)?'<button class="btn btn-sm" data-cancel-my="'+esc(l.id)+'">Batalkan pengajuan</button>':'')+'</td></tr>'}).join(""):
      '<tr><td colspan="8"><div class="empty">Belum ada data cuti di tahun '+y+'.</div></td></tr>')+
    '</tbody></table></div>'+
    '<p class="sub" style="margin-top:14px">'+(me.role==="manager"?"Pengajuan Anda diputuskan oleh Director.":"Pengajuan Anda disetujui berjenjang: Manager divisi terlebih dulu, lalu Director.")+' Jika ada yang tidak sesuai, hubungi tim HRD.</p>'+viewMySlips();
}

/* ---- Formulir pengajuan oleh karyawan ---- */
var SELF_TYPES=CUTI_TYPES.concat(IZIN_TYPES);
/* Jumlah hari kerja selalu dihitung dari tanggal; "setengah hari" hanya untuk cuti 1 hari */
function calcDays(o){if(isTime(o.type))return 0;var auto=workdays(o.start,o.end);if(o.half&&o.start&&o.start===o.end&&auto>=1)return 0.5;if(o.half&&o.start!==o.end)o.half=false;return auto}
function daysText(o){var n=calcDays(o);return n?fNum(n)+" hari":""}
/* Keterangan di bawah pilihan Setengah hari */
function halfHint(o){
  if(!o.start||!o.end)return "Setengah hari hanya untuk cuti 1 hari: isi tanggal mulai dan selesai dengan tanggal yang sama.";
  if(o.start!==o.end)return "Tidak bisa dipilih: tanggal yang dipilih lebih dari 1 hari. Setengah hari hanya untuk tanggal mulai dan selesai yang sama.";
  if(!workdays(o.start,o.end))return "Tanggal ini hari Sabtu, Minggu, atau hari libur.";
  return o.half?"Dihitung 0,5 hari.":"Centang bila hanya setengah hari (pagi atau siang).";
}
function newMyForm(kind){return {type:kind==="izin"?"sakit":"tahunan",start:"",end:"",days:"",half:false,note:"",sub:"",contact:"",t1:"",t2:"",detail:""}}
function myFormHTML(){
  var f=ui.myForm,me0=state.employees[0]||{name:me.name||me.username};
  var anim=ui.myFormEnter;ui.myFormEnter=false;
  return '<section class="panel kind-panel kp-'+kindOf(f.type)+(anim?' form-enter':'')+'" style="margin-bottom:22px" aria-labelledby="m-title"><h2 id="m-title">'+(kindOf(f.type)==="izin"?"Ajukan izin":"Ajukan cuti")+'</h2>'+kindSeg(kindOf(f.type),"data-mykind")+'<div class="grid2">'+
    '<div class="field full"><label for="m-name">Nama</label><input id="m-name" readonly tabindex="-1" style="background:var(--grey-soft);cursor:not-allowed" value="'+esc(me0.name+([me0.title,me0.dept].filter(Boolean).length?" – "+[me0.title,me0.dept].filter(Boolean).join(", "):""))+'"><span class="hint">Terkunci, sesuai akun yang login.</span></div>'+
    (kindOf(f.type)==="izin"?'<div class="field full"><label>Kategori izin</label>'+izGrid(f.type,"data-myiztype")+'</div>':
      '<div class="field"><label for="m-type">Jenis cuti</label><select id="m-type" data-m="type">'+CUTI_TYPES.map(function(k){return '<option value="'+k+'"'+(f.type===k?" selected":"")+'>'+TYPES[k].label+(TYPES[k].quota?" (memotong saldo)":"")+'</option>'}).join("")+'</select></div>')+
    (isTime(f.type)?timeFieldsHTML(f,"m","data-m"):
    '<div class="field"><label for="m-days">Jumlah hari kerja</label><input id="m-days" readonly tabindex="-1" style="background:var(--grey-soft);cursor:not-allowed" value="'+esc(daysText(f))+'" placeholder="Pilih tanggal dulu">'+
      '<label class="check" style="margin-top:4px;font-size:13px"><input type="checkbox" id="m-half" data-m="half"'+(f.half?" checked":"")+(f.start&&f.start===f.end?"":" disabled")+'> Setengah hari</label><span class="hint" id="m-half-hint">'+halfHint(f)+'</span><span class="hint">Jumlah hari terhitung otomatis dari tanggal (tanpa Sabtu, Minggu, dan hari libur).</span></div>'+
    '<div class="field"><label for="m-start">Tanggal mulai</label><input type="date" id="m-start" data-m="start" value="'+esc(f.start)+'"></div>'+
    '<div class="field"><label for="m-end">Tanggal selesai</label><input type="date" id="m-end" data-m="end" value="'+esc(f.end)+'"></div>')+
    attachFieldHTML(f,"m")+
    '<div class="field full"><label for="m-note">Keperluan (apa dan di mana)</label>'+
      '<textarea id="m-note" data-m="note" maxlength="800" placeholder="Contoh: Menghadiri pernikahan adik di Bandung.">'+esc(f.note)+'</textarea>'+
      '<span class="hint" id="m-note-count" style="text-align:right">'+String(f.note||"").trim().length+' karakter (minimal 15)</span></div>'+
    (kindOf(f.type)==="izin"?'':
    '<div class="field"><label for="m-sub">Pengganti selama cuti <span class="opt-note">(opsional)</span></label><input id="m-sub" data-m="sub" maxlength="100" placeholder="Contoh: Andi – laporan pajak bulanan" value="'+esc(f.sub)+'"><span class="hint">Siapa yang menggantikan pekerjaan Anda. Boleh dikosongkan.</span></div>'+
    '<div class="field"><label for="m-contact">Kontak bila mendesak <span class="opt-note">(opsional)</span></label><input id="m-contact" data-m="contact" maxlength="60" inputmode="tel" placeholder="Contoh: WhatsApp 0812-3456-7890" value="'+esc(f.contact)+'"><span class="hint">Nomor WhatsApp atau telepon yang bisa dihubungi. Boleh dikosongkan.</span></div>')+
    '<div class="field full"><div class="calc" id="m-calc"></div></div>'+
  '</div><div class="err" id="m-err" role="alert"></div>'+
  '<div class="form-actions"><button class="btn" data-act="my-cancel-form">Batal</button><button class="btn btn-primary" data-act="my-submit" id="m-btn">Kirim pengajuan</button></div></section>';
}
function updateMyCalc(){
  var f=ui.myForm,el=document.getElementById("m-calc");if(!f||!el)return;
  if(isTime(f.type)){f.end=f.start;f.days="0";el.textContent=TYPES[f.type].label+" tidak memotong saldo cuti tahunan."+(f.type==="iz_lembur"?" Setelah disetujui, jam lembur otomatis tercatat di Penggajian.":"");el.style.background="";return}
  var auto=workdays(f.start,f.end),de=document.getElementById("m-days");
  f.days=String(calcDays(f)||"");if(de)de.value=daysText(f);
  var hc=document.getElementById("m-half");if(hc){hc.disabled=!(f.start&&f.start===f.end);hc.checked=!!f.half}
  var hh=document.getElementById("m-half-hint");if(hh){hh.textContent=halfHint(f);hh.style.color=f.start&&f.end&&f.start!==f.end?"var(--amber)":""}
  var e=state.employees[0];if(!e){el.textContent="";return}
  if(!validIso(f.start)||!validIso(f.end)){el.textContent="Pilih tanggal mulai dan selesai.";return}
  if(f.end<f.start){el.textContent="Tanggal selesai tidak boleh sebelum tanggal mulai.";return}
  var n=r1(f.days),b=balanceOf(e,+f.start.slice(0,4));
  var after=r1(b.left-n),over=TYPES[f.type].quota?Math.min(n,Math.max(0,-after)):0;
  el.textContent=f.type==="tanpagaji"?"Cuti di luar tanggungan dihitung sebagai Unpaid Leave dan terkena potongan gaji.":
    TYPES[f.type].quota?("Sisa cuti tahunan "+fNum(b.left)+" hari. Setelah pengajuan ini: "+fNum(after)+" hari."+(over>0?" "+fNum(over)+" hari melebihi saldo dan akan dihitung Unpaid Leave (potong gaji).":"")):
    (TYPES[f.type].label+" tidak memotong saldo cuti tahunan.");
  el.style.background=over>0||f.type==="tanpagaji"?"var(--red-soft)":"";
}
async function submitMyLeave(){
  var f=ui.myForm,err=document.getElementById("m-err"),btn=document.getElementById("m-btn");
  var tmM=isTime(f.type);if(tmM){f.end=f.start;var tcm=timeCheck(f,true);if(tcm){err.textContent=tcm;return}}
  if(!validIso(f.start)||!validIso(f.end)){err.textContent="Isi tanggal mulai dan tanggal selesai.";return}
  if(f.end<f.start){err.textContent="Tanggal selesai tidak boleh sebelum tanggal mulai.";return}
  if(!tmM&&!(r1(f.days)>0)){err.textContent="Jumlah hari kerja harus lebih dari 0.";return}
  function need(id,msg){err.textContent=msg;var el=document.getElementById(id);if(el)el.focus()}
  var minL=tmM?10:15;if(f.note.trim().length<minL)return need("m-note","Keperluan terlalu singkat. Tulis secara spesifik (minimal "+minL+" karakter).");
  var e0=state.employees[0];
  if(e0&&TYPES[f.type].quota){var left0=balanceOf(e0,+f.start.slice(0,4)).left,over0=Math.min(r1(f.days),Math.max(0,-r1(left0-r1(f.days))));
    if(over0>0&&!(await askConfirm({title:"Melebihi saldo cuti",message:"Sisa cuti tahunan Anda "+fNum(left0)+" hari. Sebanyak "+fNum(over0)+" hari dari pengajuan ini akan dihitung Unpaid Leave dan terkena potongan gaji.\n\nTetap ajukan?",ok:"Tetap ajukan"})))return}
  var sumLines=["Jenis: "+TYPES[f.type].label,"Tanggal: "+whenText(f)];
  if(!tmM)sumLines.push("Jumlah hari kerja: "+fNum(calcDays(f))+" hari");
  sumLines.push("Keperluan: "+f.note.trim());
  if(f.attach&&ATTACH_TYPES.indexOf(f.type)>-1)sumLines.push("Lampiran bukti: ada");
  var flow=me.role==="manager"?"Pengajuan akan diputuskan oleh Director.":"Pengajuan akan disetujui Manager divisi Anda, lalu Director.";
  if(!(await askConfirm({title:"Periksa sebelum mengirim",message:sumLines.join("\n")+"\n\n"+flow+" Status dan prosesnya bisa dilihat lewat tombol Lacak.",ok:"Ya, kirim",cancel:"Ubah lagi"})))return;
  btn.disabled=true;btn.textContent="Mengirim...";
  try{await run("submitLeave",[{type:f.type,start:f.start,end:f.end,days:calcDays(f),half:!!f.half,note:f.note,sub:kindOf(f.type)==="izin"?"":f.sub,contact:kindOf(f.type)==="izin"?"":f.contact,t1:f.t1,t2:f.t2,detail:f.detail,attach:ATTACH_TYPES.indexOf(f.type)>-1?(f.attach||""):""}],"Pengajuan terkirim dan menunggu persetujuan.");ui.myForm=null;render()}
  catch(x){err.textContent=x.message;btn.disabled=false;btn.textContent="Kirim pengajuan"}
}
