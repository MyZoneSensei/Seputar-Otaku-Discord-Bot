# SeputarOtaku Discord Bot

Bot auto-update artikel website (`https://seputarotaku.com/rss.xml`) dan video YouTube (`@seputarotaku`) ke Discord.

## Persyaratan
- Node.js 18+ (disarankan LTS)
- Token bot Discord & Channel ID tujuan

## Cara Menjalankan
1. Install dependency:
   ```bash
   npm install
   ```
2. Salin konfigurasi environment:
   ```bash
   cp .env.example .env
   ```
   Lalu isi minimal:
   - `DISCORD_TOKEN`
   - `DEFAULT_CHANNEL_ID` *(atau pisah via `YOUTUBE_CHANNEL_ID` & `WEBSITE_CHANNEL_ID`)*
   - `YOUTUBE_PING_ROLE_ID` / `WEBSITE_PING_ROLE_ID` *(opsional)*
3. Jalankan bot:
   ```bash
   npm start
   ```
   Atau dengan **PM2** (disarankan untuk production):
   ```bash
   pm2 start index.js --name seputarotaku-bot
   pm2 save
   ```

## Catatan
- Saat **pertama kali jalan**, bot akan menyimpan daftar postingan lama ke `data/state.json` **tanpa mengirimkannya ke Discord** (mencegah spam). Postingan baru berikutnya akan otomatis terkirim sesuai `POLL_INTERVAL_MINUTES` (default: 5 menit).
- Izin bot di server Discord yang dibutuhkan: **View Channel**, **Send Messages**, dan **Embed Links**.
- Tidak perlu mengaktifkan *Privileged Gateway Intents* di Discord Developer Portal.
