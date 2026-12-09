/* Penggajian (tersembunyi di Pengaturan) */
"use strict";

/* ================= Penggajian (Administrator / IT dan Admin Payroll) ================= */
function fRp(v){return "Rp "+Math.round(+v||0).toString().replace(/\B(?=(\d{3})+(?!\d))/g,".")}
function payPeriod(){if(!ui.payMonth)ui.payMonth=+String(TODAY).slice(5,7);return ui.year+"-"+pad(ui.payMonth)}
function periodLabel(p){return MONTHS_ID[+p.slice(5,7)-1]+" "+p.slice(0,4)}
function loadPay(){
  var p=payPeriod();if(ui.payLoading===p)return;ui.payLoading=p;
  call("getPayroll",token,p).then(function(r){ui.pay=r;ui.payLoading=null;render()}).catch(function(e){ui.payLoading=null;ui.payErr=e.message;render();toast(e.message)});
}
async function payRun(fn,args,okMsg){
  setBusy(true);
  try{var r=await call.apply(null,[fn,token].concat(args||[]));if(r&&r.period){ui.pay=r}render();if(okMsg)toast(okMsg);return r}
  catch(e){toast(e.message);throw e}finally{setBusy(false)}
}
var PAY_SUBS=[["proses","Proses gaji"],["data","Data gaji"],["lembur","Lembur"],["atur","Pengaturan gaji"]];
function viewGaji(){
  var p=payPeriod(),P=ui.pay;
  if(!P||P.period!==p){loadPay();return '<div class="loading" role="status"><span class="woori-icon" aria-hidden="true"></span><span class="sr-only">Memuat data gaji</span></div>'}
  var sub=ui.paySub||"proses";
  var head='<div class="page-head"><div><h1>Penggajian '+esc(periodLabel(p))+'</h1><p>Gaji pokok + tunjangan + lembur − (PPh 21 + BPJS + potongan absen). Data gaji hanya bisa dilihat Administrator / IT dan Admin Payroll.</p></div></div>'+
    '<div class="filters no-print" style="align-items:center"><select id="pay-month" aria-label="Bulan">'+MONTHS_ID.map(function(m,i){return '<option value="'+(i+1)+'"'+(ui.payMonth===i+1?" selected":"")+'>'+m+'</option>'}).join("")+'</select>'+

    '<span class="sub">Tahun mengikuti pilihan di kanan atas ('+ui.year+')</span></div>';
  return head+(sub==="data"?viewPayData(P):sub==="lembur"?viewPayOt(P):sub==="atur"?viewPaySet(P):viewPayRun(P));
}
var PAY_METHOD={gross:"Gross (dipotong dari gaji karyawan)",grossup:"Gross-up (ditanggung lewat tunjangan PPh)",net:"Net (ditanggung perusahaan)"};
function viewPayRun(P){
  var st=P.status,locked=st==="locked",q=String(ui.payQ||"").trim().toLowerCase();
  var slips=P.slips.filter(function(s){return !q||[s.name,s.dept].join(" ").toLowerCase().indexOf(q)>-1}).sort(function(a,b){return (a.dept||"").localeCompare(b.dept||"","id")||a.name.localeCompare(b.name,"id")});
  var tot={bruto:0,pot:0,net:0,co:0,pph:0};
  P.slips.forEach(function(s){tot.bruto+=s.bruto;tot.net+=s.netto;tot.pot+=s.bruto-s.netto;tot.pph+=s.pph;tot.co+=s.kesP+s.jhtP+s.jpP+s.jkk+s.jkm+(s.method==="net"?s.pph:0)});
  var noSal=P.salary.filter(function(x){return !x.sal||!x.sal.gp}).length;
  var chip=st==="locked"?'<span class="chip st-ok">Dikunci</span>':st==="draft"?'<span class="chip st-wait">Draft</span>':'<span class="chip st-off">Belum dihitung</span>';
  return '<div class="filters no-print" style="align-items:center">'+chip+
      (!locked?'<button class="btn btn-primary" data-act="pay-calc">'+(st==="draft"?"Hitung ulang":"Hitung gaji")+'</button>':'')+
      (st==="draft"?'<button class="btn" data-act="pay-lock">Kunci periode</button>':'')+
      (locked&&me.role==="it"?'<button class="btn" data-act="pay-unlock">Buka kunci</button>':'')+
      (st!=="empty"?'<button class="btn" data-act="pay-print">Cetak rekap</button>':'')+
      (locked?'<button class="btn" data-act="pay-send">Kirim slip ke email</button>':'')+
      '<span class="sub" style="margin-left:auto">Metode PPh 21: '+esc(PAY_METHOD[P.settings.PPH_METODE]||P.settings.PPH_METODE)+'</span></div>'+
    (noSal?'<div class="banner warn no-print">'+noSal+' karyawan aktif belum punya data gaji dan tidak ikut dihitung. Lengkapi di menu <b>Data gaji</b>.</div>':'')+
    (st==="draft"?'<div class="banner no-print" style="background:var(--surface-2)">Periksa hasil hitung, lalu klik <b>Kunci periode</b>. Setelah dikunci, slip bisa dilihat karyawan dan dikirim lewat email.</div>':'')+
    '<div class="rep-head"><div class="t">Rekap Gaji – Woori Consulting</div><div class="m">Periode: '+esc(periodLabel(P.period))+' · Status: '+(locked?"Dikunci":st==="draft"?"Draft":"Belum dihitung")+' · '+P.slips.length+' karyawan</div></div>'+
    '<div class="tiles"><div class="tile" style="--c:var(--ink)"><b>'+fRp(tot.bruto)+'</b><span>Total penghasilan bruto</span></div><div class="tile" style="--c:var(--red)"><b>'+fRp(tot.pot)+'</b><span>Total potongan karyawan</span></div>'+
      '<div class="tile" style="--c:var(--pine)"><b>'+fRp(tot.net)+'</b><span>Total gaji bersih (transfer)</span></div><div class="tile" style="--c:var(--amber)"><b>'+fRp(tot.co)+'</b><span>Iuran ditanggung perusahaan</span></div></div>'+
    '<div class="filters no-print"><input id="pay-q" type="search" placeholder="Cari nama atau divisi" value="'+esc(ui.payQ||"")+'" aria-label="Cari"></div>'+
    '<div class="list scroll"><table><thead><tr><th class="no">No.</th><th>Nama</th><th class="num">Gaji + tunjangan</th><th class="num">Lembur</th><th class="num">Potongan absen</th><th class="num">BPJS karyawan</th><th class="num">PPh 21</th><th class="num">Gaji bersih</th><th class="no-print"></th></tr></thead><tbody>'+
    (slips.length?slips.map(function(s,i){return '<tr>'+noTd(i)+'<td><b>'+esc(s.name)+'</b><div class="s">'+esc(s.dept||"–")+' · '+esc(s.tarif)+'</div></td>'+
      '<td class="num">'+fRp(s.gp+s.tt+s.ttt+s.tunjLain+s.tunjPph)+'</td><td class="num">'+(s.lembur?fRp(s.lembur)+'<div class="s">'+fNum(s.jam)+' jam</div>':'–')+'</td>'+
      '<td class="num">'+(s.potAbsen?fRp(s.potAbsen)+'<div class="s">'+fNum(s.hariPotong)+' hari</div>':'–')+'</td><td class="num">'+fRp(s.kesK+s.jhtK+s.jpK)+'</td>'+
      '<td class="num">'+fRp(s.pph)+(s.method==="net"?'<div class="s">ditanggung</div>':'')+'</td><td class="num"><b>'+fRp(s.netto)+'</b></td>'+
      '<td class="act-cell no-print"><button class="btn btn-sm" data-payslip="'+esc(s.empId)+'">Slip</button>'+(!locked?'<button class="btn btn-sm" data-payedit="'+esc(s.empId)+'">Ubah</button>':'')+'</td></tr>'}).join("")+
      '<tr class="rep-total"><td></td><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num">'+fRp(tot.pph)+'</td><td class="num">'+fRp(tot.net)+'</td><td class="no-print"></td></tr>'
      :'<tr><td colspan="9"><div class="empty">'+(st==="empty"?'Gaji periode ini belum dihitung. Lengkapi <b>Data gaji</b> dan <b>Lembur</b>, lalu klik <b>Hitung gaji</b>.':'Tidak ada data yang cocok dengan pencarian.')+'</div></td></tr>')+
    '</tbody></table></div>'+
    '<p class="sub" style="margin-top:10px">Potongan absen = (gaji pokok + tunjangan tetap) ÷ hari kerja × hari dipotong (Unpaid Leave dari data cuti + hari alpha). PPh 21 Januari–November memakai TER; Desember dihitung setahun (Pasal 17) dari periode yang sudah dikunci.</p>';
}
function viewPayData(P){
  var q=String(ui.payQ||"").trim().toLowerCase(),rows=P.salary.filter(function(x){return !q||[x.name,x.dept,x.title].join(" ").toLowerCase().indexOf(q)>-1}).sort(function(a,b){return (a.dept||"").localeCompare(b.dept||"","id")||a.name.localeCompare(b.name,"id")});
  return '<div class="filters"><input id="pay-q" type="search" placeholder="Cari nama atau divisi" value="'+esc(ui.payQ||"")+'" aria-label="Cari"><span class="sub" style="margin-left:auto">'+P.salary.filter(function(x){return x.sal&&x.sal.gp}).length+' dari '+P.salary.length+' karyawan aktif sudah punya data gaji</span></div>'+
    '<div class="list scroll"><table><thead><tr><th class="no">No.</th><th>Nama</th><th class="num">Gaji pokok</th><th class="num">Tunjangan tetap</th><th class="num">Tunjangan tidak tetap</th><th>PTKP</th><th>BPJS</th><th>Rekening</th><th></th></tr></thead><tbody>'+
    (rows.length?rows.map(function(x,i){var s=x.sal;return '<tr>'+noTd(i)+'<td><b>'+esc(x.name)+'</b><div class="s">'+esc([x.dept,x.title].filter(Boolean).join(" · ")||"–")+'</div></td>'+
      (s?'<td class="num">'+fRp(s.gp)+'</td><td class="num">'+fRp(s.tt)+'</td><td class="num">'+fRp(s.ttt)+'</td><td>'+esc(s.ptkp)+(s.npwp?'':'<div class="s">tanpa NPWP</div>')+'</td><td>'+[s.kes?"Kes":"",s.tk?"TK":""].filter(Boolean).join(" + ")+'</td><td>'+esc([s.bank,s.rek].filter(Boolean).join(" ")||"–")+'</td>'
        :'<td colspan="6"><span style="color:var(--amber)">Belum ada data gaji</span></td>')+
      '<td class="act-cell"><button class="btn btn-sm" data-saledit="'+esc(x.empId)+'">'+(s?"Ubah":"Isi")+'</button></td></tr>'}).join(""):'<tr><td colspan="9"><div class="empty">Tidak ada karyawan aktif.</div></td></tr>')+
    '</tbody></table></div><p class="sub" style="margin-top:10px">Tunjangan tetap ikut menjadi dasar BPJS, lembur, dan potongan absen. Tunjangan tidak tetap (misalnya transport dan makan) hanya ditambahkan ke penghasilan.</p>';
}
function otUnits(h,t){h=+h||0;return t==="libur"?Math.min(h,8)*2+Math.min(Math.max(h-8,0),1)*3+Math.max(h-9,0)*4:Math.min(h,1)*1.5+Math.max(h-1,0)*2}
function viewPayOt(P){
  var sal={};P.salary.forEach(function(x){sal[x.empId]=x.sal});
  var locked=P.status==="locked",list=P.overtime.slice().sort(function(a,b){return a.date<b.date?-1:1});
  return '<div class="filters" style="align-items:center">'+(!locked?'<button class="btn btn-primary" data-act="ot-add">Tambah lembur</button>':'<span class="chip st-ok">Periode dikunci</span>')+'<span class="sub" style="margin-left:auto">'+list.length+' catatan · '+fNum(list.reduce(function(a,o){return a+o.hours},0))+' jam</span></div>'+
    '<div class="list scroll"><table><thead><tr><th class="no">No.</th><th>Tanggal</th><th>Nama</th><th class="num">Jam</th><th>Jenis hari</th><th class="num">Perkiraan upah</th><th>Keterangan</th><th></th></tr></thead><tbody>'+
    (list.length?list.map(function(o,i){var s=sal[o.empId],est=s?Math.round(otUnits(o.hours,o.dayType)*(s.gp+s.tt)/(P.settings.LEMBUR_PEMBAGI||173)):0;
      return '<tr>'+noTd(i)+'<td>'+fDate(o.date)+'</td><td><b>'+esc(o.name)+'</b></td><td class="num">'+fNum(o.hours)+'</td><td>'+(o.dayType==="libur"?'<span class="chip st-no">Hari libur</span>':'Hari kerja')+'</td><td class="num">'+(s?fRp(est):'<span class="s">belum ada data gaji</span>')+'</td><td>'+esc(o.note||"–")+'</td>'+
      '<td class="act-cell">'+(!locked?'<button class="btn btn-sm btn-danger" data-otdel="'+esc(o.id)+'">Hapus</button>':'')+'</td></tr>'}).join(""):'<tr><td colspan="8"><div class="empty">Belum ada lembur di periode ini.</div></td></tr>')+
    '</tbody></table></div><p class="sub" style="margin-top:10px">Upah lembur per jam = (gaji pokok + tunjangan tetap) ÷ '+(P.settings.LEMBUR_PEMBAGI||173)+'. Hari kerja: jam pertama 1,5×, berikutnya 2×. Hari libur (Sabtu, Minggu, atau hari libur): 8 jam pertama 2×, jam ke-9 3×, jam ke-10 dan seterusnya 4×. Setelah lembur ditambah atau dihapus, klik <b>Hitung ulang</b> di Proses gaji.</p>';
}
var PAY_SET_LABEL={BPJS_KES_KARYAWAN:"BPJS Kesehatan karyawan (%)",BPJS_KES_PERUSAHAAN:"BPJS Kesehatan perusahaan (%)",BPJS_KES_BATAS:"Batas upah BPJS Kesehatan (Rp)",JHT_KARYAWAN:"JHT karyawan (%)",JHT_PERUSAHAAN:"JHT perusahaan (%)",JP_KARYAWAN:"JP karyawan (%)",JP_PERUSAHAAN:"JP perusahaan (%)",JP_BATAS:"Batas upah JP (Rp)",JKK:"JKK perusahaan (%)",JKM:"JKM perusahaan (%)",LEMBUR_PEMBAGI:"Pembagi upah lembur per jam",BIAYA_JABATAN_PERSEN:"Biaya jabatan (%)",BIAYA_JABATAN_MAKS_BULAN:"Biaya jabatan maksimal per bulan (Rp)",TANPA_NPWP_TAMBAHAN:"Tambahan PPh tanpa NPWP (%)"};
function viewPaySet(P){
  var S=P.settings;
  return '<section class="panel" style="max-width:860px"><h2>Pengaturan gaji</h2><div class="grid2">'+
    '<div class="field full"><label for="ps-PPH_METODE">Metode PPh 21</label><select id="ps-PPH_METODE">'+Object.keys(PAY_METHOD).map(function(k){return '<option value="'+k+'"'+(S.PPH_METODE===k?" selected":"")+'>'+PAY_METHOD[k]+'</option>'}).join("")+'</select><span class="hint">Pastikan sesuai kebijakan perusahaan bersama bagian keuangan.</span></div>'+
    Object.keys(PAY_SET_LABEL).map(function(k){return '<div class="field"><label for="ps-'+k+'">'+PAY_SET_LABEL[k]+'</label><input id="ps-'+k+'" inputmode="decimal" value="'+esc(String(S[k]).replace(".",","))+'"></div>'}).join("")+
    '</div><div class="err" id="ps-err" role="alert"></div><div class="form-actions"><button class="btn btn-primary" data-act="payset-save">Simpan pengaturan</button></div>'+
    '<p class="sub" style="margin-top:12px">Tarif TER PPh 21 bulanan (kategori A, B, C) tersimpan di sheet <b>Tarif TER</b> dan bisa diperbarui bila ada aturan baru. Batas upah JP biasanya naik setiap Maret. Hasil perhitungan sebaiknya dicocokkan dengan konsultan pajak atau bagian keuangan sebelum dipakai resmi.</p></section>';
}
function openSalaryForm(empId){
  var x=ui.pay.salary.find(function(r){return r.empId===empId});if(!x)return;var s=x.sal||{gp:"",tt:0,ttt:0,ptkp:"TK/0",npwp:true,kes:true,tk:true,bank:"",rek:""};
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Data gaji '+esc(x.name)+'</h2><div class="s">'+esc([x.dept,x.title].filter(Boolean).join(" · "))+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div class="grid2">'+
    '<div class="field"><label for="sl-gp">Gaji pokok (Rp)</label><input id="sl-gp" inputmode="numeric" value="'+esc(s.gp)+'"></div>'+
    '<div class="field"><label for="sl-tt">Tunjangan tetap (Rp)</label><input id="sl-tt" inputmode="numeric" value="'+esc(s.tt)+'"><span class="hint">Misalnya tunjangan jabatan</span></div>'+
    '<div class="field"><label for="sl-ttt">Tunjangan tidak tetap (Rp)</label><input id="sl-ttt" inputmode="numeric" value="'+esc(s.ttt)+'"><span class="hint">Misalnya transport dan makan</span></div>'+
    '<div class="field"><label for="sl-ptkp">Status PTKP</label><select id="sl-ptkp">'+ui.pay.ptkpList.map(function(p){return '<option'+(s.ptkp===p?" selected":"")+'>'+p+'</option>'}).join("")+'</select><span class="hint">TK = belum kawin, K = kawin; angka = jumlah tanggungan</span></div>'+
    '<div class="field"><label for="sl-bank">Bank</label><input id="sl-bank" maxlength="40" value="'+esc(s.bank)+'"></div>'+
    '<div class="field"><label for="sl-rek">No. rekening</label><input id="sl-rek" maxlength="40" value="'+esc(s.rek)+'"></div>'+
    '<div class="field full"><label class="check"><input type="checkbox" id="sl-npwp"'+(s.npwp?" checked":"")+'> Punya NPWP / NIK sudah dipadankan</label>'+
    '<label class="check"><input type="checkbox" id="sl-kes"'+(s.kes?" checked":"")+'> Ikut BPJS Kesehatan</label>'+
    '<label class="check"><input type="checkbox" id="sl-tk"'+(s.tk?" checked":"")+'> Ikut BPJS Ketenagakerjaan (JHT, JP, JKK, JKM)</label></div>'+
  '</div><div class="err" id="sl-err" role="alert"></div><div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="sal-save" data-emp-id="'+esc(empId)+'">Simpan</button></div></div>';
  dlg.showModal();
}
function openPayManual(empId){
  var s=ui.pay.slips.find(function(r){return r.empId===empId});if(!s)return;
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Komponen '+esc(s.name)+'</h2><div class="s">Periode '+esc(periodLabel(s.period))+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div class="grid2">'+
    '<div class="field"><label for="pm-tl">Tunjangan lain / bonus (Rp)</label><input id="pm-tl" inputmode="numeric" value="'+esc(s.tunjLain)+'"></div>'+
    '<div class="field"><label for="pm-pl">Potongan lain (Rp)</label><input id="pm-pl" inputmode="numeric" value="'+esc(s.potLain)+'"><span class="hint">Misalnya kasbon atau pinjaman</span></div>'+
    '<div class="field"><label for="pm-al">Hari alpha (tanpa keterangan)</label><input id="pm-al" inputmode="decimal" value="'+esc(String(s.alpha).replace(".",","))+'"><span class="hint">Ditambah otomatis dengan '+fNum(s.hariPotong-s.alpha)+' hari Unpaid Leave dari data cuti</span></div>'+
    '<div class="field full"><label for="pm-note">Catatan di slip</label><input id="pm-note" maxlength="200" value="'+esc(s.note)+'"></div>'+
  '</div><div class="err" id="pm-err" role="alert"></div><div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="paym-save" data-emp-id="'+esc(empId)+'">Simpan dan hitung ulang</button></div></div>';
  dlg.showModal();
}
function openOtForm(keepEmp){
  var P=ui.pay,emps=P.salary.slice().sort(function(a,b){return a.name.localeCompare(b.name,"id")});
  var otVals=keepEmp!==undefined?{date:(document.getElementById("ot-date")||{}).value,h:(document.getElementById("ot-h")||{}).value,note:(document.getElementById("ot-note")||{}).value}:null;
  if(keepEmp===undefined)ui.pickDept="";
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Tambah lembur</h2><div class="s">Periode '+esc(periodLabel(P.period))+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div class="grid2">'+
    empPickerHTML(emps.map(function(x){return {id:x.empId,name:x.name,dept:x.dept,title:x.title}}),keepEmp||"","ot-emp","","ot-pdept")+
    '<div class="field"><label for="ot-date">Tanggal</label><input id="ot-date" type="date" min="'+P.period+'-01" max="'+P.period+'-31" value="'+P.period+'-01"></div>'+
    '<div class="field"><label for="ot-h">Jumlah jam</label><input id="ot-h" type="number" min="0.5" max="14" step="0.5" value="1"><span class="hint">Kelipatan 0,5 jam. Jenis hari (kerja / libur) ditentukan otomatis dari tanggal.</span></div>'+
    '<div class="field full"><label for="ot-note">Keterangan</label><input id="ot-note" maxlength="300" placeholder="Contoh: Closing laporan bulanan"></div>'+
  '</div><div class="err" id="ot-err" role="alert"></div><div class="form-actions"><button class="btn" data-act="close">Batal</button><button class="btn btn-primary" data-act="ot-save">Simpan</button></div></div>';
  if(otVals){if(otVals.date)document.getElementById("ot-date").value=otVals.date;if(otVals.h)document.getElementById("ot-h").value=otVals.h;if(otVals.note)document.getElementById("ot-note").value=otVals.note}
  if(!dlg.open)dlg.showModal();
}
function slipHTML(s){
  var plus=[["Gaji pokok",s.gp],["Tunjangan tetap",s.tt],["Tunjangan tidak tetap",s.ttt],["Tunjangan lain",s.tunjLain],["Lembur ("+fNum(s.jam)+" jam)",s.lembur],["Tunjangan PPh 21",s.tunjPph]].filter(function(x){return x[1]});
  var minus=[["Potongan absen ("+fNum(s.hariPotong)+" hari)",s.potAbsen],["BPJS Kesehatan",s.kesK],["BPJS JHT",s.jhtK],["BPJS JP",s.jpK],[s.method==="net"?"PPh 21 (ditanggung perusahaan)":"PPh 21",s.method==="net"?0:s.pph],["Potongan lain",s.potLain]].filter(function(x){return x[1]});
  var row=function(a,b,bold){return '<tr'+(bold?' class="rep-total"':'')+'><td>'+esc(a)+'</td><td class="num">'+fRp(b)+'</td></tr>'};
  return '<div class="slip"><div class="rep-head"><div class="t">Slip Gaji – Woori Consulting</div><div class="m">Periode '+esc(periodLabel(s.period))+' · '+esc(s.name)+(s.dept?' · '+esc(s.dept):'')+'</div></div>'+
    '<div class="grid2" style="gap:14px"><div><div class="rep-sec" style="margin-top:0;color:var(--pine)">Pendapatan</div><div class="list"><table><tbody>'+plus.map(function(x){return row(x[0],x[1])}).join("")+row("Total pendapatan",s.bruto,true)+'</tbody></table></div></div>'+
    '<div><div class="rep-sec" style="margin-top:0;color:var(--red)">Potongan</div><div class="list"><table><tbody>'+(minus.length?minus.map(function(x){return row(x[0],x[1])}).join(""):'<tr><td colspan="2">–</td></tr>')+row("Total potongan",s.bruto-s.netto,true)+'</tbody></table></div></div></div>'+
    '<div class="slip-net"><span>Gaji bersih diterima</span><b>'+fRp(s.netto)+'</b></div>'+
    '<p class="sub" style="margin-top:8px">Ditanggung perusahaan: BPJS Kesehatan '+fRp(s.kesP)+' · JHT '+fRp(s.jhtP)+' · JP '+fRp(s.jpP)+' · JKK '+fRp(s.jkk)+' · JKM '+fRp(s.jkm)+(s.method==="net"?' · PPh 21 '+fRp(s.pph):'')+'. Dasar PPh 21: '+esc(s.tarif)+'.'+(s.note?' Catatan: '+esc(s.note):'')+'</p></div>';
}
function openSlip(s){
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">Slip gaji</h2><div class="s">'+esc(s.name)+' · '+esc(periodLabel(s.period))+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
    '<div class="dlg-body">'+slipHTML(s)+'<div class="form-actions"><button class="btn" data-act="close">Tutup</button><button class="btn btn-primary" data-act="slip-print">Cetak / Simpan PDF</button></div></div>';
  ui.slipPrint=s;dlg.showModal();
}
function printSlip(){
  var s=ui.slipPrint;if(!s)return;var a=document.getElementById("print-area");
  if(!a){a=document.createElement("div");a.id="print-area";document.body.appendChild(a)}
  a.innerHTML=slipHTML(s);dlg.close();document.body.classList.add("printing-slip");
  setTimeout(function(){window.print();setTimeout(function(){document.body.classList.remove("printing-slip")},500)},60);
}
function viewMySlips(){
  if(ui.mySlips===undefined){ui.mySlips=null;call("getMySlips",token).then(function(r){ui.mySlips=r||[];render()}).catch(function(){ui.mySlips=[]});return ''}
  if(!ui.mySlips||!ui.mySlips.length)return '';
  return '<h2 style="font-size:18px;margin:26px 0 10px">Slip gaji</h2><div class="list scroll"><table><thead><tr><th class="no">No.</th><th>Periode</th><th class="num">Gaji bersih</th><th></th></tr></thead><tbody>'+
    ui.mySlips.map(function(s,i){return '<tr>'+noTd(i)+'<td>'+esc(periodLabel(s.period))+'</td><td class="num"><b>'+fRp(s.netto)+'</b></td><td class="act-cell"><button class="btn btn-sm" data-myslip="'+esc(s.period)+'">Lihat slip</button></td></tr>'}).join("")+'</tbody></table></div>';
}
