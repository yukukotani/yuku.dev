import type { MarkdownInstance } from 'astro';
import type { Article } from '../models/Article';

type Frontmatter = {
  title: string;
  publishDate: string;
};

export function getInternalArticles(): Article[] {
  const files = import.meta.glob<MarkdownInstance<Frontmatter>>('../pages/articles/**/*.md', { eager: true });
  return Object.values(files)
    .map(({ frontmatter, url }) => ({
      source: 'internal' as const,
      publishDate: new Date(frontmatter.publishDate),
      title: frontmatter.title,
      url: url as string,
    }))
    .sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime());
}
