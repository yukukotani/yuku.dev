/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

// Declared here because the project does not depend on @types/node.
declare const process: { env: { VERCEL_ENV?: string } };

interface ImportMetaEnv {
  readonly SITE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv & Record<string, string>;
}
