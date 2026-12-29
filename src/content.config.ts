import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const post = z.object({
  title: z.string(),
  description: z.string().optional(),
  publishDate: z.date(),
  ogImage: z.url().optional(),
});

export const collections = {
  articles: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
    schema: post.extend({
      retrospective: z.boolean().optional(),
      cover: z.string().optional(),
      coverAlt: z.string().optional(),
    }),
  }),
  'calculus-2024': defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/calculus-2024' }),
    schema: post,
  }),
};
