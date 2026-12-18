import { describe, expect, it } from 'vitest';
import { recordsOfLookup } from '../core/lookup';

describe('recordsOfLookup', () => {
  it('parses each record the server sent as JSON text, in order', () => {
    expect(recordsOfLookup(['{"id":1,"title":"The Kingdom"}', '{"id":2}'])).toEqual([{ id: 1, title: 'The Kingdom' }, { id: 2 }]);
  });
  it('gives null for a key no record has, and for text that is not JSON', () => {
    expect(recordsOfLookup(['', 'not json', '{"id":3}'])).toEqual([null, null, { id: 3 }]);
  });
  it('keeps a record that is already an object, and answers an answer that is not a list with none', () => {
    expect(recordsOfLookup([{ id: 4 }, null])).toEqual([{ id: 4 }, null]);
    expect(recordsOfLookup({ title: 'refused' })).toEqual([]);
  });
});
