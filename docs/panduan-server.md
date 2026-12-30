# Panduan server Rantang

Cara memasang, mengatur, membackup, dan memperbarui Rantang di komputer rumah.
Kembali ke [README](../README.id.md).

## Isi

- [Menjalankan dengan Docker (disarankan)](#menjalankan-dengan-docker-disarankan)
- [Mengatur lewat `.env`](#mengatur-lewat-env)
- [Membuka dari HP dan tablet](#membuka-dari-hp-dan-tablet)
- [Backup dan pemulihan data](#backup-dan-pemulihan-data)
- [Memperbarui aplikasi](#memperbarui-aplikasi)
- [Menjalankan tanpa Docker (untuk pengembangan)](#menjalankan-tanpa-docker-untuk-pengembangan)

## Menjalankan dengan Docker (disarankan)

Butuh Docker dan Docker Compose di server rumah.

```bash
git clone https://github.com/gungtra/rantang-app.git
cd rantang-app
cp .env.example .env        # ubah port atau PIN kalau perlu
docker compose up -d --build
```

Buka `http://<ip-server>:3030` dari HP, tablet, atau laptop yang tersambung ke Wi-Fi yang sama. Contoh: `http://192.168.1.10:3030`.

Saat pertama dibuka, Rantang menyiapkan database beserta contoh resep, bahan, toko, dan harga perkiraan, lalu mengajak mengisi pengaturan awal.

Perintah yang sering dipakai:

| Perintah | Fungsi |
|---|---|
| `docker compose up -d --build` | Menyalakan (dan membangun ulang) aplikasi |
| `docker compose logs -f rantang` | Melihat log |
| `docker compose restart rantang` | Menyalakan ulang |
| `docker compose down` | Mematikan (data tetap aman di volume) |
| `npm run db:backup` atau `bash scripts/backup-db.sh` | Backup database ke folder `backups/` |

Data disimpan di volume Docker `rantang-data` (file `/data/rantang.db` di dalam container), jadi tidak hilang saat container dibuat ulang. Jangan menjalankan `docker compose down -v` kecuali memang ingin **menghapus semua data**.

## Mengatur lewat `.env`

| Variabel | Bawaan | Keterangan |
|---|---|---|
| `RANTANG_PORT` | `3030` | Port di server. Ganti kalau 3030 sudah dipakai aplikasi lain. |
| `RANTANG_PIN` | kosong | PIN rumah (opsional). Kosong = tanpa PIN. Kalau diisi, setiap perangkat diminta PIN sekali. |
| `RANTANG_SECRET` | kosong | Kunci untuk menandatangani cookie PIN. Boleh kosong. |
| `APP_TIMEZONE` | `Asia/Makassar` | Zona waktu untuk menentukan "hari ini" (WITA). |

Setelah mengubah `.env`, jalankan `docker compose up -d` lagi.

## Membuka dari HP dan tablet

- Cari IP server: `hostname -I` (ambil yang berawalan `192.168.` atau `10.`).
- Kalau halaman tidak terbuka dari HP padahal dari server bisa, kemungkinan firewall:
  - Untuk `npm run dev` / `npm start` (tanpa Docker) dengan `ufw` aktif:
    `sudo ufw allow from 192.168.1.0/24 to any port 3030 proto tcp comment 'Rantang'`
    (ganti `192.168.1.0/24` dengan jaringan rumahmu).
  - Port yang dibuka Docker **melewati** aturan `ufw` (Docker menulis aturan iptables sendiri), jadi aplikasi bisa diakses dari semua antarmuka jaringan server. Ini aman untuk server di belakang router rumah. Kalau server punya IP publik, batasi ke IP LAN dengan mengubah baris `ports` di `docker-compose.yml` menjadi misalnya `"192.168.1.10:${RANTANG_PORT:-3030}:3030"`.
- Di HP, tambahkan ke layar utama (menu browser → "Tambahkan ke Layar Utama") supaya terasa seperti aplikasi.

## Backup dan pemulihan data

Ada dua cara, keduanya aman dijalankan saat aplikasi menyala.

1. **File database (lengkap).**
   ```bash
   npm run db:backup                 # Docker; hasilnya di backups/rantang-YYYYMMDD-HHMMSS.db
   bash scripts/backup-db.sh --local # tanpa Docker (pakai data/rantang.db)
   ```
   Skrip menyimpan 30 backup terbaru. Untuk backup otomatis tiap malam, tambahkan ke `crontab -e`:
   ```
   0 2 * * * cd /path/ke/rantang && bash scripts/backup-db.sh >> backups/backup.log 2>&1
   ```
   Memulihkan file database:
   ```bash
   docker compose stop rantang
   docker compose cp backups/rantang-YYYYMMDD-HHMMSS.db rantang:/data/rantang.db
   docker compose start rantang
   ```
2. **JSON dari aplikasi.** Buka **Kelola data → Backup** untuk mengunduh semua data sebagai JSON, atau memulihkannya (ini mengganti semua data yang ada).

## Memperbarui aplikasi

```bash
npm run db:backup      # selalu backup dulu
git pull
docker compose up -d --build
```

Perubahan struktur database dijalankan otomatis saat aplikasi menyala.

## Menjalankan tanpa Docker (untuk pengembangan)

Butuh Node.js 22.

```bash
npm install
npm run dev            # http://localhost:3030, juga bisa dibuka dari HP di jaringan yang sama
```

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan (port 3030, terbuka ke jaringan rumah) |
| `npm run build && npm start` | Versi produksi tanpa Docker |
| `npm test` | Unit test |
| `npm run test:e2e` | Tes alur lengkap di browser (Playwright, database terpisah `data/e2e.db`) |
| `npm run lint` / `npm run typecheck` | Pemeriksaan kode |
| `npm run db:seed` | Menyiapkan database kalau belum ada |
| `npm run db:seed -- --reset` | Menghapus database dan mulai dari contoh data lagi (**semua data hilang**) |
| `npm run db:generate` | Membuat migrasi baru setelah mengubah `src/db/schema.ts` |

Database pengembangan ada di `data/rantang.db` (bisa diganti dengan `DATABASE_PATH`). Halaman `/galeri` (khusus mode pengembangan) menampilkan semua komponen desain.

### Menyala otomatis tanpa Docker (systemd)

Di Linux, server bisa dijalankan sebagai *user service* supaya menyala lagi setelah komputer restart
dan bangkit sendiri kalau mati. Buat `~/.config/systemd/user/rantang.service` (sesuaikan folder dan path
Node):

```ini
[Unit]
Description=Rantang (port 3030)
After=network-online.target

[Service]
WorkingDirectory=%h/rantang
Environment=NEXT_TELEMETRY_DISABLED=1
ExecStart=/usr/bin/node node_modules/next/dist/bin/next dev -H 0.0.0.0 -p 3030
Restart=on-failure
RestartSec=5
TimeoutStopSec=20

[Install]
WantedBy=default.target
```

Lalu:

```bash
systemctl --user daemon-reload
systemctl --user enable --now rantang
sudo loginctl enable-linger $USER     # sekali saja: agar menyala sebelum login
journalctl --user -u rantang -f       # melihat log
```

Untuk versi produksi, ganti `ExecStart` dengan `npm start` setelah `npm run build`.
