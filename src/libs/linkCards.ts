import { defineHastPlugin, htmlToHast, type HastNode } from 'satteri';

type Element = Extract<HastNode, { type: 'element' }>;

type LinkCard = {
  url: string;
  title: string;
  description?: string;
  image?: string;
  favicon?: string;
};

const FETCH_TIMEOUT_MS = 10_000;

const isHttp = (url: string) => /^https?:\/\//.test(url);

function getElements(node: HastNode): Element[] {
  if (!('children' in node)) return [];
  return node.children.flatMap((child) => [...(child.type === 'element' ? [child] : []), ...getElements(child)]);
}

const hasIconRel = (rel: unknown) => Array.isArray(rel) && rel.includes('icon');

function getText(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim() || undefined : undefined;
}

function parseLinkCard(url: string, html: string, pageUrl: string): LinkCard | undefined {
  const elements = getElements(htmlToHast(html));

  const getMeta = (name: string) =>
    elements
      .filter(({ tagName, properties }) => tagName === 'meta' && [properties.property, properties.name].includes(name))
      .map(({ properties }) => getText(properties.content))
      .find(Boolean);
  const resolve = (href: unknown) => {
    const resolved = typeof href === 'string' ? URL.parse(href, pageUrl)?.href : undefined;
    return resolved && isHttp(resolved) ? resolved : undefined;
  };

  const titleText = elements.find(({ tagName }) => tagName === 'title')?.children[0];
  const title = getMeta('og:title') ?? (titleText?.type === 'text' ? getText(titleText.value) : undefined);
  if (!title) return undefined;

  const icons = elements.filter(({ tagName, properties }) => tagName === 'link' && hasIconRel(properties.rel));
  // Sites list bitmaps up to several thousand px wide, and SVG stays sharp and small at any size
  const icon = icons.find(({ properties }) => properties.type === 'image/svg+xml') ?? icons[0];

  return {
    url,
    title,
    description: getMeta('og:description') ?? getMeta('description'),
    image: resolve(getMeta('og:image')),
    favicon: resolve(icon?.properties.href),
  };
}

async function fetchLinkCard(url: string): Promise<LinkCard | undefined> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const card = parseLinkCard(url, await response.text(), response.url);
    if (!card) throw new Error('no title');
    return card;
  } catch (error) {
    console.warn(`[link-cards] Leaving ${url} as a plain link:`, error);
    return undefined;
  }
}

const cache = new Map<string, Promise<LinkCard | undefined>>();

function getLinkCard(url: string): Promise<LinkCard | undefined> {
  const card = cache.get(url) ?? fetchLinkCard(url);
  cache.set(url, card);
  return card;
}

function element(tagName: string, className: string, children: Element['children']): Element {
  return { type: 'element', tagName, properties: { className: [className] }, children };
}

function image(className: string, src: string): Element {
  return {
    type: 'element',
    tagName: 'img',
    properties: { className: [className], src, alt: '', loading: 'lazy' },
    children: [],
  };
}

function renderLinkCard({ url, title, description, image: thumbnail, favicon }: LinkCard): Element {
  const text = (value: string) => ({ type: 'text' as const, value });
  const body = element('div', 'link-card-body', [
    element('div', 'link-card-title', [text(title)]),
    ...(description ? [element('div', 'link-card-description', [text(description)])] : []),
    element('div', 'link-card-site', [
      ...(favicon ? [image('link-card-favicon', favicon)] : []),
      element('span', 'link-card-host', [text(new URL(url).hostname)]),
    ]),
  ]);
  const card = element('a', 'link-card', [body, ...(thumbnail ? [image('link-card-image', thumbnail)] : [])]);
  card.properties.href = url;
  return card;
}

const isBlank = (node: HastNode) =>
  (node.type === 'text' && !node.value.trim()) || (node.type === 'element' && node.tagName === 'br');

function getBareUrl(node: HastNode): string | undefined {
  if (node.type !== 'element' || node.tagName !== 'a' || node.children.length !== 1) return undefined;
  const [child] = node.children;
  const { href } = node.properties;
  if (child.type !== 'text' || typeof href !== 'string' || !isHttp(href)) return undefined;
  // The href is percent-encoded while the text is as written, e.g. for Japanese Wikipedia URLs
  return URL.parse(child.value)?.href === URL.parse(href)?.href ? href : undefined;
}

export const linkCards = defineHastPlugin({
  name: 'link-cards',
  element: {
    filter: ['p'],
    async visit(node, ctx) {
      const parent = ctx.parent(node);
      if (parent?.type === 'element' && parent.tagName === 'li') return;

      const links = node.children.filter((child) => !isBlank(child));
      const urls = links.map(getBareUrl).filter((url) => url !== undefined);
      if (urls.length === 0 || urls.length !== links.length) return;

      const cards = await Promise.all(urls.map(getLinkCard));
      if (!cards.some(Boolean)) return;
      ctx.replaceNode(
        node,
        cards.map((card, i) => (card ? renderLinkCard(card) : { ...node, children: [links[i]] })),
      );
    },
  },
});
