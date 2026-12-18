import { FilterProxy } from './filters.js';

export interface VectorQueryProxy {
  fieldName?: string | null;
  vector?: number[] | null;
  maxResults?: number;
  /** How many candidates the search keeps in view (HNSW's efSearch): wider finds more of the true
   *  nearest and takes a little longer. 0 or left out: 50. At most 10 000 (server 2.1). */
  searchWidth?: number;
  filter?: FilterProxy | null;
}

export interface HybridQueryProxy {
  text?: string | null;
  maxNumberOfRecordsToReturn?: number;
  filter?: FilterProxy | null;
  timeOutLimitMilliseconds?: number;
  embeddingField?: string | null;
  vector?: number[] | null;
  /** The weighted merge's weight of the vectors, 0 to 1. Not read by `wordsFirst` and `mixed`. */
  alpha?: number;
  /** How the text's list and the nearest by meaning are put together (server 2.1): `weighted`
   *  (left out: the scores blended by `alpha`, answered as `EmbeddingResultEntry[]`), `wordsFirst` (the
   *  records holding every word first, the nearest by meaning below) or `mixed` (the two fused by
   *  rank). `wordsFirst` and `mixed` take the search's whole body (`QueryProxy`) beside these fields
   *  and answer as a search does, a record found by meaning alone with `source: "Vector"`. */
  merge?: 'weighted' | 'wordsFirst' | 'mixed';
}

export interface EmbeddingResultEntry {
  documentKey: number;
  /** The key as text (6.0: keys are text); a text key's documentKey is past what a number holds exactly. */
  key?: string;
  score: number;
}
