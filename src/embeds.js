const { EmbedBuilder } = require('discord.js');

function buildYouTubeEmbed(item) {
  const embed = new EmbedBuilder()
    .setColor(0xff0000)
    .setAuthor({
      name: `YouTube • ${item.author}`,
      url: 'https://www.youtube.com/@seputarotaku',
    })
    .setTitle(item.title)
    .setURL(item.url)
    .setFooter({ text: 'Seputar Otaku • Video Terbaru' });

  if (item.summary) {
    embed.setDescription(item.summary);
  }
  if (item.thumbnail) {
    embed.setImage(item.thumbnail);
  }
  if (item.publishedAt) {
    embed.setTimestamp(new Date(item.publishedAt));
  }

  return embed;
}

function buildWebsiteEmbed(item) {
  const embed = new EmbedBuilder()
    .setColor(0x2563eb)
    .setAuthor({
      name: item.category ? `Artikel • ${item.category}` : 'Artikel • Seputar Otaku',
      url: 'https://seputarotaku.com',
    })
    .setTitle(item.title)
    .setURL(item.url)
    .setFooter({ text: `Oleh ${item.author}` });

  if (item.summary) {
    embed.setDescription(item.summary);
  }
  if (item.thumbnail) {
    embed.setImage(item.thumbnail);
  }
  if (item.publishedAt) {
    embed.setTimestamp(new Date(item.publishedAt));
  }

  return embed;
}

module.exports = {
  buildYouTubeEmbed,
  buildWebsiteEmbed,
};
