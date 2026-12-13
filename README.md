# Belajar Hanyu

Situs kartu kosakata statis (HTML + CSS + JavaScript biasa). Tanpa build, tanpa database.

## Jalankan lokal
`python3 -m http.server` lalu buka http://localhost:8000 (jangan buka index.html langsung, karena fetch JSON ditolak di file://).

## Hosting GitHub Pages
1. Buat repo baru, unggah seluruh isi folder ini (index.html di root).
2. Settings > Pages > Source: "Deploy from a branch" > branch `main`, folder `/ (root)`.
3. Situs aktif di https://USERNAME.github.io/NAMA-REPO/

## Menambah data
Edit `data/bab-XX.json`. Tiap entri: `{"h":"你","p":"nǐ","a":"kamu","ch":"你好！","cp":"Nǐ hǎo!","ca":"Halo!","g":"catatan tata bahasa (opsional)"}`
Jumlah kata per bab dicatat di `data/index.json`.

## Mode
- **Kosakata**: kartu 571 kata (bab 1-24), filter bab, cari, guratan.
- **Radikal**: 50 kartu radikal (`data/radikal.json`, data guratan radikal di `data/radikal-guratan.json`).
- **Aksara per radikal**: `data/kelompok.json` (dibuat dari Make Me a Hanzi). Ketuk aksara untuk membuka kata yang memuatnya.

## Font
Aksara Han memakai KaiTi (楷体) lewat font perangkat. Android umumnya tidak punya KaiTi, sehingga jatuh ke font serif.

## Pembaruan terbaru
- Kolom pencarian di setiap bagian (kosakata, radikal, kelompok radikal, tata bahasa, penggolong).
- Data radikal mengikuti dokumen kelas (56 radikal); 肉字旁 dan 月字旁 dipisah. Kelompok radikal dibagi menurut posisi dan jenis nama (字旁, 旁, 点水/点底, 头/盖, 底, 框/耳刀/立人).
- Ikon SVG menggantikan emoji; layout dua kolom di laptop.

## Pembaruan: bab 30, kata tambahan, jenis kata
- Kosakata bab 26–30 dan 补充生词 (kata tambahan) bab 11–30 (kartu bertanda "· 补充生词", bisa disembunyikan lewat chip "Kata tambahan").
- Label jenis kata (词性) di setiap kartu: hanzi, pinyin, dan bahasa Indonesia. Kode ada di `POS` pada `js/app.js`.
- Tata bahasa bab 26–30.
- Navigasi: bar melayang di laptop dengan dropdown; menu pop-up di HP.
