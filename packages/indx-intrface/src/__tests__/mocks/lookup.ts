import { HttpResponse } from 'msw';

/** A `documents/lookup` answer as the server writes it: each record as JSON text, "" for a key
 *  no record has. Mocks answer with this, never with the objects themselves, or a page that
 *  forgets to parse them passes here and fails against a real server. */
export function lookupJson(records: unknown[]) {
  return HttpResponse.json(records.map(r => (r == null ? '' : JSON.stringify(r))));
}
