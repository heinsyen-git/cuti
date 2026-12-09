/* Saldo cuti & tampilan per divisi */
"use strict";

/* ================= Saldo ================= */
function viewSaldo(){
  var list=activeEmployees(),y=ui.year;
  if(!state.employees.length){
    return '<div class="list"><div class="empty"><b>Belum ada data karyawan.</b><br>Mulai dengan menambahkan karyawan, satu per satu atau sekaligus dari Excel.<br>'+
      '<button class="btn btn-primary" data-act="go-karyawan">Tambah data karyawan</button> <button class="btn" data-act="load-sample">Coba dengan data contoh</button></div></div>';
  }
  var rows=list.map(function(e){return {e:e,b:balanceOf(e,y),u:unpaidOf(e,y)}}),totalUsed=0,pendCount=0,unpaidTotal=0,unpaidPeople=0;
  rows.forEach(function(r){if(r.u.total>0){unpaidTotal=r1(unpaidTotal+r.u.total);unpaidPeople++}});
  /* Hari cuti terpakai: semua cuti disetujui yang memotong saldo di tahun ini (sama dengan rincian di Riwayat cuti) */
  state.leaves.forEach(function(l){if(l.status==="approved"&&TYPES[l.type]&&TYPES[l.type].quota&&String(l.start).slice(0,4)===String(y))totalUsed+=+l.days||0});
  totalUsed=r1(totalUsed);
  state.leaves.forEach(function(l){if(l.status==="pending"&&String(l.start).slice(0,4)===String(y))pendCount++});
  var q=ui.q.toLowerCase(),shown=rows.filter(function(r){
    return (!ui.dept||r.e.dept===ui.dept)&&(!q||[r.e.name,r.e.empNo,r.e.title,r.e.dept].join(" ").toLowerCase().indexOf(q)>-1)&&(!ui.lowOnly||r.u.total>0);
  });
  shown=sortBy(shown,"saldo",function(r,k){return k==="posisi"?titleRank(r.e.title):k==="name"?r.e.name:k==="dept"?(r.e.dept||""):k==="quota"?r.b.quota:k==="used"?r.b.used+r.b.opening:k==="pending"?r.b.pending:k==="unpaid"?r.u.total:r.b.left},function(r){return r.e.name});
  return '<div class="page-head"><div><h1>Saldo cuti tahunan '+y+'</h1><p>Dihitung otomatis dari kuota dikurangi cuti yang disetujui dan yang masih menunggu persetujuan.</p></div>'+
    '<div class="row-btns"><button class="btn btn-primary" data-act="new-leave">＋ Ajukan cuti</button><button class="btn btn-izin" data-act="new-izin">＋ Ajukan izin</button></div></div>'+
    '<div class="tiles">'+
      '<div class="tile"><b>'+list.length+'</b><span>Karyawan aktif</span></div>'+
      '<button class="tile" data-act="go-used" style="--c:var(--pine)" title="Lihat rincian cuti yang memotong saldo"><b>'+fNum(totalUsed)+'</b><span>Hari cuti terpakai</span></button>'+
      '<button class="tile" data-act="go-pending" style="--c:var(--amber)"><b>'+pendCount+'</b><span>Menunggu persetujuan</span></button>'+
      '<button class="tile" data-act="toggle-low" aria-pressed="'+ui.lowOnly+'" style="--c:var(--red)"><b>'+fNum(unpaidTotal)+'</b><span>Unpaid Leave (hari, potong gaji) · '+unpaidPeople+' karyawan'+(ui.lowOnly?' (difilter)':'')+'</span></button>'+
    '</div>'+
    '<div class="filters" style="align-items:center"><input id="q" type="search" placeholder="Cari nama, divisi, jabatan, atau nomor karyawan" value="'+esc(ui.q)+'" aria-label="Cari karyawan">'+
      '<select id="dept" aria-label="Filter divisi"><option value="">Semua divisi</option>'+depts().map(function(d){return '<option'+(ui.dept===d?" selected":"")+'>'+esc(d)+'</option>'}).join("")+'</select>'+
      grpControls("saldo",!!q)+'<span class="sub" style="margin-left:auto">'+shown.length+' dari '+rows.length+' karyawan</span></div>'+
    '<div class="list scroll"><table><thead><tr><th class="no">No.</th>'+th("saldo","name","Nama")+th("saldo","dept","Divisi")+th("saldo","quota","Kuota","num")+th("saldo","used","Terpakai","num")+th("saldo","pending","Menunggu","num")+th("saldo","left","Sisa","num")+th("saldo","unpaid","Unpaid","num")+'</tr></thead><tbody>'+
    (function(){
      function row(r,i){var b=r.b;return '<tr class="click" data-emp="'+esc(r.e.id)+'">'+noTd(i)+'<td><b>'+esc(r.e.name)+'</b><div class="s">'+esc(r.e.title||"")+(r.e.empNo?' · '+esc(r.e.empNo):'')+'</div></td><td>'+esc(r.e.dept||"–")+'</td>'+
        '<td class="num">'+fNum(b.quota)+'</td><td class="num">'+fNum(b.used+b.opening)+'</td><td class="num">'+fNum(b.pending)+'</td><td class="num"><span class="sisa '+sisaClass(b.left)+'">'+fNum(b.left)+'</span></td><td class="num">'+(r.u.total>0?'<span class="sisa out" title="Hari yang terkena potongan gaji">'+fNum(r.u.total)+'</span>':'<span style="color:var(--ink-2)">0</span>')+'</td></tr>'}
      if(!shown.length)return '<tr><td colspan="8"><div class="empty">Tidak ada karyawan yang cocok dengan pencarian atau filter.</div></td></tr>';
      if(gview("saldo")!=="divisi")return shown.map(row).join("");
      return grpBody("saldo",shown,function(r){return r.e.dept},row,8,function(arr){
        var left=0,unp=0,pend=0;arr.forEach(function(r){left+=r.b.left;unp+=r.u.total;pend+=r.b.pending});
        return arr.length+' karyawan · sisa '+fNum(r1(left))+' hari'+(pend?' · '+fNum(r1(pend))+' hari menunggu':'')+(unp?' · unpaid '+fNum(r1(unp))+' hari':'');
      },!!q).html;
    })()+
    '</tbody></table></div>';
}

