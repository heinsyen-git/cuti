/* Tracking pengajuan, persetujuan Manager & Director */
"use strict";

/* ================= Tracking pengajuan (seperti lacak pengiriman) ================= */
function stamp(ts,isoDate){
  if(ts){var d=new Date(ts);if(d.getHours()||d.getMinutes())return fDate(iso(d))+", "+fTime(ts);return fDate(iso(d))}
  return isoDate?fDate(isoDate):"";
}
function trackSteps(l){
  var steps=[];
  steps.push({t:"Pengajuan dibuat",state:"done",w:stamp(l.createdAt,l.submitted)+(l.createdBy?" · oleh "+l.createdBy:""),n:l.note?"Alasan: "+l.note:""});
  var legacy=!l.mgrBy&&!l.dirBy&&!(l.status==="pending_mgr"||l.status==="pending_dir");
  if(legacy){
    var h0={t:"Persetujuan Admin HRD"};
    if(l.status==="approved"){h0.state="done";h0.t="Disetujui";h0.w=stamp(l.decidedTs,l.approvedAt)+(l.approver?" · "+l.approver:"")}
    else if(l.status==="rejected"){h0.state="rejected";h0.t="Ditolak";h0.w=stamp(l.decidedTs,l.approvedAt)+(l.approver?" · "+l.approver:"")}
    else{h0.state="current";h0.w="Sedang menunggu keputusan Admin HRD"}
    steps.push(h0);
  }else{
    var hasMgr=!!l.mgrBy||l.status==="pending_mgr",mgrRej=l.status==="rejected"&&!!l.mgrBy&&!l.dirBy;
    if(hasMgr){var m={t:"Persetujuan Manager divisi"};
      if(l.mgrBy){m.state=mgrRej?"rejected":"done";m.t=mgrRej?"Ditolak Manager":"Disetujui Manager";m.w=stamp(l.mgrTs,l.mgrAt)+" · "+l.mgrBy}
      else{m.state="current";m.w="Sedang menunggu keputusan Manager divisi"}
      steps.push(m)}
    var dirRej=l.status==="rejected"&&!!l.dirBy&&l.approver===l.dirBy,d={t:"Persetujuan Director"};
    if(l.dirBy){d.state=dirRej?"rejected":"done";d.t=dirRej?"Ditolak Director":"Disetujui Director";d.w=stamp(l.dirTs,l.dirAt)+" · "+l.dirBy}
    else if(l.status==="pending_dir"){d.state="current";d.w="Sedang menunggu keputusan Director"}
    else if(mgrRej){d.state="skipped";d.w="Tidak diproses karena ditolak Manager"}
    else{d.state="upcoming";d.w="Menunggu persetujuan Manager terlebih dulu"}
    steps.push(d);
    var hrdDecided=l.dirBy&&l.approver&&l.approver!==l.dirBy&&!isPend(l.status);
    if(HRD_FINAL||l.status==="pending"||hrdDecided){var h={t:"Persetujuan Admin HRD"};
      if(l.status==="pending"){h.state="current";h.w="Sedang menunggu keputusan Admin HRD"}
      else if(hrdDecided){h.state=l.status==="rejected"?"rejected":"done";h.t=l.status==="rejected"?"Ditolak Admin HRD":"Disetujui Admin HRD";h.w=stamp(l.decidedTs,l.approvedAt)+" · "+l.approver}
      else{h.state=isPend(l.status)?"upcoming":"skipped";h.w=isPend(l.status)?"Setelah Director":"Tidak diproses"}
      steps.push(h)}
  }
  var f={t:"Selesai"};
  if(l.status==="approved"){f.state="done";f.t="Selesai: Disetujui";f.w=isTime(l.type)?"Tidak memotong saldo cuti tahunan":TYPES[l.type]&&TYPES[l.type].quota?"Saldo cuti tahunan berkurang "+fNum(l.days)+" hari":"Tidak memotong saldo cuti tahunan"}
  else if(l.status==="rejected"){f.state="rejected";f.t="Selesai: Ditolak";f.w="Saldo tidak berkurang"}
  else{f.state="upcoming";f.w="Status akhir muncul setelah semua persetujuan selesai"}
  steps.push(f);
  return steps;
}
function canDecide(l){return !!me&&((me.role==="manager"&&l.status==="pending_mgr")||(me.role==="director"&&l.status==="pending_dir")||((me.role==="it"||me.role==="hrd")&&l.status==="pending"))}
function openTrack(id){
  var l=state.leaves.concat(state.team?state.team.leaves:[]).find(function(x){return x.id===id});if(!l)return;
  var steps=trackSteps(l),total=steps.length,doneN=steps.filter(function(x){return x.state==="done"||x.state==="rejected"}).length;
  var icon={done:"✓",current:"•",rejected:"✕",skipped:"–",upcoming:""};
  var canDec=canDecide(l);
  dlg.innerHTML='<div class="dlg-head"><div><h2 id="dlg-title">'+(canDec?"Pengajuan menunggu keputusan Anda":"Tracking pengajuan")+'</h2><div class="s">'+esc(empName(l.empId))+' · '+esc(TYPES[l.type].label)+' · '+whenText(l)+(isTime(l.type)?'':' ('+fNum(l.days)+' hari)')+'</div></div><button class="x" data-act="close" aria-label="Tutup">×</button></div>'+
  '<div class="dlg-body"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">'+chipL(l)+'<span class="trk-step">Tahap '+Math.min(doneN+(l.status==="approved"||l.status==="rejected"?0:1),total)+' dari '+total+'</span></div>'+
  '<ol class="track">'+steps.map(function(x,i){return '<li class="'+x.state+'"><span class="dot" aria-hidden="true">'+(icon[x.state]||(i+1))+'</span><div class="t">'+esc(x.t)+'</div>'+(x.w?'<div class="w">'+esc(x.w)+'</div>':'')+(x.n?'<div class="n">'+esc(x.n)+'</div>':'')+'</li>'}).join("")+'</ol>'+
  (l.attach?'<div style="margin:12px 0 0"><button type="button" class="att-pill" data-attach="'+esc(l.id)+'">📎 Lihat foto bukti</button></div>':'')+
  '<div class="form-actions"><button class="btn" data-act="close">Tutup</button>'+(canDec?'<button class="btn" data-decide="rejected" data-id="'+esc(l.id)+'">Tolak</button><button class="btn btn-primary" data-decide="approved" data-id="'+esc(l.id)+'">Setujui</button>':'')+'</div></div>';
  if(!dlg.open)dlg.showModal();
}

