import type { Article } from '../models/Article';
import { fetchNoteArticles } from './fetchNoteArticles';
import { fetchSpeakerDeckArticles } from './fetchSpeakerDeckArticles';
import { fetchUbieZennArticles, fetchYukuZennArticles } from './fetchZennArticles';
import { getInternalArticles } from './internalArticles';

export async function getAllArticles(): Promise<Article[]> {
  const sources = await Promise.all([
    getInternalArticles(),
    fetchYukuZennArticles(),
    fetchUbieZennArticles(),
    fetchNoteArticles(),
    fetchSpeakerDeckArticles(),
  ]);
  return sources.flat().sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime());
}
