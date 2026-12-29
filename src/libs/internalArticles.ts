import { getCollection, type CollectionEntry } from 'astro:content';
import type { Article } from '../models/Article';

function toArticle({ id, data }: CollectionEntry<'articles'>): Article {
  return {
    source: 'internal',
    publishDate: data.publishDate,
    title: data.title,
    url: `/articles/${id}`,
    isRetrospective: data.retrospective,
    cover: data.cover ? { src: data.cover, alt: data.coverAlt ?? '' } : undefined,
  };
}

export async function getInternalArticles(): Promise<Article[]> {
  const entries = await getCollection('articles');
  return entries.map(toArticle).sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime());
}

export async function getNeighbours(
  entry: CollectionEntry<'articles'>,
): Promise<{ previous?: Article; next?: Article }> {
  const articles = await getInternalArticles();
  const { url } = toArticle(entry);
  const index = articles.findIndex((article) => article.url === url);
  return { previous: articles[index + 1], next: articles[index - 1] };
}
