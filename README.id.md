<div align="center">

<img src="docs/images/banner.png" alt="Rantang: teman masak harian untuk keluarga dengan anak kecil" width="860">

[English](README.md) · **Bahasa Indonesia**

</div>

Rantang menjawab satu pertanyaan harian: *"masak apa sekarang?"* Rantang melihat isi dapur, siapa yang belum makan, dan
berapa lama waktumu, lalu menyarankan masakan rumahan yang bisa dimakan bersama si kecil. Jalannya di komputer rumah
dan dibuka dari HP mana saja di Wi-Fi yang sama.

<div align="center">
<img src="docs/images/phones.webp" alt="Layar HP: makan hari ini, saran masakan, dan daftar belanja, berisi data contoh" width="860">
</div>

## Bisa apa saja?

- **Hari ini**: sekali ketuk untuk menandai dimasak, beli, sisa masakan, atau dilewati.
- **Masak apa sekarang?**: ide masakan dari isi dapur dan waktumu, lengkap dengan bahan yang kurang.
- **Ramah si kecil**: kalau perlu, resep menyebut langkah untuk menyisihkan porsi si kecil, misalnya sebelum cabai masuk.
- **Ingat isi dapur**: cukup centang sekali; bahan segar ditanya *"masih ada?"* setelah beberapa hari.
- **Resep**: 80 resep bawaan, daftar bahan yang disiapkan, mode masak dengan timer, dan teks tempelan yang dirapikan jadi resep.
- **Daftar belanja**: dikelompokkan per toko, siap disalin ke WhatsApp.

Sarannya memakai aturan skor biasa. Tidak ada AI atau layanan luar yang dipakai saat aplikasi berjalan.

## Cara menjalankan

Dengan Docker:

```bash
git clone https://github.com/gungtra/rantang-app.git && cd rantang-app
cp .env.example .env          # port dan PIN (opsional)
docker compose up -d --build  # http://<ip-server>:3030
```

Untuk pengembangan (Node.js 22):

```bash
npm install
npm run dev                                      # mulai kosong, dengan pertanyaan awal
npm run db:demo                                  # menulis data contoh ke data/demo.db
DATABASE_PATH=data/demo.db npm run dev           # aplikasi dengan data contoh itu
npx next typegen                                 # sekali, sebelum typecheck
npm test && npm run lint && npm run typecheck
npm run test:e2e                                 # perlu: npx playwright install chromium
```

PIN, backup, dan tips firewall ada di [panduan server](docs/panduan-server.md). PIN hanya kunci ringan untuk jaringan
rumah. Jangan buka aplikasi ini ke internet umum.

## Ditulis dengan Claude Code

Kode di repo ini ditulis oleh AI, sebagian besar oleh [Claude Code](https://claude.com/claude-code), agen coding dari
Anthropic. Gemini dari Google (lewat Antigravity) merancang awal sebagian besar desain visual beserta kode komponennya,
dan menulis satu putaran kode aplikasi yang lalu ditinjau Claude Code. Saya yang menentukan apa yang dibuat, memberi
arah, mencobanya di rumah, dan menyetujui perubahannya; kodenya tidak saya ketik sendiri. Tes otomatis mencakup aturan
dan alur utama.

## Perlu diketahui

- Ini salinan terpisah dari aplikasi yang dipakai pribadi di rumah. Isinya hanya data contoh, tanpa foto: masakan memakai ilustrasi dan bahan memakai ikon garis. Foto masakanmu bisa ditambahkan di aplikasi.
- Resep bawaan ditulis AI dari pengetahuan umum memasak dan belum diuji di dapur, jadi tetap pakai pertimbanganmu.
- Harga (Bali, akhir 2026) dan nilai gizi adalah perkiraan.
- Catatan untuk si kecil hanya panduan umum, bukan nasihat medis. Ikuti saran dokter anak.
- Font: Alegreya, Nunito, dan Caprasimo (SIL Open Font License), diunduh `next/font` saat build.

## Lisensi

Tidak ada lisensi. Kodenya terbuka untuk dibaca; semua hak tetap dimiliki pembuatnya.
