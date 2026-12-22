require('dotenv').config();

const { Client, Events, GatewayIntentBits } = require('discord.js');
const { loadState, getSeenIds, markSeen } = require('./src/state');
const { fetchFeed, normalizeYouTubeItem, normalizeWebsiteItem } = require('./src/feeds');
const { buildYouTubeEmbed, buildWebsiteEmbed } = require('./src/embeds');

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const POLL_INTERVAL_MINUTES = Math.max(1, Number(process.env.POLL_INTERVAL_MINUTES || 5));
const POLL_INTERVAL_MS = POLL_INTERVAL_MINUTES * 60 * 1000;

const sources = [
  {
    key: 'youtube',
    label: 'YouTube',
    feedUrl: process.env.YOUTUBE_FEED_URL || '',
    channelId: process.env.YOUTUBE_CHANNEL_ID || process.env.DEFAULT_CHANNEL_ID || '',
    roleId: process.env.YOUTUBE_PING_ROLE_ID || '',
    normalize: normalizeYouTubeItem,
    buildEmbed: buildYouTubeEmbed,
  },
  {
    key: 'website',
    label: 'Website',
    feedUrl: process.env.WEBSITE_FEED_URL || '',
    channelId: process.env.WEBSITE_CHANNEL_ID || process.env.DEFAULT_CHANNEL_ID || '',
    roleId: process.env.WEBSITE_PING_ROLE_ID || '',
    normalize: normalizeWebsiteItem,
    buildEmbed: buildWebsiteEmbed,
  },
];

if (!DISCORD_TOKEN) {
  console.error('[config] DISCORD_TOKEN belum diisi di file .env!');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const state = loadState();
let isChecking = false;

async function checkSource(source) {
  if (!source.feedUrl) {
    return;
  }
  if (!source.channelId) {
    console.warn(`[${source.key}] Channel Discord belum diisi, dilewati.`);
    return;
  }

  let channel;
  try {
    channel = await client.channels.fetch(source.channelId);
  } catch (err) {
    console.error(`[${source.key}] Gagal mengambil channel ${source.channelId}:`, err.message);
    return;
  }

  if (!channel || !channel.isTextBased()) {
    console.error(`[${source.key}] Channel ${source.channelId} tidak ditemukan atau bukan text channel.`);
    return;
  }

  let feed;
  try {
    feed = await fetchFeed(source.feedUrl);
  } catch (err) {
    console.error(`[${source.key}] Gagal mengambil RSS (${source.feedUrl}):`, err.message);
    return;
  }

  const normalized = feed.items
    .map((item) => source.normalize(item, feed.title))
    .filter((item) => item.id && item.url);

  if (normalized.length === 0) {
    return;
  }

  const seenIds = getSeenIds(state, source.key);

  // Run pertama kali untuk source ini: simpan semua ID lama tanpa spam ke Discord
  if (seenIds.length === 0) {
    markSeen(state, source.key, normalized.map((item) => item.id));
    console.log(`[${source.key}] Inisialisasi awal: ${normalized.length} item lama disimpan (tidak dikirim).`);
    return;
  }

  // Ambil item baru, urutkan dari yang terlama ke terbaru agar urutan kirim rapi
  const newItems = normalized
    .filter((item) => !seenIds.includes(item.id))
    .reverse();

  if (newItems.length === 0) {
    return;
  }

  const sentIds = [];
  for (const item of newItems) {
    const content = source.roleId ? `<@&${source.roleId}>` : undefined;
    try {
      await channel.send({
        content,
        embeds: [source.buildEmbed(item)],
      });
      sentIds.push(item.id);
      console.log(`[${source.key}] Terkirim: ${item.title}`);
    } catch (err) {
      console.error(`[${source.key}] Gagal kirim "${item.title}":`, err.message);
    }
  }

  if (sentIds.length > 0) {
    markSeen(state, source.key, sentIds);
  }
}

async function checkAllSources() {
  if (isChecking) return;
  isChecking = true;

  try {
    for (const source of sources) {
      await checkSource(source);
    }
  } finally {
    isChecking = false;
  }
}

client.once(Events.ClientReady, async () => {
  const active = sources.filter((s) => s.feedUrl).map((s) => s.label);
  console.log(`Bot online sebagai ${client.user.tag}`);
  console.log(`Sumber aktif: ${active.length ? active.join(', ') : '(belum ada)'}`);
  console.log(`Interval pengecekan: setiap ${POLL_INTERVAL_MINUTES} menit`);

  await checkAllSources();
  setInterval(checkAllSources, POLL_INTERVAL_MS);
});

client.login(DISCORD_TOKEN);
