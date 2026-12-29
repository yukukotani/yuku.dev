// 1. `astro:content`からユーティリティをインポート
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// 2. コレクションを定義
const calculus2024Collection = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/calculus-2024' }),
});
// 3. コレクションを登録するために、単一の`collections`オブジェクトをエクスポート
export const collections = {
  'calculus-2024': calculus2024Collection,
};
