import rss from '@astrojs/rss';
import { getAllArticles } from '../libs/articles';

export const GET = async () => {
  const articles = await getAllArticles();
  return rss({
    title: 'こたにゆうくのブログ',
    description: 'こたにゆうくのブログ',
    site: import.meta.env.SITE,
    items: articles.map(({ publishDate, title, url }) => ({ pubDate: publishDate, title, link: url })),
    customData: `<language>ja-jp</language>`,
  });
};
