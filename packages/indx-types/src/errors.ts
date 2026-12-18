/** By name on the wire since 6.0. */
export enum JsonErrorType {
  None = 'None',
  ControlCharacters = 'ControlCharacters',
  TrailingComma = 'TrailingComma',
  UnescapedQuotes = 'UnescapedQuotes',
  UnescapedBackslash = 'UnescapedBackslash',
  StructuralError = 'StructuralError',
  UnknownError = 'UnknownError'
}

export interface ParseResult {
  token?: string | null;
  progressPercent: number;
  recordIndex: number;
  isEndOfStream: boolean;
  errorType: JsonErrorType;
  errorMessage?: string | null;
  /** Line inside the record (not the file) the fault is on, from 0. */
  lineNumber?: number | null;
  /** Byte inside that line of the record's UTF-8 text, from 0. */
  bytePositionInLine?: number | null;
  jsonPath?: string | null;
  wasSanitized: boolean;
  originalToken?: string | null;
}

export interface ProcessError {
  source?: string | null;
  message?: string | null;
  parseError?: ParseResult | null;
  /** UTC timestamp (ISO 8601) when the error was recorded. */
  timeStampUtc: string;
}

export interface ProcessErrorCount {
  error?: ProcessError | null;
  count: number;
}

/**
 * The place of a record that could not be read, or was repaired, as a failed `analyze`, `load` or
 * `replace` answers it: {@link ParseResult}'s place, with the record's text cut to an excerpt.
 */
export interface ParseErrorDetail {
  /** The record's place in the file, from 0. */
  recordIndex: number;
  /** Line inside the record, from 0. */
  lineNumber?: number | null;
  /** Byte inside that line of the record's UTF-8 text, from 0. */
  bytePositionInLine?: number | null;
  jsonPath?: string | null;
  errorType: JsonErrorType;
  /** True when the record was repaired and read. */
  wasSanitized: boolean;
  errorMessage?: string | null;
  /** The record's text round the fault, at most about 80 characters, `...` where cut. */
  excerpt?: string | null;
}

/** One error of a failed `analyze`, `load` or `replace`: its kind, how often, and the first place. */
export interface ParseErrorEntry {
  source: string;
  message: string;
  /** How many times it was met (1 for an error that stopped the operation). */
  count: number;
  parseError?: ParseErrorDetail | null;
}
