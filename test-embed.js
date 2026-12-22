require('dotenv').config();

const { Client, Events, GatewayIntentBits } = require('discord.js');
const { fetchFeed, normalizeYouTubeItem, normalizeWebsiteItem } = require('./src/feeds');
const { buildYouTubeEmbed, buildWebsiteEmbed } = require('./src/embeds');

const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const TARGET_CHANNEL_ID =
  process.env.TEST_CHANNEL_ID ||
  process.env.DEFAULT_CHANNEL_ID ||
  process.env.WEBSITE_CHANNEL_ID ||
  process.env.YOUTUBE_CHANNEL_ID;

if (!DISCORD_TOKEN) {
  console.error('[test] DISCORD_TOKEN belum diisi di file .env!');
  process.exit(1);
}

if (!TARGET_CHANNEL_ID) {
  console.error('[test] Channel ID Discord belum diisi di file .env (isi DEFAULT_CHANNEL_ID / WEBSITE_CHANNEL_ID / YOUTUBE_CHANNEL_ID).');
  process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, async () => {
  console.log(`[test] Login sebagai ${client.user.tag}`);

  try {
    const channel = await client.channels.fetch(TARGET_CHANNEL_ID);
    if (!channel || !channel.isTextBased()) {
      console.error(`[test] Channel ${TARGET_CHANNEL_ID} tidak ditemukan atau bukan text channel.`);
      return;
    }

    const sources = [
      {
        label: 'Website',
        feedUrl: process.env.WEBSITE_FEED_URL,
        channelId: process.env.WEBSITE_CHANNEL_ID || TARGET_CHANNEL_ID,
        normalize: normalizeWebsiteItem,
        buildEmbed: buildWebsiteEmbed,
      },
      {
        label: 'YouTube',
        feedUrl: process.env.YOUTUBE_FEED_URL,
        channelId: process.env.YOUTUBE_CHANNEL_ID || TARGET_CHANNEL_ID,
        normalize: normalizeYouTubeItem,
        buildEmbed: buildYouTubeEmbed,
      },
    ];

    for (const source of sources) {
      if (!source.feedUrl) {
        console.log(`[test] ${source.label}: FEED_URL kosong, dilewati.`);
        continue;
      }

      const feed = await fetchFeed(source.feedUrl);
      const first = feed.items[0];
      if (!first) {
        console.log(`[test] ${source.label}: tidak ada item di RSS.`);
        continue;
      }

      const targetChannel = await client.channels.fetch(source.channelId);
      const item = source.normalize(first, feed.title);

      await targetChannel.send({
        content: `**[PREVIEW]** Contoh tampilan embed **${source.label}**:`,
        embeds: [source.buildEmbed(item)],
      });
      console.log(`[test] ${source.label}: preview terkirim ke #${targetChannel.name || source.channelId} (${item.title})`);
    }
  } catch (err) {
    console.error('[test] Gagal mengirim preview:', err.message);
  } finally {
    await client.destroy();
  }
});

client.login(DISCORD_TOKEN);
