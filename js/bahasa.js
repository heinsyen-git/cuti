/* ================= Bahasa tampilan: Indonesia / Korea ================= */
var LANG = (function () { try { return localStorage.getItem("bukuCutiLang") || "id"; } catch (e) { return "id"; } })();
var LOCALE = LANG === "ko" ? "ko-KR" : "id-ID";
var KO = {
  /* umum & topbar */
  "Buku Cuti HRD": "HRD 휴가 관리", "HR System": "HR System", "⬇ Ekspor Excel": "⬇ Excel 내보내기", "Unduh data sesuai filter yang aktif": "현재 필터 기준으로 다운로드", "Saldo Cuti Saya": "내 휴가 잔여", "Persetujuan Director": "이사 승인",
  "Tahun": "연도", "Muat ulang": "새로고침", "Keluar": "로그아웃", "Pengaturan": "설정", "Ganti password": "비밀번호 변경",
  "Bahasa": "언어", "Ekspor Excel": "Excel 내보내기", "Akun & data": "계정 및 데이터", "Pengguna": "사용자",
  "Administrator / IT": "관리자 / IT", "Admin HRD": "인사 관리자", "Director": "이사", "Manager": "매니저", "Karyawan": "직원",
  "Ambil data terbaru": "최신 데이터 불러오기", "Memuat data...": "데이터를 불러오는 중...", "Data diperbarui": "데이터를 새로 고쳤습니다",
  "Aplikasi sedang berisi": "현재 앱에", "data contoh": "예시 데이터", "Hapus data contoh": "예시 데이터 삭제", "Isi data contoh": "예시 데이터 입력",
  "Coba dengan data contoh": "예시 데이터로 체험", "Data contoh siap dicoba": "예시 데이터가 준비되었습니다",
  /* login */
  "Masuk": "로그인", "Gunakan username dan password yang diberikan tim HRD atau IT.": "인사팀 또는 IT팀에서 받은 아이디와 비밀번호를 입력하세요.",
  "Username": "아이디", "Password": "비밀번호", "Memeriksa...": "확인 중...", "Isi username dan password.": "아이디와 비밀번호를 입력하세요.",
  "Username atau password salah.": "아이디 또는 비밀번호가 올바르지 않습니다.",
  "Lupa password? Hubungi Admin HRD atau tim IT untuk mengatur ulang.": "비밀번호를 잊으셨나요? 인사 관리자 또는 IT팀에 재설정을 요청하세요.",
  "Sesi Anda sudah berakhir. Silakan masuk lagi.": "세션이 만료되었습니다. 다시 로그인하세요.", "Sesi berakhir.": "세션이 만료되었습니다.",
  "Anda sudah keluar": "로그아웃되었습니다", "Keluar dari aplikasi?": "로그아웃하시겠습니까?",
  "Anda perlu memasukkan username dan password lagi untuk masuk kembali.": "다시 접속하려면 아이디와 비밀번호를 입력해야 합니다.",
  "Isi data contoh?": "예시 데이터를 입력하시겠습니까?",
  "untuk dicoba. Hapus data contoh sebelum mulai memakai data karyawan sungguhan.": "이(가) 들어 있습니다. 실제 직원 데이터를 사용하기 전에 예시 데이터를 삭제하세요.",
  "Catatan (terlihat oleh karyawan)": "비고 (직원에게 표시)", "Alasan cuti, pengganti selama cuti, atau alasan penolakan": "휴가 사유, 대체 근무자 또는 반려 사유",
  "Pilih tanggal dulu": "먼저 날짜를 선택하세요", "Tanggal keputusan": "결정일", "Tanggal mulai cuti": "휴가 시작일", "Tanggal selesai cuti": "휴가 종료일",
  "Terkunci, otomatis sesuai akun yang login.": "로그인한 계정으로 자동 고정됩니다.",
  "Tanggal di sini tidak dihitung sebagai hari kerja saat menginput cuti baru. Isi sesuai libur nasional dan cuti bersama yang berlaku. Data cuti yang sudah tersimpan tidak berubah otomatis.": "여기 등록된 날짜는 휴가 입력 시 근무일에서 제외됩니다. 국경일과 공동 휴가를 입력하세요. 이미 저장된 휴가는 자동으로 바뀌지 않습니다.",
  "Akun untuk masuk ke aplikasi. Administrator / IT bisa membuat semua jenis akun.": "앱 로그인 계정입니다. 관리자 / IT는 모든 종류의 계정을 만들 수 있습니다.",
  "Anda bisa membuat akun karyawan dan mengatur ulang password-nya. Akun admin dikelola oleh Administrator / IT.": "직원 계정을 만들고 비밀번호를 재설정할 수 있습니다. 관리자 계정은 관리자 / IT가 관리합니다.",
  "Administrator / IT:": "관리자 / IT:", "Admin HRD:": "인사 관리자:", "Director:": "이사:", "Manager:": "매니저:", "Karyawan:": "직원:",
  "semua fitur, termasuk mengelola dan menghapus akun Admin HRD maupun Karyawan, serta hapus data massal. Akun Administrator / IT tidak bisa dihapus, hanya bisa dinonaktifkan.": "모든 기능. 인사 관리자와 직원 계정 관리·삭제, 일괄 삭제 포함. 관리자 / IT 계정은 삭제할 수 없고 비활성화만 가능합니다.",
  "input dan ubah data cuti, karyawan, dan hari libur, serta membuat dan mengatur ulang password akun karyawan. Tidak bisa membuat akun admin maupun menghapus akun.": "휴가, 직원, 공휴일 입력·수정 및 직원 계정 생성과 비밀번호 재설정. 관리자 계정 생성과 계정 삭제는 불가합니다.",
  "tahap 1 persetujuan untuk pengajuan para manager. Hanya melihat data manager.": "매니저 신청의 1단계 승인. 매니저 데이터만 볼 수 있습니다.",
  "seperti Karyawan, tetapi pengajuannya disetujui berjenjang: Director, lalu Admin HRD.": "직원과 같지만 신청은 이사 승인 후 인사 관리자가 승인합니다.",
  "hanya melihat saldo dan riwayat cutinya sendiri. Akun karyawan langsung bisa dipakai; data karyawannya dibuat atau dicocokkan otomatis dari nama akun.": "본인의 잔여 휴가와 내역만 볼 수 있습니다. 직원 계정은 바로 사용할 수 있으며 직원 정보는 계정 이름으로 자동 생성·연결됩니다.",
  "Data contoh": "예시 데이터", "Hapus data contoh?": "예시 데이터를 삭제하시겠습니까?",
  "Akun langsung bisa dipakai. Berikan username dan password ini kepada pengguna.": "계정은 바로 사용할 수 있습니다. 이 아이디와 비밀번호를 사용자에게 전달하세요.",
  "Kuota cuti tahunan (hari)": "연차 할당 (일)", "No. karyawan (opsional)": "사번 (선택)", "Simpan akun": "계정 저장",
  "Pengajuan Anda disetujui berjenjang: Director terlebih dulu, lalu Admin HRD. Jika ada yang tidak sesuai, hubungi tim HRD.": "신청은 이사 승인 후 인사 관리자가 최종 승인합니다. 문제가 있으면 인사팀에 문의하세요.",
  "Pengajuan baru berstatus Menunggu persetujuan sampai diputuskan tim HRD. Jika ada yang tidak sesuai, hubungi tim HRD.": "새 신청은 인사팀이 결정할 때까지 승인 대기 상태입니다. 문제가 있으면 인사팀에 문의하세요.",
  "Cari nama, divisi, jabatan, atau nomor karyawan": "이름, 부서, 직책, 사번 검색", "Cari nama, divisi, jenis, catatan, atau penyetuju": "이름, 부서, 종류, 비고, 결재자 검색",
  "Cari nama, divisi, atau jabatan": "이름, 부서, 직책 검색", "Tidak ada karyawan yang cocok dengan pencarian atau filter.": "검색 또는 필터에 맞는 직원이 없습니다.",
  "(opsional)": "(선택)", "Siapa yang menggantikan pekerjaan Anda. Boleh dikosongkan.": "업무를 대신할 사람을 입력하세요. 비워 두어도 됩니다.",
  "Nomor WhatsApp atau telepon yang bisa dihubungi. Boleh dikosongkan.": "연락 가능한 WhatsApp 또는 전화번호. 비워 두어도 됩니다.",
  "Penggajian": "급여", "Cuti": "휴가", "Admin Payroll": "급여 관리자", "Proses gaji": "급여 계산", "Data gaji": "급여 정보", "Lembur": "초과근무", "Pengaturan gaji": "급여 설정",
  "Hitung gaji": "급여 계산", "Hitung ulang": "다시 계산", "Kunci periode": "기간 확정", "Buka kunci": "확정 해제", "Cetak rekap": "요약 인쇄",
  "Kirim slip ke email": "급여명세서 이메일 발송", "Dikunci": "확정", "Draft": "초안", "Belum dihitung": "미계산", "Slip gaji": "급여명세서", "Slip": "명세서",
  "Lihat slip": "명세서 보기", "Gaji bersih": "실수령액", "Gaji + tunjangan": "급여 + 수당", "Potongan absen": "결근 공제", "BPJS karyawan": "BPJS (직원)",
  "PPh 21": "소득세 (PPh 21)", "Gaji pokok": "기본급", "Tunjangan tetap": "고정 수당", "Tunjangan tidak tetap": "변동 수당", "PTKP": "PTKP", "BPJS": "BPJS",
  "Rekening": "계좌", "Isi": "입력", "Belum ada data gaji": "급여 정보 없음", "Tambah lembur": "초과근무 추가", "Jam": "시간", "Jenis hari": "요일 구분",
  "Perkiraan upah": "예상 수당", "Hari libur": "공휴일", "Hari kerja": "근무일", "Simpan pengaturan": "설정 저장", "Metode PPh 21": "소득세 방식",
  "Total penghasilan bruto": "총 지급액", "Total potongan karyawan": "총 공제액", "Total gaji bersih (transfer)": "총 실수령액 (이체)", "Iuran ditanggung perusahaan": "회사 부담금",
  "Cari nama atau divisi": "이름 또는 부서 검색", "Pendapatan": "지급", "Potongan": "공제", "Total pendapatan": "총 지급", "Total potongan": "총 공제",
  "Gaji bersih diterima": "실수령액", "Slip Gaji – Woori Consulting": "급여명세서 – Woori Consulting", "Rekap Gaji – Woori Consulting": "급여 요약 – Woori Consulting",
  "Karyawan": "직원", "Tanggal": "날짜", "Keterangan": "설명", "Jumlah jam": "시간 수", "Status PTKP": "PTKP 상태", "Bank": "은행", "No. rekening": "계좌번호",
  "Tunjangan lain / bonus (Rp)": "기타 수당 / 보너스 (Rp)", "Potongan lain (Rp)": "기타 공제 (Rp)", "Hari alpha (tanpa keterangan)": "무단결근 일수", "Catatan di slip": "명세서 비고",
  "Simpan dan hitung ulang": "저장 후 다시 계산", "Cetak / Simpan PDF": "인쇄 / PDF 저장", "Gaji dihitung": "급여가 계산되었습니다", "Periode dikunci": "기간이 확정되었습니다",
  "Data gaji disimpan": "급여 정보가 저장되었습니다", "Lembur disimpan": "초과근무가 저장되었습니다", "Lembur dihapus": "초과근무가 삭제되었습니다",
  "🔒 Masukkan password": "🔒 비밀번호 입력", "Buka": "열기", "Pengaturan terbuka selama 10 menit": "설정이 10분 동안 열립니다", "Isi password.": "비밀번호를 입력하세요.",
  "Halaman Pengguna dikunci kembali": "사용자 페이지가 다시 잠겼습니다", "Terbuka. Klik Google Sheets sekali lagi.": "열렸습니다. Google Sheets를 다시 클릭하세요.", "Password salah.": "비밀번호가 올바르지 않습니다.",
  "Akses pengaturan sudah berakhir. Buka lagi lewat ⚙ Pengaturan dan masukkan password.": "설정 접근 시간이 끝났습니다. ⚙ 설정에서 비밀번호를 다시 입력하세요.",
  "Memuat...": "불러오는 중...", "Memproses...": "처리 중...",
  "Input pengajuan": "신청 입력", "Ubah pengajuan": "신청 수정", "Riwayat pengajuan": "신청 내역", "Input pengajuan karyawan": "직원 신청 입력",
  "Cuti": "휴가", "Izin": "외출·조퇴 등 허가", "Kategori izin": "허가 종류", "Ajukan cuti": "휴가 신청", "Ajukan izin": "허가 신청", "Simpan data izin": "허가 저장",
  "Izin tidak masuk": "결근 허가", "Izin sakit": "병가", "Izin terlambat masuk": "지각 허가", "Izin pulang lebih awal": "조퇴 허가",
  "Izin terlambat masuk / pulang lebih awal": "지각 / 조퇴 허가", "Izin antar waktu": "외출 후 복귀", "Izin keluar kantor": "외근 허가",
  "Izin langsung pulang": "바로 퇴근 허가", "Izin lembur": "초과근무 허가", "Tanggal izin": "허가 날짜", "Jam datang": "출근 시간", "Jam pulang": "퇴근 시간",
  "Jam keluar": "외출 시간", "Jam kembali": "복귀 시간", "Jam berangkat": "출발 시간", "Jam meninggalkan kantor": "퇴실 시간", "Jam mulai": "시작 시간", "Jam selesai": "종료 시간",
  "Berangkat dari": "출발지", "Berangkat dari kantor": "사무실에서 출발", "Langsung dari rumah": "집에서 바로", "Semua cuti": "전체 휴가", "Semua izin": "전체 허가", "Jenis cuti": "휴가 종류",
  "Tidak masuk kerja seharian atau lebih": "하루 이상 결근", "Tidak masuk karena sakit (boleh diajukan mundur)": "병으로 결근 (사후 신청 가능)",
  "Diajukan sehari sebelumnya, datang sebelum pukul 10.00": "하루 전 신청, 10시 전 출근", "Pulang mulai pukul 15.00": "15시부터 퇴근",
  "Datang sebelum 10.00 dan pulang mulai 15.00": "10시 전 출근, 15시부터 퇴근", "Keluar lalu kembali lagi ke kantor": "외출 후 사무실 복귀",
  "Langsung ke tujuan atau berangkat dari kantor": "목적지로 바로 또는 사무실에서 출발", "Pulang tanpa absen pulang": "퇴근 체크 없이 퇴근",
  "Setelah disetujui otomatis tercatat di Penggajian": "승인되면 급여에 자동 기록", "Izin tidak masuk kerja": "결근 허가", "Total hari": "총 일수", "Izin per jam (kali)": "시간 허가 (회)",
  "＋ Ajukan cuti": "＋ 휴가 신청", "＋ Ajukan izin": "＋ 허가 신청", "Ajukan Cuti": "휴가 신청", "Ajukan Izin": "허가 신청",
  "Cuti tahunan, alasan penting, melahirkan, di luar tanggungan": "연차, 경조, 출산, 무급 휴가", "Sakit, terlambat, pulang awal, keluar kantor, lembur": "병가, 지각, 조퇴, 외근, 초과근무",
  "Pilih karyawan": "직원 선택", "Divisi": "부서",
  "Penggajian beta": "급여 beta", "← Kembali ke Cuti & Izin": "← 휴가·허가로 돌아가기", "Cuti & Izin": "휴가·허가",
  "Menunggu Manager": "매니저 승인 대기", "Persetujuan tim": "팀 승인", "Saldo saya": "내 잔여", "Persetujuan Manager divisi": "부서 매니저 승인", "Disetujui Manager": "매니저 승인",
  "Ditolak Manager": "매니저 반려", "Sedang menunggu keputusan Manager divisi": "부서 매니저 결정 대기 중", "Menunggu persetujuan Manager terlebih dulu": "매니저 승인 후 진행됩니다",
  "Tidak diproses karena ditolak Manager": "매니저 반려로 처리되지 않음", "Semua pengajuan tim": "팀 전체 신청", "Semua pengajuan": "전체 신청", "Pengajuan terkirim dan menunggu persetujuan.": "신청이 접수되어 승인 대기 중입니다.",
  "Tahap 1: pengajuan anggota divisi Anda. Yang Anda setujui diteruskan ke Director untuk keputusan akhir.": "1단계: 부서원의 신청입니다. 승인하면 이사에게 전달되어 최종 결정됩니다.",
  "Keputusan akhir untuk semua pengajuan. Pengajuan staf, supervisor, dan asisten manager sudah disetujui Manager divisinya lebih dulu.": "모든 신청의 최종 결정입니다. 직원·감독자·부매니저의 신청은 부서 매니저가 먼저 승인합니다.",
  "Pengajuan Anda diputuskan oleh Director. Jika ada yang tidak sesuai, hubungi tim HRD.": "신청은 이사가 결정합니다. 문제가 있으면 인사팀에 문의하세요.",
  "Pengajuan Anda disetujui berjenjang: Manager divisi terlebih dulu, lalu Director. Jika ada yang tidak sesuai, hubungi tim HRD.": "신청은 부서 매니저 승인 후 이사가 최종 승인합니다. 문제가 있으면 인사팀에 문의하세요.",
  "Lampiran bukti": "증빙 첨부", "Hapus lampiran": "첨부 삭제", "📎 Lihat lampiran tersimpan": "📎 저장된 첨부 보기", "Unduh": "다운로드",
  "Foto bukti kendala, misalnya kondisi lalu lintas atau surat dokter. Format JPG/PNG, otomatis diperkecil.": "교통 상황 사진이나 진단서 등 증빙 사진. JPG/PNG, 자동으로 축소됩니다.",
  "Periksa sebelum mengirim": "보내기 전에 확인", "Ya, kirim": "네, 보내기", "Ubah lagi": "다시 수정", "Batalkan pengajuan": "신청 취소", "Jumlah hari": "일수", "Menu": "메뉴",
  "Bukti": "증빙", "📎 Lihat": "📎 보기", "📎 Lihat bukti": "📎 증빙 보기", "📎 Lihat foto bukti": "📎 증빙 사진 보기", "Pengajuan menunggu keputusan Anda": "결정을 기다리는 신청",
  "Pengajuan dari email tidak ditemukan atau bukan wewenang akun ini.": "이메일의 신청을 찾을 수 없거나 이 계정의 권한이 아닙니다.",
  "Impor dari Excel": "Excel에서 가져오기", "Impor data karyawan": "직원 데이터 가져오기", "↺ Urut jabatan": "↺ 직급순", "File Excel": "Excel 파일", "Data karyawan": "직원 데이터",
  /* tab */
  "Saldo karyawan": "직원 휴가 잔여", "Input cuti": "휴가 입력", "Ubah data cuti": "휴가 수정", "Riwayat cuti": "휴가 내역",
  "Laporan": "보고서", "Data karyawan": "직원 정보", "Hari libur": "공휴일",
  /* saldo */
  "Dihitung otomatis dari kuota dikurangi cuti yang disetujui dan yang masih menunggu persetujuan.": "할당량에서 승인된 휴가와 승인 대기 중인 휴가를 빼서 자동 계산됩니다.",
  "Karyawan aktif": "재직 직원", "Hari cuti terpakai": "사용한 휴가 일수", "Menunggu persetujuan": "승인 대기",
  "Cari nama atau nomor karyawan": "이름 또는 사번 검색", "Semua divisi": "전체 부서", "No.": "번호", "Nama": "이름", "Divisi": "부서",
  "Kuota": "할당", "Terpakai": "사용", "Menunggu": "대기", "Sisa": "잔여", "Unpaid": "무급", "(Tanpa divisi)": "(부서 없음)",
  "Lihat rincian cuti yang memotong saldo": "잔여에서 차감된 휴가 상세 보기",
  /* status & jenis */
  "Disetujui": "승인", "Ditolak": "반려", "Menunggu Director": "이사 승인 대기", "Menunggu Admin HRD": "인사 승인 대기",
  "Aktif": "활성", "Nonaktif": "비활성", "Belum ada": "없음",
  "Cuti tahunan": "연차", "Izin": "사유 휴가", "Sakit": "병가", "Cuti alasan penting": "경조 휴가", "Cuti melahirkan": "출산 휴가",
  "Cuti di luar tanggungan": "무급 휴가", "Cuti bersama": "공동 휴가", "Cuti tahunan (memotong saldo)": "연차 (잔여 차감)",
  "Izin (tidak memotong saldo)": "사유 휴가 (차감 없음)", "Sakit (tidak memotong saldo)": "병가 (차감 없음)",
  "Menunggu Director (khusus manager)": "이사 승인 대기 (매니저 전용)", "Menunggu persetujuan (Admin HRD)": "승인 대기 (인사)",
  /* aksi */
  "Setujui": "승인", "Tolak": "반려", "Ubah": "수정", "Hapus": "삭제", "Lacak": "추적", "Batalkan": "취소", "Batal": "취소", "Tutup": "닫기",
  "Simpan": "저장", "Kembali": "돌아가기", "Lihat sekarang": "지금 보기", "Lihat tracking pengajuan": "신청 추적 보기",
  "Hapus filter": "필터 해제", "Simpan perubahan": "변경 저장", "Kirim": "보내기", "Mengirim...": "전송 중...", "Menyimpan...": "저장 중...",
  "Tandai untuk hapus": "삭제 표시", "Batal tandai": "표시 취소", "Hapus yang ditandai": "표시한 항목 삭제",
  /* riwayat */
  "Semua data cuti yang sudah diinput. Klik nama untuk melihat saldo karyawan.": "입력된 모든 휴가 내역입니다. 이름을 클릭하면 직원의 잔여 휴가를 볼 수 있습니다.",
  "Cari nama karyawan": "직원 이름 검색", "Semua status": "전체 상태", "Semua jenis": "전체 종류", "Memotong saldo cuti tahunan": "연차 차감",
  "Diajukan": "신청일", "Karyawan ": "직원", "Jenis": "종류", "Tanggal cuti": "휴가 기간", "Hari": "일수", "Status": "상태",
  "Diputuskan oleh": "결재자", "Catatan": "비고", "Belum ada data cuti di tahun ini.": "올해 휴가 내역이 없습니다.",
  "Setujui pengajuan?": "신청을 승인하시겠습니까?", "Tolak pengajuan?": "신청을 반려하시겠습니까?",
  "Alasan penolakan (terlihat oleh karyawan)": "반려 사유 (직원에게 표시됨)", "Wajib diisi.": "필수 입력입니다.",
  "Pengajuan disetujui": "승인되었습니다", "Pengajuan ditolak": "반려되었습니다",
  /* laporan */
  "Laporan cuti": "휴가 보고서", "Rekap cuti per karyawan dan rincian cuti yang disetujui. Bisa dicetak, disimpan sebagai PDF, atau dikirim lewat email.": "직원별 휴가 요약과 승인된 휴가 상세입니다. 인쇄, PDF 저장, 이메일 발송이 가능합니다.",
  "Cetak / Simpan PDF": "인쇄 / PDF 저장", "Kirim ke email": "이메일 발송", "Per bulan": "월별", "Per tahun": "연도별",
  "Laporan Cuti Karyawan – Woori Consulting": "직원 휴가 보고서 – Woori Consulting", "Rekap per karyawan": "직원별 요약",
  "Lainnya": "기타", "Di luar tanggungan": "무급", "Total periode": "기간 합계", "Total": "합계", "Disetujui oleh": "승인자", "Keperluan": "사유",
  "Cuti dihitung pada periode tanggal mulainya. Sisa cuti dan Unpaid Leave dihitung untuk satu tahun penuh.": "휴가는 시작일 기준 기간에 집계됩니다. 잔여 휴가와 무급휴가는 1년 전체 기준입니다.",
  "Kirim laporan ke email": "보고서 이메일 발송", "Alamat email tujuan": "받는 사람 이메일", "Tidak ada data.": "데이터가 없습니다.",
  /* data karyawan */
  "Kuota cuti per karyawan dan cuti yang sudah terpakai sebelum mulai dicatat di aplikasi ini.": "직원별 휴가 할당량과 앱 사용 전에 이미 사용한 휴가입니다.",
  "Tempel dari Excel": "Excel에서 붙여넣기", "Tambah karyawan": "직원 추가", "Cari nama, divisi, jabatan, atau username": "이름, 부서, 직책, 아이디 검색",
  "Per divisi": "부서별", "Semua": "전체", "Buka semua": "모두 펼치기", "Tutup semua": "모두 접기", "No. Kary.": "사번", "Jabatan": "직책",
  "Akun login": "로그인 계정", "Hapus data": "데이터 삭제", "Hapus data...": "데이터 삭제...",
  "Kosongkan data cuti per tahun, semua data cuti, atau seluruh isi aplikasi. Tindakan ini tidak bisa dibatalkan.": "연도별 휴가, 전체 휴가 또는 앱 전체 데이터를 비웁니다. 되돌릴 수 없습니다.",
  "Penghapusan data massal hanya bisa dilakukan oleh Administrator / IT.": "일괄 삭제는 관리자 / IT만 할 수 있습니다.",
  "Belum ada data karyawan.": "직원 정보가 없습니다.", "Tidak ada karyawan yang cocok dengan pencarian.": "검색 결과가 없습니다.",
  "Nama lengkap": "이름", "Kuota tahunan": "연간 할당", "Nomor karyawan": "사번",
  /* hari libur */
  "Ambil otomatis dari kalender Google": "Google 캘린더에서 자동 가져오기", "Tanggal": "날짜", "Keterangan": "설명",
  "Contoh: Hari Raya Natal": "예: 성탄절", "Tambah manual": "직접 추가", "Daftar hari libur": "공휴일 목록", "Kalender": "달력", "Daftar": "목록",
  "Libur nasional": "국경일", "Minggu (teks merah)": "일요일 (빨간 글씨)", "Hari ini": "오늘",
  "Klik untuk menambah hari libur di tanggal ini": "클릭하여 이 날짜에 공휴일 추가", "Hapus hari libur?": "공휴일을 삭제하시겠습니까?",
  "Min": "일", "Sen": "월", "Sel": "화", "Rab": "수", "Kam": "목", "Jum": "금", "Sab": "토",
  "Januari": "1월", "Februari": "2월", "Maret": "3월", "April": "4월", "Mei": "5월", "Juni": "6월", "Juli": "7월", "Agustus": "8월",
  "September": "9월", "Oktober": "10월", "November": "11월", "Desember": "12월",
  /* pengguna */
  "Tambah akun": "계정 추가", "Peran": "역할", "Terhubung ke karyawan": "연결된 직원", "Terakhir masuk": "마지막 로그인",
  "(Anda)": "(나)", "Belum ada email": "이메일 없음", "Belum ganti password awal": "초기 비밀번호 미변경", "Tingkat akses": "접근 권한",
  "Nama tampilan": "표시 이름", "Email (untuk notifikasi)": "이메일 (알림용)", "Pemberitahuan pengajuan dan keputusan cuti dikirim ke email ini.": "휴가 신청 및 결정 알림이 이 이메일로 발송됩니다.",
  "Akun aktif": "계정 활성", "Minimal 8 karakter": "8자 이상", "Format email tidak valid.": "이메일 형식이 올바르지 않습니다.",
  /* karyawan / manager */
  "Ajukan cuti / izin": "휴가 신청", "hari tersisa": "일 남음", "Terkunci, sesuai akun yang login.": "로그인한 계정으로 고정됩니다.",
  "Jumlah hari kerja": "근무일 수", "Setengah hari": "반차", "Tanggal mulai": "시작일", "Tanggal selesai": "종료일",
  "Jumlah hari terhitung otomatis dari tanggal (tanpa Sabtu, Minggu, dan hari libur).": "날짜에 따라 자동 계산됩니다 (토·일요일 및 공휴일 제외).",
  "Keperluan (apa dan di mana)": "사유 (내용 및 장소)", "Contoh: Menghadiri pernikahan adik di Bandung.": "예: 반둥에서 동생 결혼식 참석",
  "Pengganti selama cuti": "휴가 중 대체 근무자", "Contoh: Andi – laporan pajak bulanan": "예: Andi – 월간 세무 보고",
  "Siapa yang menggantikan pekerjaan Anda.": "업무를 대신할 사람을 입력하세요.", "Kontak bila mendesak": "긴급 연락처",
  "Contoh: WhatsApp 0812-3456-7890": "예: WhatsApp 0812-3456-7890", "Nomor WhatsApp atau telepon yang bisa dihubungi.": "연락 가능한 WhatsApp 또는 전화번호",
  "Kirim pengajuan": "신청하기", "Pilih tanggal mulai dan selesai.": "시작일과 종료일을 선택하세요.",
  "Isi nama pengganti selama cuti.": "대체 근무자 이름을 입력하세요.", "Isi nomor kontak yang bisa dihubungi (minimal 8 angka).": "연락처를 입력하세요 (숫자 8자리 이상).",
  "Keperluan terlalu singkat. Tulis apa dan di mana secara spesifik (minimal 15 karakter).": "사유가 너무 짧습니다. 내용과 장소를 구체적으로 적어 주세요 (15자 이상).",
  "Pengajuan terkirim dan menunggu persetujuan.": "신청이 접수되었습니다. 상태: 인사 승인 대기.",
  "Pengajuan terkirim. Status: menunggu persetujuan Director.": "신청이 접수되었습니다. 상태: 이사 승인 대기.",
  "Batalkan pengajuan?": "신청을 취소하시겠습니까?", "Batalkan pengajuan": "신청 취소", "Pengajuan dibatalkan": "신청이 취소되었습니다",
  "Pengajuan Anda disetujui berjenjang: Director terlebih dulu, lalu Admin HRD.": "신청은 이사 승인 후 인사 관리자가 최종 승인합니다.",
  "Pengajuan baru berstatus Menunggu persetujuan sampai diputuskan tim HRD.": "새 신청은 인사팀이 결정할 때까지 승인 대기 상태입니다.",
  "Centang bila hanya setengah hari (pagi atau siang).": "반나절(오전 또는 오후)만 쉬면 체크하세요.", "Dihitung 0,5 hari.": "0.5일로 계산됩니다.",
  "Tanggal ini hari Sabtu, Minggu, atau hari libur.": "이 날짜는 토요일, 일요일 또는 공휴일입니다.",
  "Setengah hari hanya untuk cuti 1 hari: isi tanggal mulai dan selesai dengan tanggal yang sama.": "반차는 1일 휴가에만 가능합니다. 시작일과 종료일을 같은 날로 입력하세요.",
  "Tidak bisa dipilih: tanggal yang dipilih lebih dari 1 hari. Setengah hari hanya untuk tanggal mulai dan selesai yang sama.": "선택 불가: 기간이 1일을 넘습니다. 반차는 시작일과 종료일이 같을 때만 가능합니다.",
  /* director */
  "Perlu persetujuan Anda": "승인 필요", "Diteruskan ke Admin HRD": "인사팀 전달", "Semua pengajuan manager": "매니저 전체 신청",
  "Tidak ada pengajuan di kategori ini.": "해당 항목에 신청이 없습니다.",
  "Tahap 1 untuk pengajuan para manager. Pengajuan yang Anda setujui diteruskan ke Admin HRD untuk keputusan akhir.": "매니저 신청의 1단계 승인입니다. 승인한 신청은 인사 관리자에게 전달되어 최종 결정됩니다.",
  /* tracking */
  "Tracking pengajuan": "신청 추적", "Pengajuan dibuat": "신청 완료", "Disetujui Director": "이사 승인", "Ditolak Director": "이사 반려",
  "Persetujuan Admin HRD": "인사 승인", "Disetujui Admin HRD": "인사 승인 완료", "Ditolak Admin HRD": "인사 반려",
  "Selesai": "완료", "Selesai: Disetujui": "완료: 승인", "Selesai: Ditolak": "완료: 반려",
  "Sedang menunggu keputusan Director": "이사 결정 대기 중", "Sedang menunggu keputusan Admin HRD": "인사 결정 대기 중",
  "Menunggu persetujuan Director terlebih dulu": "이사 승인 후 진행됩니다", "Belum diproses": "미처리", "Tidak melalui Director": "이사 승인 생략",
  "Tidak diproses karena ditolak Director": "이사 반려로 처리되지 않음", "Status akhir muncul setelah semua persetujuan selesai": "모든 승인이 끝나면 최종 상태가 표시됩니다",
  "Saldo tidak berkurang": "잔여 휴가 차감 없음", "Tidak memotong saldo cuti tahunan": "연차 차감 없음",
  /* input HRD */
  "Input cuti karyawan": "직원 휴가 입력", "Data pengajuan": "신청 정보", "Pilih karyawan": "직원 선택", "Jenis cuti": "휴가 종류",
  "Tanggal pengajuan": "신청일", "Disetujui / diputuskan oleh": "결재자", "Belum diputuskan": "미결정", "Simpan data cuti": "휴가 저장",
  "Kosongkan": "초기화", "Pilih karyawan untuk melihat sisa saldonya.": "직원을 선택하면 잔여 휴가가 표시됩니다.", "Sisa saat ini": "현재 잔여",
  "Setelah data ini disimpan:": "저장 후:", "Cuti disetujui": "승인된 휴가", "Terpakai sebelum dicatat": "앱 사용 전 사용분",
  "Isi dari formulir atau pesan pengajuan karyawan. Jumlah hari kerja dan sisa saldo terhitung otomatis.": "직원 신청서나 메시지 내용을 입력하세요. 근무일 수와 잔여 휴가는 자동 계산됩니다.",
  /* password */
  "Password saat ini": "현재 비밀번호", "Password baru": "새 비밀번호", "Ulangi password baru": "새 비밀번호 확인", "Simpan password": "비밀번호 저장",
  "Password baru minimal 8 karakter.": "새 비밀번호는 8자 이상이어야 합니다.", "Password berhasil diganti": "비밀번호가 변경되었습니다",
  "Password tidak sama.": "비밀번호가 일치하지 않습니다.",
  /* pengingat */
  "Riwayat cuti ": "휴가 내역", "Belum ada akun.": "계정이 없습니다."
};
/* teks dinamis (berisi angka atau nama) */
var KO_RX = [
  [/^Persetujuan tim – (.+)$/, "팀 승인 – $1"], [/^(.+) menunggu persetujuan Anda sebagai Manager\.$/, "$1 — 매니저 승인을 기다리고 있습니다."],
  [/^Semua divisi \((\d+)\)$/, "전체 부서 ($1)"], [/^Pilih karyawan \((\d+)\)$/, "직원 선택 ($1)"],
  [/^Riwayat pengajuan (\d{4})$/, "$1년 신청 내역"], [/^Riwayat cuti & izin (\d{4})$/, "$1년 휴가·허가 내역"], [/^Riwayat cuti & izin (\d{4}) \((\d+)\)$/, "$1년 휴가·허가 내역 ($2)"],
  [/^Paling lambat pukul (\d+\.\d+)$/, "$1까지"], [/^Paling cepat pukul (\d+\.\d+)$/, "$1부터"],
  [/^Memuat data gaji (.+)\.\.\.$/, function (m, a) { return koSub(a) + " 급여 불러오는 중..."; }],
  [/^🔒 (.+)$/, function (m, a) { return "🔒 " + trCore(a); }],
  [/^Pengaturan akun dilindungi\. Masukkan password akun Anda \((.+)\)\. Setelah benar, pengaturan terbuka selama 10 menit\.$/, "계정 설정은 보호되어 있습니다. 본인 계정($1)의 비밀번호를 입력하세요. 확인되면 10분 동안 열립니다."],
  [/^Penggajian (.+)$/, function (m, a) { return koSub(a) + " 급여"; }], [/^Periode (.+)$/, function (m, a) { return "기간 " + koSub(a); }],
  [/^(\d+) dari (\d+) karyawan$/, "직원 $2명 중 $1명"], [/^Subtotal (.+)$/, function (m, a) { return "소계 " + trCore(a); }],
  [/^Belum ada data cuti di tahun (\d{4}) yang cocok dengan pencarian atau filter\.$/, "$1년에 검색 또는 필터에 맞는 휴가 내역이 없습니다."],
  [/^Aplikasi akan diisi (\d+) karyawan dan (\d+) data cuti contoh\. Data contoh bisa dihapus kapan saja\.$/, "직원 $1명과 예시 휴가 $2건이 입력됩니다. 예시 데이터는 언제든지 삭제할 수 있습니다."],
  [/^Libur nasional dan cuti bersama (\d{4}) dari kalender resmi "Hari Libur di Indonesia"\. Anda bisa memilih tanggal mana yang ditambahkan\.$/, "공식 캘린더 \"Hari Libur di Indonesia\"의 $1년 국경일 및 공동 휴가입니다. 추가할 날짜를 선택할 수 있습니다."],
  [/^Saldo cuti tahunan (\d{4})$/, "$1년 연차 잔여"], [/^Riwayat cuti (\d{4})$/, "$1년 휴가 내역"], [/^Riwayat cuti (\d{4}) \((\d+)\)$/, "$1년 휴가 내역 ($2)"],
  [/^Hari libur (\d{4})$/, "$1년 공휴일"], [/^Kalender (\d{4})$/, "$1년 달력"], [/^Ambil hari libur (\d{4})$/, "$1년 공휴일 가져오기"],
  [/^Data karyawan$/, "직원 정보"], [/^Halo, (.+)$/, "안녕하세요, $1님"], [/^Sisa cuti tahunan (\d{4})$/, "$1년 연차 잔여"],
  [/^Terpakai awal (\d{4})$/, "$1년 이전 사용분"], [/^Unpaid Leave (\d{4})$/, "$1년 무급휴가"],
  [/^Unpaid Leave \(hari, potong gaji\) · (\d+) karyawan$/, "무급휴가 (일, 급여 공제) · $1명"],
  [/^(\d+) data · ([\d,]+) hari$/, "$1건 · $2일"], [/^(\d+) karyawan · (\d+) divisi$/, "직원 $1명 · 부서 $2개"],
  [/^(\d+) karyawan( · (\d+) nonaktif)? · (\d+) punya akun login$/, function (m, a, b, c, d) { return "직원 " + a + "명" + (c ? " · 비활성 " + c + "명" : "") + " · 로그인 계정 " + d + "개"; }],
  [/^(\d+) hari libur di (\d{4}) · (\d+) jatuh di hari kerja$/, "$2년 공휴일 $1일 · 평일 $3일"], [/^(\d+) libur$/, "휴일 $1일"],
  [/^(\d+) pengajuan perlu ditindaklanjuti$/, "처리할 신청 $1건"],
  [/^(.+) menunggu persetujuan Anda sebagai Director\.$/, "$1 — 이사님의 승인을 기다리고 있습니다."],
  [/^(.+) menunggu keputusan Admin HRD\.$/, "$1 — 인사 결정을 기다리고 있습니다."],
  [/^(\d+) pengajuan menunggu keputusan$/, "결정 대기 $1건"],
  [/^Tahap (\d+) dari (\d+)$/, "$2단계 중 $1단계"], [/^Tampilkan semua \((\d+)\)$/, "전체 보기 ($1)"],
  [/^Rincian cuti yang disetujui \((\d+)\)$/, "승인된 휴가 상세 ($1)"], [/^Tahun mengikuti pilihan di kanan atas \((\d{4})\)$/, "연도는 오른쪽 위 선택을 따릅니다 ($1)"],
  [/^Periode: (.+) · Divisi: (.+) · Dibuat: (.+)$/, function (m, a, b, c) { return "기간: " + koSub(a) + " · 부서: " + trCore(b) + " · 작성: " + koSub(c); }],
  [/^Diajukan (.+)$/, "신청 $1"], [/^Saldo cuti tahunan berkurang ([\d,]+) hari$/, "연차 $1일 차감"],
  [/^(\d+) karakter( \(minimal 15\))?$/, function (m, a, b) { return a + "자" + (b ? " (최소 15자)" : ""); }],
  [/^Laporan terkirim ke (.+)$/, "$1(으)로 보고서를 보냈습니다"], [/^Input cuti untuk (.+)$/, "$1 휴가 입력"],
  [/^dari ([\d,]+) hari tersisa di (\d{4})$/, "$2년 할당 $1일 중 잔여"], [/^hari tersisa \((\d{4})\)$/, "일 남음 ($1)"],
  [/^Sisa cuti tahunan ([\d,]+) hari\. Setelah pengajuan ini: ([\d,-]+) hari\.(.*)$/, function (m, a, b, c) { return "연차 잔여 " + a + "일. 신청 후: " + b + "일." + koSub(c); }],
  [/^(.+) tidak memotong saldo cuti tahunan\.$/, function (m, a) { return trCore(a) + "은(는) 연차에서 차감되지 않습니다."; }],
  [/^Terpakai ([\d,]+) hari$/, "사용 $1일"], [/^Menunggu persetujuan ([\d,]+) hari$/, "승인 대기 $1일"], [/^Kuota ([\d,]+) hari$/, "할당 $1일"],
  [/^Tahun (\d{4})$/, "$1년"], [/^(\d{1,2})\.(\d{2})\.(\d{2})$/, "$1:$2:$3"],
  [/^Versi aplikasi tidak sinkron\.$/, "앱 버전이 일치하지 않습니다."], [/^Versi (.+)$/, "버전 $1"]
];
/* potongan teks di dalam kalimat */
var KO_SUB = [
  [/\bunpaid (\d[\d,]*) hari\b/g, "무급 $1일"], [/\b(\d[\d,]*) hari menunggu\b/g, "대기 $1일"], [/\b(\d+) data\b/g, "$1건"], [/\b(\d+) menunggu\b/g, "대기 $1건"],
  [/· (Cuti tahunan|Izin|Sakit|Cuti alasan penting|Cuti melahirkan|Cuti di luar tanggungan|Cuti bersama) ·/g, function (m, t) { return "· " + KO[t] + " ·"; }],
  [/\bData contoh\b/g, "예시 데이터"],
  [/\b(\d[\d,]*) hari\b/g, "$1일"], [/\b(\d+) karyawan\b/g, "$1명"], [/ · oleh /g, " · "], [/\(diajukan sendiri\)/g, "(본인 신청)"],
  [/\bAlasan: /g, "사유: "], [/\bPengganti: /g, "대체자: "], [/\bKontak: /g, "연락처: "], [/\bsisa (\d[\d,]*)일/g, "잔여 $1일"],
  [/\bTahun (\d{4})\b/g, "$1년"], [/\bSemua divisi\b/g, "전체 부서"], [/\b(\d+) lainnya\b/g, "외 $1명"], [/ dan (외 \d+명)/g, " $1"],
  [/\b(Januari|Februari|Maret|April|Mei|Juni|Juli|Agustus|September|Oktober|November|Desember) (\d{4})\b/g, function (m, mo, y) { return y + "년 " + KO[mo]; }]
];
function koSub(t) { var o = t; KO_SUB.forEach(function (p) { o = o.replace(p[0], p[1]); }); return o; }
function trCore(c) {
  if (Object.prototype.hasOwnProperty.call(KO, c)) return KO[c];
  for (var i = 0; i < KO_RX.length; i++) {
    var m = c.match(KO_RX[i][0]);
    if (m) return typeof KO_RX[i][1] === "function" ? KO_RX[i][1].apply(null, m) : c.replace(KO_RX[i][0], KO_RX[i][1]);
  }
  var y = c.match(/^(.*\S) (\d{4})$/); if (y && KO[y[1]]) return KO[y[1]] + " " + y[2];
  var col = c.match(/^(.*\S):$/); if (col && KO[col[1]]) return KO[col[1]] + ":";
  return koSub(c);
}
function trText(t) {
  var core = t.trim(); if (!core || !/[A-Za-z]/.test(core)) return t;
  var r = trCore(core); if (r === core) return t;
  return t.slice(0, t.indexOf(core)) + r + t.slice(t.indexOf(core) + core.length);
}
var __trBusy = false;
function translateTree(root) {
  if (LANG !== "ko" || !root) return;
  __trBusy = true;
  try {
    if (root.nodeType === 3) { var v = trText(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(root.nodeName) || (root.closest && root.closest("[data-notr]"))) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { var p = n.parentNode; return p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName) && !(p.closest && p.closest("[data-notr]")) ? 1 : 2; } });
    var n, list = []; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (x) { var v = trText(x.nodeValue); if (v !== x.nodeValue) x.nodeValue = v; });
    var els = [root].concat(Array.prototype.slice.call(root.querySelectorAll("[placeholder],[title],[aria-label]")));
    els.forEach(function (el) { ["placeholder", "title", "aria-label"].forEach(function (a) { if (el.hasAttribute && el.hasAttribute(a)) { var v = trText(el.getAttribute(a)); if (v !== el.getAttribute(a)) el.setAttribute(a, v); } }); });
  } finally { __trBusy = false; }
}
(function () {
  function start() {
    translateTree(document.body);
    new MutationObserver(function (ms) {
      if (__trBusy || LANG !== "ko") return;
      ms.forEach(function (m) {
        if (m.type === "characterData") translateTree(m.target);
        else m.addedNodes.forEach(function (x) { translateTree(x); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
function setLang(l) {
  LANG = l === "ko" ? "ko" : "id"; LOCALE = LANG === "ko" ? "ko-KR" : "id-ID";
  try { localStorage.setItem("bukuCutiLang", LANG); } catch (e) {}
  document.documentElement.lang = LANG;
  document.title = LANG === "ko" ? "Woori HR System – 휴가·허가·급여" : "Woori HR System – Cuti, Izin & Penggajian";
}
document.documentElement.lang = LANG;
if (LANG === "ko") document.title = "Woori HR System – 휴가·허가·급여";
