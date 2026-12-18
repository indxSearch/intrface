import { FilterProxy } from './filters.js';
import { BoostProxy, BuryProxy } from './boost.js';
import { IndexTerms, Rungs, SearchMode, Tolerance } from './enums.js';

/** What counts as a hit. Every member optional: a member left out is the server's default. */
export interface MatchSetup {
  /** The most a word may differ by; caps each field's own (FieldProxy.tolerance). Default TwoEdits. */
  tolerance?: Tolerance;
  /** Fewest (the default): the first rung with hits. All: every rung up to the tolerance. */
  rungs?: Rungs;
  /** The shortest word given one edit (3), two (6) and three (9, where the tolerance is ThreeEdits); 0 is never. */
  oneEditFrom?: number;
  twoEditsFrom?: number;
  threeEditsFrom?: number;
  /** Where the cursor is in the text: the word it is in is the one being typed. Null: the last word. */
  cursorAt?: number | null;
  /** The word being typed also as the start of a longer word from this many letters (2), and within one edit from (6). */
  typingPrefixFrom?: number;
  typingPrefixOneEditFrom?: number;
  /** Words written together or apart count as the word. Default true. */
  joinedWords?: boolean;
}

/** Who comes in. */
export interface CandidateSetup {
  /** The candidates per row asked for (4): the bound is the rows times this, at most 5 000. */
  candidatesPerRow?: number;
  /** The bound itself, when set. */
  maxCandidates?: number | null;
  /** Which terms BM25F scores with. Default Both. */
  indexTerms?: IndexTerms;
  /** When no record holds every word: the most words, then pattern matches (isFallback). Default true. */
  fallback?: boolean;
  /** In EditDistance, BM25F's best not counted below the counted set, counted (toleranceCounts.rest)
   * and in the facets. Default false. */
  rest?: boolean;
  /** A page short of the rows filled, below the counted and not counted, with the records holding
   * the most of the words (result.fill.mostWords). Default false. */
  fillWithMostWords?: boolean;
  /** How many typo levels past the counted one fill a short page, below it and not counted: 0 no
   * fill (default), 1 the next level, 2 up to two typos. */
  fillReach?: number;
}

/** The order inside the rungs, with the boosts and buries as the tokens their endpoints give. */
export interface RankingProxy {
  /** Whether the reranker orders the candidates by how their words were met, in either mode. Default true. */
  rerank?: boolean;
  /** The reranker's share of the score, 0 to 1. Default 0.2. */
  share?: number;
  /** How far the share moves towards the reranker while the last word is typed. Default 0.5. */
  typingShift?: number;
  longFieldFrom?: number;
  longFieldWeightFloor?: number;
  /** The whole query in a field floors the score. Default true. */
  wholeQueryFloor?: boolean;
  /** Per field, its reranker weight in this search. */
  fieldWeights?: Record<string, number> | null;
  /** Per field, a boost inside BM25F's saturation. */
  fieldBoosts?: Record<string, number> | null;
  /** A list that is not empty is on; the dataset's boost rules apply to every search beside them. */
  boosts?: BoostProxy[] | null;
  buries?: BuryProxy[] | null;
  /** false leaves the dataset's stored boost rules out of this search; left out, they apply. The
   * search's own `boosts` apply either way. For a preview without the rules; a sort needs no such
   * thing, the rules only break its ties. */
  boostRules?: boolean | null;
  /** false leaves the dataset's stored bury rules out of this search; left out, they apply. */
  buryRules?: boolean | null;
  /** The owner's tie-break, e.g. `{ field: 'year', ascending: false }`: orders the equally
   * relevant records. A dataset may set it in its query parameters; `{}` turns that off. */
  tieBreak?: SortProxy | null;
}

/** A sort: `field` for a field's value, or `position` with `latitude` and `longitude` for the
 * distance (the nearest first), never both. As `sort` the sort a user picks: the records the search
 * counts, every one by it. As `ranking.tieBreak` the owner's: inside the tiers of relevance. One
 * with neither is none, which turns a dataset's tie-break off. */
export interface SortProxy {
  field?: string | null;
  /** With `field`: the smallest first (true, the default) or the largest. */
  ascending?: boolean;
  position?: string | null;
  latitude?: number;
  longitude?: number;
  /** With `position`: the step in metres the distances are taken in; 0 none. */
  precisionMeter?: number;
}

