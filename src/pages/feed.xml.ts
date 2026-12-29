import rss from '@astrojs/rss';
import { getInternalArticles } from '../libs/internalArticles';

export const GET = async () => {
  const articles = await getInternalArticles();
  return rss({
    title: 'こたにゆうくのブログ',
    description: 'こたにゆうくのブログ',
    site: import.meta.env.SITE,
    items: articles.map(({ publishDate, title, url }) => ({ pubDate: publishDate, title, link: url })),
    customData: `<language>ja-jp</language>`,
  });
};
