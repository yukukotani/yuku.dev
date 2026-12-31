import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import katex from 'katex';
import { linkCards } from './src/libs/linkCards.ts';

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

const isBlank = (node) => (node.type === 'text' && !node.value.trim()) || node.tagName === 'br';

const figures = {
  name: 'figures',
  element: {
    filter: ['p'],
    visit(node, ctx) {
      const result = [];
      for (const child of node.children) {
        if (isBlank(child)) continue;
        const figure = result.at(-1);
        if (child.tagName === 'img') {
          result.push({ type: 'element', tagName: 'figure', properties: {}, children: [child] });
        } else if (child.tagName === 'em' && figure?.children.length === 1) {
          figure.children.push({ ...child, tagName: 'figcaption' });
        } else {
          return;
        }
      }
      if (result.length > 0) ctx.replaceNode(node, result);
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
      hastPlugins: [figures, linkCards, externalLinks],
    }),
  },
});