/** A search, as `POST .../search` takes it (6.0). */
export interface QueryProxy {
  text?: string | null;
  maxNumberOfRecordsToReturn?: number;
  /** How many ranked records to pass over before the first returned: page while `offset` is below
   * the result's `ranked`. Default 0. */
  offset?: number;
  /** EditDistance or Bm25f. Left out: the dataset's mode, else EditDistance. */
  mode?: SearchMode;
  /** Null or left out: the defaults. */
  match?: MatchSetup | null;
  candidates?: CandidateSetup | null;
  ranking?: RankingProxy | null;
  /** Return `matchReport`, in any mode: how each query word was met in each record. */
  enableMatchReport?: boolean;
  enableFacets?: boolean;
  /** The facetable fields to count; empty or left out counts every one. */
  facetFields?: string[] | null;
  /** The most values per facet field, the commonest first; 0 or left out returns them all.
   * `facetStats` is of every value counted either way. */
  facetValueLimit?: number;
  /** The records' JSON comes with the result, in `documents`, in the order of `records`: one call
   * instead of a search and a lookup. Default false. */
  includeDocuments?: boolean;
  /** With includeDocuments: only these top-level fields of each record. Null or empty: the whole record. */
  includeFields?: string[] | null;
  /** One record per value of these fields, in the ranking's order: the best-ranked kept, the next
   * with a value not seen taking a duplicate's place; `offset` counts the records kept. Each field
   * must have a role and not be an array. With includeFields, these fields must be among them. */
  collapseBy?: string[] | null;
  /** Named counts, each a filter expression: how many of the records `count` counts each lets
   * through, in the result's `counts`. Counted over the same set as the facets, so no extra search;
   * not the count a separate search with that filter would give where the typo levels differ. */
  counts?: Record<string, string> | null;
  /** The values ticked on facets, by Facetable field: the list holds records with one of a field's
   * values (OR within a field, AND between fields and with the filter), and each selected field's
   * facet is counted without its own selection. */
  facetSelections?: Record<string, string[]> | null;
  /** A range on a facet, by field: a filter expression on that field alone (`publishedYear >= 2010`),
   * the field Facetable and Filterable. Its facet and facetStats are counted without it. */
  facetRanges?: Record<string, string> | null;
  /** The sort a user picks: a Sortable field's value, or the distance from a point to a position.
   * Relevance decides which records are in the list, this their order. Null or absent is the
   * ranking. Not with `sortBy`. */
  sort?: SortProxy | null;
  /** The short form of `sort: { field }`: the field the records are sorted by. Not with `sort`. */
  sortBy?: string | null;
  /** With `sortBy`: the smallest first when true; false, the default, the largest. */
  sortAscending?: boolean;
  timeOutLimitMilliseconds?: number;
  filter?: FilterProxy | null;
  /** A filter expression, ANDed with `filter` when both are given. */
  filterExpression?: string | null;
  filterParameters?: Record<string, FilterProxy> | null;
  logPrefix?: string | null;
  /** The result then also says how well it explains the text: a {@link QueryFitResult}. */
  measureFit?: boolean;
  /** Who searches, as the shop names them: a person or a customer account (a hash, a customer
   * number). Stored with the search in the statistics; send the same on select and convert.
   * Left out: anonymous. In the body, not the address, which access logs keep. */
  subject?: string | null;
}

/** The body of `POST .../search`: a search, and with a `vector` a hybrid search (server 2.1), the
 * text search and the records nearest by meaning merged, answered as a search with a `hybrid` part. */
export interface SearchRequest extends QueryProxy {
  /** The text's vector, from the model the records' vectors were made with. */
  vector?: number[] | null;
  /** The Embeddable field the records' vectors are in. Left out: the dataset's only one. */
  embeddingField?: string | null;
  /** How the lists are merged: `wordsFirst` (left out) or `mixed`. */
  merge?: 'wordsFirst' | 'mixed';
}

/** One search of `POST .../search/multi`: a search that may say for itself how it goes into the
 * statistics, over the query string's `?count=`, `?source=` and `?session=`. With a `vector` it is a
 * hybrid search, as {@link SearchRequest}. */
export interface MultiSearchQuery extends SearchRequest {
  /** Whether this search is a visitor's; left out: the query string's. */
  count?: boolean | null;
  source?: string | null;
  session?: string | null;
}

/** One section of a {@link GroupedSearchRequest}. */
export interface SearchGroup {
  /** The section's key in the answer's `groups`; unique in the request. */
  name: string;
  /** A filter expression for the section, ANDed with the search's own `filterExpression`. */
  filter?: string | null;
  /** How many records the section lists; 0 lists none and still counts. */
  rows: number;
  /** Count by this filter instead of `filter`: list the upcoming events, count them all. */
  countFilter?: string | null;
  /** The section's own candidates, ranking and match, each replacing the search's whole. */
  candidates?: CandidateSetup | null;
  ranking?: RankingProxy | null;
  match?: MatchSetup | null;
  /** The section that is the visitor's search, the one recorded in the statistics; none marked: the first. */
  primary?: boolean;
}

/** The body of `POST .../search/groups`: one text answered in named sections. Everything but
 * `groups` is every section's. At most 20 groups. */
export interface GroupedSearchRequest extends QueryProxy {
  groups: SearchGroup[];
}
