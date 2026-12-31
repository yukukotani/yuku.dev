# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## コマンド

### 開発
```bash
pnpm dev          # 開発サーバーを起動 (http://localhost:4321)
pnpm build        # 本番用ビルド
pnpm format       # oxfmtでコード整形
```

## アーキテクチャ概要

このプロジェクトは、Astroベースの個人ブログサイトで、3つの異なるソースから記事を統合して表示します。

### 記事ソース

1. **内部記事** (`src/content/articles/YYYY-MM-DD/*.md`)
   - Content Collectionsで管理。frontmatterは `src/content.config.ts` のスキーマで検証し、違反するとビルドが失敗する
   - 1年の振り返り記事は `retrospective: true` を付ける。写真があれば `cover`（3:2の画像パス）と `coverAlt` も指定する
   - `src/pages/articles/[...slug].astro` がArticleLayoutでレンダリング

2. **Zenn記事** (外部API)
   - 個人記事: `fetchYukuZennArticles()` - yukukotaniアカウントの記事
   - Ubie記事: `fetchUbieZennArticles()` - 特定slugの記事を取得

3. **Note記事** (外部API)
   - `fetchNoteArticles()` - yukukotaniアカウントの記事を取得

### 定期再デプロイ

外部記事はビルド時に取得するため、`vercel.json` の `schedules.redeploy` が `api/redeploy.ts` を毎日実行し、本番を再デプロイする。Deploy HookのURLはVercelのProduction環境変数 `DEPLOY_HOOK_URL` に置く。

### 重要な実装パターン

- **記事の統合**: `src/libs/articles.ts` の `getAllArticles()` が全ソースの記事を新しい順に返し、トップとRSSで共有する。トップは `src/libs/timeline.ts` の `buildTimeline()` で年ごとにまとめる
- **内部記事の一覧**: `src/libs/internalArticles.ts` が一覧と前後の記事リンクを返す
- **日付ベースURL**: 内部記事は `/articles/YYYY-MM-DD/slug` 形式
- **微分積分ノート**: `src/content/calculus-2024/` も内部記事と同じくContent Collectionsで管理する。トップとRSSには載せない
- **スタイリング**: CSS Modules (`*.module.css`) でコンポーネントごとにスコープ化。記事本文のスタイルは `src/styles/prose.module.css`

### Markdown拡張

- MarkdownはSätteri (`@astrojs/markdown-satteri`) で処理し、拡張は `astro.config.mjs` にプラグインとして定義
- GitHub Flavored Markdown
- 数式サポート (KaTeX)
- 外部リンクは自動的に新規タブで開く
- 段落内が画像だけなら `<figure>` のカードになる。画像の直後の行に `*キャプション*` と書くとキャプションが付く（Zennと同じ記法）
- URLだけの段落はOGPのリンクカードになる（`src/libs/linkCards.ts`）。ビルド時に取得し、失敗したURLは警告を出して通常のリンクのまま残す
