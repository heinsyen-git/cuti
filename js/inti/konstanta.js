/* Jenis cuti/izin, status, peran akun, variabel bersama */
"use strict";

/* ================= Konstanta ================= */
var TYPES={
  tahunan:{label:"Cuti tahunan",quota:true,kind:"cuti"},
  izin:{label:"Izin tidak masuk",quota:false,kind:"izin",desc:"Tidak masuk kerja seharian atau lebih"},
  sakit:{label:"Izin sakit",quota:false,kind:"izin",desc:"Tidak masuk karena sakit (boleh diajukan mundur)"},
  penting:{label:"Cuti alasan penting",quota:false,kind:"cuti"},
  melahirkan:{label:"Cuti melahirkan",quota:false,kind:"cuti"},
  tanpagaji:{label:"Cuti di luar tanggungan",quota:false,kind:"cuti"},
  bersama:{label:"Cuti bersama",quota:true,hidden:true,kind:"cuti"},  /* tidak ditawarkan lagi; hanya untuk data lama */
  /* izin per jam, sesuai formulir Surat Izin */
  iz_telat:{label:"Izin terlambat masuk",quota:false,kind:"izin",desc:"Diajukan sehari sebelumnya, datang sebelum pukul 10.00",time:{t1:"Jam datang",t1Max:"10:00",dayBefore:1}},
  iz_pulang:{label:"Izin pulang lebih awal",quota:false,kind:"izin",desc:"Pulang mulai pukul 15.00",time:{t2:"Jam pulang",t2Min:"15:00"}},
  iz_telatpulang:{label:"Izin terlambat masuk / pulang lebih awal",quota:false,kind:"izin",desc:"Datang sebelum 10.00 dan pulang mulai 15.00",time:{t1:"Jam datang",t1Max:"10:00",t2:"Jam pulang",t2Min:"15:00"}},
  iz_antar:{label:"Izin antar waktu",quota:false,kind:"izin",desc:"Keluar lalu kembali lagi ke kantor",time:{t1:"Jam keluar",t2:"Jam kembali",order:1}},
  iz_keluar:{label:"Izin keluar kantor",quota:false,kind:"izin",desc:"Langsung ke tujuan atau berangkat dari kantor",time:{t1:"Jam berangkat",detail:["Berangkat dari kantor","Langsung dari rumah"]}},
  iz_langsung:{label:"Izin langsung pulang",quota:false,kind:"izin",desc:"Pulang tanpa absen pulang",time:{t1:"Jam meninggalkan kantor"}},
  iz_lembur:{label:"Izin lembur",quota:false,kind:"izin",desc:"Setelah disetujui otomatis tercatat di Penggajian",time:{t1:"Jam mulai",t2:"Jam selesai",order:1,anyDay:1}}
};
function isPend(st){return st==="pending"||st==="pending_mgr"||st==="pending_dir"}
var HRD_FINAL=false;   /* samakan dengan HRD_FINAL di Kode.gs */
var CUTI_TYPES=["tahunan","penting","melahirkan","tanpagaji"],IZIN_TYPES=["sakit","izin","iz_telat","iz_pulang","iz_telatpulang","iz_antar","iz_keluar","iz_langsung","iz_lembur"];
function isTime(t){return !!(TYPES[t]&&TYPES[t].time)}
function kindOf(t){return (TYPES[t]&&TYPES[t].kind)||"cuti"}
function timesText(l){var T=TYPES[l.type]&&TYPES[l.type].time;if(!T)return "";var a=[];
  if(T.t1&&l.t1)a.push(T.t1.replace(/^Jam /,"").toLowerCase()+" "+String(l.t1).replace(":","."));
  if(T.t2&&l.t2)a.push(T.t2.replace(/^Jam /,"").toLowerCase()+" "+String(l.t2).replace(":","."));
  return a.join(" · ")}
function whenText(l){return isTime(l.type)?fDate(l.start)+(timesText(l)?", "+timesText(l):"")+(l.detail?" · "+l.detail:""):fRange(l.start,l.end)}
function daysCell(l){return isTime(l.type)?"–":fNum(l.days)}
/* periksa jam izin sesuai aturan formulir */
function timeCheck(o,self){var T=TYPES[o.type].time;if(!T)return "";
  if(!validIso(o.start))return "Isi tanggal izin.";
  if(T.t1&&!o.t1)return "Isi "+T.t1.toLowerCase()+".";
  if(T.t2&&!o.t2)return "Isi "+T.t2.toLowerCase()+".";
  if(T.t1Max&&o.t1>T.t1Max)return T.t1+" paling lambat pukul "+T.t1Max.replace(":",".")+".";
  if(T.t2Min&&o.t2<T.t2Min)return T.t2+" paling cepat pukul "+T.t2Min.replace(":",".")+".";
  if(T.order&&o.t2<=o.t1)return T.t2+" harus setelah "+T.t1.toLowerCase()+".";
  if(self&&T.dayBefore&&o.start<=todayIso())return "Izin terlambat masuk diajukan paling lambat sehari sebelumnya.";
  return ""}
