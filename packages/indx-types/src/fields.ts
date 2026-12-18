import { Tolerance } from './enums.js';

export interface FieldProxy {
  fieldName: string;
  /** Read-only on GET; ignored on SET. */
  fieldType?: string | null;
  /** Read-only on GET; ignored on SET. */
  isArray?: boolean | null;
  /** Read-only on GET: some records lack the field. */
  optional?: boolean | null;
  /** Read-only on GET: a value of the field from the analysed records. */
  sampleValue?: string | null;
  /** Searched by its words, and in the word lookup. A field with neither this nor patternMatching is not searched. */
  wordMatching?: boolean | null;
  filterable?: boolean | null;
  facetable?: boolean | null;
  sortable?: boolean | null;
  /** Matched by pattern too, inside words and across the space between them (true), or by whole words only (false, the default). */
  patternMatching?: boolean | null;
  /** With pattern matching on: the index sizes, e.g. [3] or [2, 3]. */
  indexSizes?: number[] | null;
  numberOfStartCharacters?: number | null;
  numberOfStopCharacters?: number | null;
  embeddable?: boolean | null;
  /** Score weight multiplier (typical 1.0–3.0). Only meaningful when searchable. */
  weight?: number | null;
  /** Per-field length-normalisation parameter b. Range [0,1]. */
  bM25b?: number | null;
  /** Per-field term-frequency saturation parameter k1. Typical 1.0–2.0. */
  bM25k1?: number | null;
  /** The most a word may differ by in the field: Exact, OneEdit (the default), TwoEdits, ThreeEdits; a search's match.tolerance caps it. */
  tolerance?: Tolerance | null;
  /** The field's weight in the reranker (ranking.rerank) against the heaviest field; 0 leaves it
   * out of the reranker and the word lookup. */
  rerankWeight?: number | null;
  caseSensitive?: boolean | null;
  /** From how many letters the word being typed matches the start of a longer word in this
   * field; null takes the search's match.typingPrefixFrom. */
  typingPrefixFrom?: number | null;
  /** The name of the position the field holds a part of; '' takes it out, null leaves it. */
  positionName?: string | null;
  /** Which part of positionName: 'Latitude', 'Longitude', or 'Point' for the whole point in one field. */
  coordinate?: Coordinate | null;
  /** How a point field is written; null or 'Auto' finds it from the values. */
  positionFormat?: PositionFormat | null;
  /** Which number of a point field comes first; null or 'Auto' finds it, or takes the format's convention. */
  coordinateOrder?: CoordinateOrder | null;
  /** The coordinate system; null or 'Auto' is degrees. */
  coordinateSystem?: CoordinateSystem | null;
  /** Whether 0 and 0 are a position (false by default: a record with them has none). */
  keepZero?: boolean | null;
}

export type Coordinate = 'Latitude' | 'Longitude' | 'Point';
export type PositionFormat = 'Auto' | 'Fields' | 'Text' | 'Array' | 'Wkt';
export type CoordinateOrder = 'Auto' | 'LatLon' | 'LonLat';
export type CoordinateSystem = 'Auto' | 'Wgs84' | 'Euref89' | 'Euref89Utm32' | 'Euref89Utm33' | 'Euref89Utm35';
