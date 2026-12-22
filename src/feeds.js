const Parser = require('rss-parser');

const parser = new Parser({
  timeout: 15000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; RSSReader/1.0)',
    Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
  },
  customFields: {
    item: [
      ['yt:videoId', 'ytVideoId'],
      ['media:group', 'mediaGroup'],
      ['media:thumbnail', 'mediaThumbnail'],
      ['media:content', 'mediaContent'],
    ],
  },
});

function stripHtml(text = '') {
  return String(text)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, maxLength = 220) {
  const cleaned = stripHtml(text);
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 3).trimEnd()}...`;
}

function extractYouTubeThumbnail(item) {
  if (item.ytVideoId) {
    return `https://i.ytimg.com/vi/${item.ytVideoId}/maxresdefault.jpg`;
  }
  const groupThumb = item.mediaGroup?.['media:thumbnail']?.[0]?.$?.url;
  if (groupThumb) return groupThumb;
  return item.mediaThumbnail?.$?.url || null;
}

function extractWebsiteThumbnail(item) {
  if (item.enclosure?.url) return item.enclosure.url;
  if (item.mediaContent?.$?.url) return item.mediaContent.$.url;
  if (item.mediaThumbnail?.$?.url) return item.mediaThumbnail.$.url;

  // Fallback: cari tag <img src="..."> pertama di konten HTML
  const html = item['content:encoded'] || item.content || '';
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

async function fetchFeed(url) {
  const feed = await parser.parseURL(url);
  return {
    title: feed.title || '',
    link: feed.link || '',
    items: Array.isArray(feed.items) ? feed.items : [],
  };
}

function normalizeYouTubeItem(item, feedTitle) {
  const id = item.ytVideoId || item.id || item.link;
  const description =
    item.mediaGroup?.['media:description']?.[0] || item.contentSnippet || item.content || '';

  return {
    id,
    title: item.title || 'Video Baru',
    url: item.link,
    author: item.author || feedTitle || 'Seputar Otaku',
    publishedAt: item.isoDate || item.pubDate || null,
    summary: truncate(description, 200),
    thumbnail: extractYouTubeThumbnail(item),
  };
}

function normalizeWebsiteItem(item, feedTitle) {
  const id = item.guid || item.id || item.link;
  const category = Array.isArray(item.categories) && item.categories.length > 0
    ? (typeof item.categories[0] === 'string' ? item.categories[0] : item.categories[0]?._)
    : null;

  return {
    id,
    title: item.title || 'Artikel Baru',
    url: item.link,
    author: item.creator || item.author || feedTitle || 'Seputar Otaku',
    category,
    publishedAt: item.isoDate || item.pubDate || null,
    summary: truncate(item.contentSnippet || item.content || '', 240),
    thumbnail: extractWebsiteThumbnail(item),
  };
}

module.exports = {
  fetchFeed,
  normalizeYouTubeItem,
  normalizeWebsiteItem,
};
