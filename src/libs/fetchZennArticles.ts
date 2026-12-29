import type { Article } from '../models/Article';

export async function fetchYukuZennArticles(): Promise<readonly Article[]> {
  const res = await fetch('https://zenn.dev/api/articles?username=yuku&count=100&order=latest');
  const body = await res.json();

  return (body.articles as any[]).map((article) => ({
    source: 'zenn',
    publishDate: new Date(article.published_at),
    title: article.title,
    url: `https://zenn.dev/${article.user.username}/articles/${article.slug}`,
  }));
}

const ubieZennSlugs: string[] = ['firebase-auth-hack', 'oss-donation'];

export async function fetchUbieZennArticles(): Promise<readonly Article[]> {
  const bodies = await Promise.all(
    ubieZennSlugs.map(async (slug) => {
      const res = await fetch(`https://zenn.dev/api/articles/${slug}`);
      return await res.json();
    }),
  );

  return bodies.map((body) => ({
    source: 'zenn',
    publishDate: new Date(body.article.published_at),
    title: body.article.title,
    url: `https://zenn.dev/${body.article.user.username}/articles/${body.article.slug}`,
  }));
}
