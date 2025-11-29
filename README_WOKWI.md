# 🔌 Panduan Koneksi ESP32 Wokwi

Panduan ini akan membantu Anda menghubungkan aplikasi web Vue.js dengan ESP32 yang berjalan di [Wokwi.com](https://wokwi.com).

## 📋 Prasyarat

1. **Simulasi Wokwi**: Pastikan Anda sudah membuat project Wokwi dengan kode ESP32 yang sudah disediakan
2. **Web Application**: Aplikasi Vue.js sudah ter-install dan siap dijalankan

## 🚀 Langkah-langkah Koneksi

### 1. Jalankan Aplikasi Web

Buka terminal dan jalankan development server:

```bash
cd "/Users/rakan/Documents/Semester 7/IOT/jemuran_iot"
npm run dev
```

Aplikasi akan berjalan di `http://localhost:5173` (atau port lain yang ditampilkan di terminal).

### 2. Jalankan Simulasi Wokwi

1. Buka project Wokwi Anda di browser
2. Klik tombol **Start Simulation** (tombol hijau ▶️)
3. Tunggu ESP32 boot up

### 3. Dapatkan IP Address dari Wokwi

1. Buka **Serial Monitor** di Wokwi (klik ikon 📊 di bagian bawah)
2. Tunggu hingga WiFi terhubung
3. Cari output seperti ini:

```
Connecting to Wokwi-GUEST
...........
WiFi connected
IP: 172.17.0.2
```

4. **Salin IP address** yang muncul (contoh: `172.17.0.2`)

> ⚠️ **Penting**: IP address berubah setiap kali Anda restart simulasi Wokwi!

### 4. Konfigurasi Koneksi di Web App

1. Buka aplikasi web di browser (`http://localhost:5173`)
2. Scroll ke bagian **"Konfigurasi Koneksi"**
3. Masukkan:
   - **IP Address ESP32**: IP yang Anda salin dari Serial Monitor (contoh: `172.17.0.2`)
   - **Port**: `81` (default)
4. Klik tombol **"Hubungkan"**

### 5. Verifikasi Koneksi

Jika koneksi berhasil, Anda akan melihat:
- ✅ Status koneksi berubah menjadi **"Connected"** (hijau)
- 📊 Data sensor mulai ditampilkan:
  - Suhu (Temperature)
  - Kelembaban (Humidity)
  - Status Cahaya (Light)
  - Status Hujan (Rain)
- ⚙️ Posisi motor dan servo ditampilkan

## 🎮 Menggunakan Aplikasi

### Mode Otomatis
- Mode default adalah **AUTO**
- Sistem akan otomatis mengontrol jemuran berdasarkan kondisi cuaca:
  - **Hujan** → Servo tutup (90°), Motor masuk
  - **Gelap** → Motor masuk
  - **Terang & Tidak Hujan** → Servo buka (0°), Motor keluar

### Mode Manual
1. Klik tombol mode untuk toggle ke **MANUAL**
2. Kontrol yang tersedia:
   - **Motor Stepper**:
     - Tombol Maju/Mundur
     - Slider untuk set posisi langsung (0-2000 steps)
   - **Servo**:
     - Tombol Buka (0°)
     - Tombol Tutup (90°)

### Keyboard Shortcuts (Mode Manual)
- `←` (Arrow Left): Motor mundur
- `→` (Arrow Right): Motor maju
- `O`: Buka servo
- `C`: Tutup servo

## 📝 Monitoring

### Serial Monitor (Wokwi)
Pantau aktivitas ESP32 secara real-time:
```
[DHT22] S:28.5C, K:65.2 | [CAHAYA] TERANG | [POSISI] 400/2000 steps
[KONTROL] Pemicu: Keluar (Terang/T.Hujan). Aksi: Maju.
[MOTOR] Maju 1 putaran. Position: 600
```

### History (Web App)
- Klik tombol **"History"** di header
- Lihat log semua perubahan sensor dan aksi
- Filter berdasarkan tipe atau kategori
- Export data ke CSV

## 🔧 Troubleshooting

### ❌ Koneksi Gagal

**Masalah**: Status tetap "Disconnected" atau "Error"

**Solusi**:
1. ✅ Pastikan simulasi Wokwi **sedang berjalan** (tidak di-pause)
2. ✅ Periksa IP address yang Anda masukkan **sama persis** dengan yang di Serial Monitor
3. ✅ Pastikan port adalah **81**
4. ✅ Coba **restart simulasi Wokwi** dan ambil IP baru
5. ✅ Refresh halaman web app dan coba hubungkan lagi

### 🔄 IP Berubah Terus

**Masalah**: Setiap restart simulasi, IP address berubah

**Penjelasan**: Ini adalah perilaku normal Wokwi. Anda harus mendapatkan IP baru setiap kali restart simulasi.

**Tips**: 
- Aplikasi web akan menyimpan IP terakhir yang terhubung
- Jika IP tidak berubah, Anda bisa langsung klik "Hubungkan" tanpa mengetik ulang

### 📡 Data Sensor Tidak Update

**Masalah**: Koneksi berhasil tapi data tidak berubah

**Solusi**:
1. Periksa Serial Monitor - pastikan ESP32 mengirim data
2. Periksa Console browser (F12) - cari error JavaScript
3. Refresh halaman dan hubungkan kembali

### 🎛️ Kontrol Manual Tidak Berfungsi

**Masalah**: Tombol tidak merespon

**Solusi**:
1. ✅ Pastikan mode **MANUAL** aktif (bukan AUTO)
2. ✅ Periksa koneksi WebSocket masih terhubung
3. ✅ Lihat Serial Monitor - pastikan ESP32 menerima command

## 📚 Referensi Kode ESP32

### WebSocket Commands

Aplikasi web mengirim perintah dalam format JSON:

```json
// Set mode
{"action": "setMode", "value": "auto"}
{"action": "setMode", "value": "manual"}

// Motor control
{"action": "motorForward"}
{"action": "motorBackward"}
{"action": "motorPosition", "value": 1000}

// Servo control
{"action": "servoOpen"}
{"action": "servoClose"}
```

### Data dari ESP32

ESP32 mengirim data sensor dalam format JSON:

```json
{
  "temperature": 28.5,
  "humidity": 65.2,
  "light": 1,
  "rain": false,
  "motorPosition": 600,
  "servoPosition": 0,
  "isAutoMode": true
}
```

## 🎯 Tips & Trik

1. **Auto-Reconnect**: Web app akan otomatis mencoba reconnect jika koneksi terputus
2. **Local Storage**: IP terakhir disimpan di browser, tidak perlu ketik ulang setiap reload
3. **Multiple Tabs**: Hindari buka aplikasi di multiple tabs - bisa konflik WebSocket
4. **Browser Console**: Buka Developer Tools (F12) untuk debug koneksi

## 💡 Informasi Tambahan

### Port yang Digunakan
- **HTTP Server**: Port 80 (untuk endpoint info)
- **WebSocket**: Port 81 (untuk real-time communication)

### WiFi Configuration (Wokwi)
- **SSID**: `Wokwi-GUEST`
- **Password**: (tidak ada / kosong)
- **Network**: Virtual network di Wokwi

---

**Selamat mencoba! 🎉**

Jika ada pertanyaan atau masalah, periksa:
- Serial Monitor di Wokwi untuk log ESP32
- Browser Console untuk log web app
