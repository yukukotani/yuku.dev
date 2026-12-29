import type { Article } from '../models/Article';

export type TimelineYear = {
  year: number;
  retrospective?: Article;
  articles: Article[];
};

export function buildTimeline(articles: readonly Article[]): TimelineYear[] {
  const byYear = Map.groupBy(articles, (article) => article.publishDate.getUTCFullYear());

  return [...byYear].map(([year, inYear]) => {
    const retrospective = inYear.find((article) => article.isRetrospective);
    return { year, retrospective, articles: inYear.filter((article) => article !== retrospective) };
  });
}
