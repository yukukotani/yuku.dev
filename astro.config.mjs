import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import katex from 'katex';

const renderMath = (displayMode) => (node, ctx) => {
  // `{ raw }` would be re-parsed as Markdown, which strips the backslashes in the TeX source
  ctx.replaceNode(node, { type: 'html', value: katex.renderToString(node.value, { displayMode }) });
};

const math = { name: 'katex', math: renderMath(true), inlineMath: renderMath(false) };

const externalLinks = {
  name: 'external-links',
  element: {
    filter: ['a'],
    visit(node, ctx) {
      if (/^https?:\/\//.test(node.properties.href)) {
        ctx.setProperty(node, 'target', '_blank');
        ctx.setProperty(node, 'rel', ['noopener']);
      }
    },
  },
};

export default defineConfig({
  site: 'https://yuku.dev',
  markdown: {
    syntaxHighlight: 'prism',
    processor: satteri({
      features: { math: true },
      mdastPlugins: [math],
      hastPlugins: [externalLinks],
    }),
  },
});
