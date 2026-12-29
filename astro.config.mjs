import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';

export default defineConfig({
  site: 'https://yuku.dev',
  markdown: {
    syntaxHighlight: 'prism',
    processor: unified({
      remarkPlugins: ['remark-math'],
      rehypePlugins: ['rehype-katex', ['rehype-external-links', { rel: ['noopener'], target: '_blank' }]],
    }),
  },
});
