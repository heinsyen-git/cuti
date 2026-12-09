/**
 * Menggabungkan semua file (index.html + css + js + img) menjadi SATU file
 * Index.html untuk Apps Script (dan VPS), karena Apps Script tidak punya folder.
 *
 * Cara pakai (perlu Node.js):  node alat/gabung.js
 * Hasil: appscript/Index.html  → salin isinya ke Index.html di editor Apps Script.
 * (Di GitHub, langkah ini berjalan otomatis setiap commit lewat GitHub Actions.)
 */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const baca = (p) => fs.readFileSync(path.join(ROOT, p.split("?")[0]), "utf8");
const gambar = (p) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, p.split("?")[0])).toString("base64");

let html = baca("index.html");
// 1. CSS: <link rel="stylesheet" href="css/..."> → <style>…</style>, gambar di dalamnya ikut disematkan
html = html.replace(/<link rel="stylesheet" href="(css\/[^"]+)">/g, (_, f) => {
  const css = baca(f).replace(/url\("\.\.\/(img\/[^"]+)"\)/g, (_, g) => 'url("' + gambar(g) + '")');
  return "<style>\n" + css + "</style>";
});
// 2. Ikon tab dan preload gambar
html = html.replace(/<link rel="icon" type="image\/png" href="(img\/[^"]+)">/, (_, g) => '<link rel="icon" type="image/png" href="' + gambar(g) + '">');
html = html.replace(/<link rel="preload" href="img\/[^"]+" as="image">\n?/, "");
// 3. JS: <script src="js/..."></script> → <script>…</script>
html = html.replace(/<script src="(js\/[^"]+)"><\/script>/g, (_, f) => "<script>\n" + baca(f).replace(/<\/script/gi, "<\\/script") + "</script>");
html = html.replace(/<!-- Urutan file JS[^>]*-->\n?/, "");
// 4. Khusus Apps Script: link dibuka di jendela utama, bukan di dalam bingkai
html = html.replace("<meta charset=\"UTF-8\">", "<base target=\"_top\">\n<meta charset=\"UTF-8\">");

const keluar = path.join(ROOT, "appscript", "Index.html");
fs.mkdirSync(path.dirname(keluar), { recursive: true });
html = html.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n<!-- FILE INI DIBUAT OTOMATIS oleh alat/gabung.js. Jangan diedit langsung; edit file di folder css/ dan js/. -->\n");
fs.writeFileSync(keluar, html);
console.log("Selesai: appscript/Index.html (" + Math.round(html.length / 1024) + " KB)");