/* ================= Persetujuan Manager (tim) dan Director ================= */
function approvalView(mode){
  var y=String(ui.year),isMgr=mode==="team",src=isMgr?(state.team?state.team.leaves:[]):state.leaves,stage=isMgr?"pending_mgr":"pending_dir";
  var all=src.filter(function(l){return String(l.start).slice(0,4)===y});
  var sets={need:all.filter(function(l){return l.status===stage}),
    other:all.filter(function(l){return isMgr?l.status==="pending_dir":l.status==="pending_mgr"}),
    approved:all.filter(function(l){return l.status==="approved"}),rejected:all.filter(function(l){return l.status==="rejected"}),all:all};
  var labels={need:"Perlu persetujuan Anda",other:isMgr?"Menunggu Director":"Menunggu Manager",approved:"Disetujui",rejected:"Ditolak",all:isMgr?"Semua pengajuan tim":"Semua pengajuan"};
  var cols={need:"var(--amber)",other:"var(--blue)",approved:"var(--pine)",rejected:"var(--red)"};
  var key=isMgr?"teamView":"dirView";if(!ui[key])ui[key]="need";var cur=ui[key],attr=isMgr?"data-teamview":"data-dirview";
  var rows=sets[cur].slice().sort(function(a,b){return a.start<b.start?1:-1});
  return '<div class="page-head"><div><h1>'+(isMgr?"Persetujuan tim"+(state.team&&state.team.dept?" – "+esc(state.team.dept):""):"Persetujuan Director")+'</h1><p>'+
      (isMgr?"Tahap 1: pengajuan anggota divisi Anda. Yang Anda setujui diteruskan ke Director untuk keputusan akhir.":"Keputusan akhir untuk semua pengajuan. Pengajuan staf, supervisor, dan asisten manager sudah disetujui Manager divisinya lebih dulu.")+'</p></div></div>'+
    '<div class="tiles">'+["need","other","approved","rejected"].map(function(k){return '<button class="tile" '+attr+'="'+k+'" aria-pressed="'+(cur===k)+'" style="--c:'+cols[k]+'"><b>'+sets[k].length+'</b><span>'+labels[k]+'</span></button>'}).join("")+'</div>'+
    '<div class="list-head" style="display:flex;justify-content:space-between;align-items:baseline;margin:0 0 12px"><h2 style="font-size:17px">'+labels[cur]+' '+y+'</h2>'+(cur!=="all"?'<button class="link" '+attr+'="all">Tampilkan semua ('+all.length+')</button>':'')+'</div>'+
    '<div class="list scroll rt"><table><thead><tr><th class="no">No.</th><th>Karyawan</th><th>Jenis</th><th>Tanggal</th><th class="num">Hari</th><th>Status</th><th>Diputuskan oleh</th><th>Catatan</th><th></th></tr></thead><tbody>'+
    (rows.length?rows.map(function(l,i){var e=emp(l.empId)||{name:"(tidak ditemukan)"},b=emp(l.empId)?balanceOf(e,y):null;
      return '<tr>'+noTd(i)+'<td class="rt-title"><b>'+esc(e.name)+'</b><div class="s">'+esc([e.title,e.dept].filter(Boolean).join(" · "))+(b?' · sisa '+fNum(b.left)+' hari':'')+'</div></td><td data-label="Jenis">'+esc(TYPES[l.type].label)+attachBtn(l)+'</td><td data-label="Tanggal" class="rt-block">'+whenText(l)+'<div class="s">Diajukan '+submittedText(l)+'</div></td><td class="num'+(isTime(l.type)?' hide-m':'')+'" data-label="Jumlah hari">'+daysCell(l)+'</td>'+
      '<td data-label="Status">'+chipT(l)+'</td><td data-label="Diputuskan oleh">'+decidedBy(l)+'</td>'+
      '<td class="note-cell rt-block" data-label="Catatan"'+(l.note?' title="'+esc(l.note)+'"':'')+'>'+(l.note?'<span class="note-clamp">'+esc(l.note)+'</span>':'–')+'</td>'+
      '<td class="act-cell rt-act"><div class="act-grid">'+(l.status===stage?'<button class="btn btn-sm btn-primary" data-decide="approved" data-id="'+esc(l.id)+'">Setujui</button><button class="btn btn-sm" data-decide="rejected" data-id="'+esc(l.id)+'">Tolak</button>':'')+'</div></td></tr>'}).join(""):
      '<tr><td colspan="9"><div class="empty">Tidak ada pengajuan di kategori ini.</div></td></tr>')+
    '</tbody></table></div>';
}
function viewDirector(){return approvalView("dir")}
function viewTeam(){return approvalView("team")}
