# SeputarOtaku Discord Bot

Bot auto-update artikel website (`https://seputarotaku.com`) dan video YouTube (`@seputarotaku`) ke Discord.

## Guide
1. Install dependency:
   ```bash
   npm install
   ```
2. environment:
   ```bash
   cp .env.example .env
   ```
3. Jalankan bot:
   ```bash
   npm start
   ```
   Opsional - **PM2** (disarankan untuk production):
   ```bash
   pm2 start index.js --name seputarotaku-bot
   pm2 save
   ```

## Catatan
- Saat **pertama kali jalan**, bot akan menyimpan daftar postingan lama ke `data/state.json` **tanpa mengirimkannya ke Discord** (mencegah spam). Postingan baru berikutnya akan otomatis terkirim sesuai `POLL_INTERVAL_MINUTES` (default: 5 menit).