/* isian tanggal & jam untuk izin per jam; attr = data-f (HRD) atau data-m (karyawan) */
function timeFieldsHTML(o,px,attr){var T=TYPES[o.type].time;
  return '<div class="field"><label for="'+px+'-start">Tanggal izin</label><input type="date" id="'+px+'-start" '+attr+'="start" value="'+esc(o.start)+'"></div>'+
    (T.t1?'<div class="field"><label for="'+px+'-t1">'+T.t1+'</label><input type="time" id="'+px+'-t1" '+attr+'="t1" value="'+esc(o.t1||"")+'"'+(T.t1Max?' max="'+T.t1Max+'"':'')+'>'+(T.t1Max?'<span class="hint">Paling lambat pukul '+T.t1Max.replace(":",".")+'</span>':'')+'</div>':'')+
    (T.t2?'<div class="field"><label for="'+px+'-t2">'+T.t2+'</label><input type="time" id="'+px+'-t2" '+attr+'="t2" value="'+esc(o.t2||"")+'"'+(T.t2Min?' min="'+T.t2Min+'"':'')+'>'+(T.t2Min?'<span class="hint">Paling cepat pukul '+T.t2Min.replace(":",".")+'</span>':'')+'</div>':'')+
    (T.detail?'<div class="field"><label for="'+px+'-detail">Berangkat dari</label><select id="'+px+'-detail" '+attr+'="detail">'+T.detail.map(function(x){return '<option'+(o.detail===x?" selected":"")+'>'+x+'</option>'}).join("")+'</select></div>':'');
}
function izGrid(cur,attr){return '<div class="iz-grid" role="group" aria-label="Kategori izin">'+IZIN_TYPES.map(function(k){return '<button type="button" class="iz-btn" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'"><b>'+TYPES[k].label+'</b><span>'+(TYPES[k].desc||"")+'</span></button>'}).join("")+'</div>'}
var KIND_INFO={cuti:{icon:"🌴",title:"Cuti",sub:"Cuti tahunan, alasan penting, melahirkan, di luar tanggungan"},izin:{icon:"🕒",title:"Izin",sub:"Sakit, terlambat, pulang awal, keluar kantor, lembur"}};
/* kartu besar pilihan Cuti / Izin; pressed = kartu yang sedang dipilih (kosong = keduanya tombol aksi) */
function kindSeg(kind,attr){return '<div class="kind-cards" role="group" aria-label="Jenis pengajuan">'+["cuti","izin"].map(function(k){var I=KIND_INFO[k];
  return '<button type="button" class="kind-card k-'+k+'" '+attr+'="'+k+'"'+(kind!=null?' aria-pressed="'+(kind===k)+'"':'')+'><span class="kc-ico" aria-hidden="true">'+I.icon+'</span><span class="kc-txt"><b>'+(kind==null?"Ajukan ":"")+I.title+'</b><span>'+I.sub+'</span></span></button>'}).join("")+'</div>'}
var STATUS={approved:{label:"Disetujui",cls:"st-ok"},pending:{label:"Menunggu persetujuan",cls:"st-wait"},pending_mgr:{label:"Menunggu Manager",cls:"st-wait"},pending_dir:{label:"Menunggu Director",cls:"st-wait"},rejected:{label:"Ditolak",cls:"st-no"}};
var CLIENT_VERSION="2026.12.08-2";   /* harus sama dengan APP_VERSION di Kode.gs */
var ROLE={it:"Administrator / IT",hrd:"Admin HRD",payroll:"Admin Payroll",director:"Director",manager:"Manager",user:"Karyawan"};
function isStaff(r){return r==="user"||r==="manager"}
/* Label status: pengajuan manager yang sudah disetujui Director ditampilkan "Menunggu Admin HRD" */
function chipL(l){var lb=l.status==="pending"&&l.dirBy?"Menunggu Admin HRD":STATUS[l.status].label;return '<span class="chip '+STATUS[l.status].cls+'">'+lb+'</span>'}
/* Status yang bisa diklik untuk membuka tracking */
function chipT(l){return '<button class="chip-btn" data-track="'+esc(l.id)+'" title="Lihat tracking pengajuan">'+chipL(l)+'<span class="trk">Lacak</span></button>'}
/* Siapa yang memutuskan: Director (tahap 1) dan Admin HRD (tahap 2) */
function decidedBy(l){
  var out=[];
  if(l.dirBy)out.push('<div>'+esc(l.dirBy)+'<div class="s">Director'+(l.dirAt?' · '+fShort(l.dirAt):'')+'</div></div>');
  var dirRejected=l.status==="rejected"&&l.dirBy&&l.approver===l.dirBy;
  if(l.approver&&!dirRejected)out.push('<div'+(out.length?' style="margin-top:6px"':'')+'>'+esc(l.approver)+(l.approvedAt?'<div class="s">'+(l.dirBy?'Admin HRD · ':'')+fShort(l.approvedAt)+'</div>':'')+'</div>');
  return out.join("")||"–";
}

var state={employees:[],leaves:[],holidays:[],users:[]},me=null,sheetUrl="",TODAY=null;
var ui={liburView:"kalender",fType:"",myForm:null,marks:{riwayat:{},karyawan:{},libur:{},pengguna:{}},tab:"saldo",year:new Date().getFullYear(),q:"",dept:"",fStatus:"",lowOnly:false,draft:null,editId:null,busy:0};
var TOKEN_KEY="bukuCutiToken",token=null;
try{token=sessionStorage.getItem(TOKEN_KEY)}catch(e){}
var app=document.getElementById("app"),dlg=document.getElementById("dlg");
var forcedPw=false;