/* ================= Tampilan per divisi (dipakai Saldo, Riwayat, Laporan) ================= */
var GRP_DEFAULT_OPEN={saldo:false,riwayat:true};
function gview(key){if(!ui.gview)ui.gview={};return ui.gview[key]||"divisi"}
function grpOpen(key,g){if(!ui.grp)ui.grp={};if(!ui.grp[key])ui.grp[key]={};var st=ui.grp[key][g];return st===undefined?!!GRP_DEFAULT_OPEN[key]:st}
function grpBody(key,items,deptFn,rowFn,cols,metaFn,searching){
  var groups={},order=[];
  items.forEach(function(it){var g=deptFn(it)||"(Tanpa divisi)";if(!groups[g]){groups[g]=[];order.push(g)}groups[g].push(it)});
  order.sort(function(a,b){return a==="(Tanpa divisi)"?1:b==="(Tanpa divisi)"?-1:a.localeCompare(b,"id")});
  var html="",vis=[];
  order.forEach(function(g){
    var arr=groups[g],open=searching||grpOpen(key,g),gid=key+"|"+g,anim=ui.grpAnim&&(ui.grpAnim===gid||ui.grpAnim==="*"+key);
    html+='<tr class="grp-row"><td colspan="'+cols+'"><button class="grp-btn" data-grpk="'+key+'" data-grpd="'+esc(g)+'" aria-expanded="'+open+'"><span class="grp-arrow'+(anim?' grp-turn':'')+'" aria-hidden="true">▸</span><b>'+esc(g)+'</b><span class="grp-meta">'+metaFn(arr)+'</span></button></td></tr>';
    if(open){html+=arr.map(function(it,i){return rowFn(it,i).replace("<tr",'<tr data-grpof="'+esc(gid)+'"'+(anim?' class-anim style="--gi:'+Math.min(i,14)+'"':''))}).join("");vis=vis.concat(arr)}
  });
  return {html:html,vis:vis};
}
function grpControls(key,searching){
  var g=gview(key)==="divisi";
  return '<div class="seg" role="group" aria-label="Tampilan"><button data-gview="'+key+':divisi" aria-pressed="'+g+'">Per divisi</button><button data-gview="'+key+':semua" aria-pressed="'+(!g)+'">Semua</button></div>'+
    (g&&!searching?'<button class="btn btn-sm" data-gall="'+key+':open">Buka semua</button><button class="btn btn-sm" data-gall="'+key+':close">Tutup semua</button>':'')+posReset(key);
}
function posReset(key){var st=ui.sort[key];return st&&st.key!=="posisi"&&(key==="saldo"||key==="karyawan")?'<button class="btn btn-sm" data-sort-pos="'+key+'" title="Manager paling atas di setiap divisi">↺ Urut jabatan</button>':''}
