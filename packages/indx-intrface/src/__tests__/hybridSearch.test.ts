// @vitest-environment node
// Hybrid search on the page (Dec 2026): with the `hybrid` option the page's search goes to
// search with the text's vector (the field and the merge left to the server unless named), the answer read as a search's, a record found
// by meaning alone marked. The vector is asked for once per text and shared with Search or ask.
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { createSearch } from '../core';
import { server } from './mocks/server';
import { SEARCH_RESPONSE } from './mocks/fixtures';

const DS_BASE = 'http://localhost/api/teams/team/datasets/test';

function until(search: ReturnType<typeof createSearch>, ok: () => boolean, ms = 2000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (ok()) return resolve();
    const timer = setTimeout(() => { stop(); reject(new Error('timed out')); }, ms);
    const stop = search.subscribe(() => { if (ok()) { clearTimeout(timer); stop(); resolve(); } });
  });
}

/** The searches sent, by route, and the texts embedded. */
function record() {
  const sent: { route: string; body: any }[] = [];
  const embedded: string[] = [];
  const hybridAnswer = {
    ...SEARCH_RESPONSE,
    records: [...SEARCH_RESPONSE.records, { documentKey: 99, key: '99', score: 0, source: 'Vector' }],
    documents: [...SEARCH_RESPONSE.records.map(r => ({ id: r.documentKey })), { id: 99, title: 'by meaning' }],
  };
  server.use(
    http.post(`${DS_BASE}/search`, async ({ request }) => {
      const body = await request.json() as any;
      const hybrid = Array.isArray(body.vector);
      sent.push({ route: hybrid ? 'hybrid' : 'search', body });
      return HttpResponse.json(hybrid ? hybridAnswer : SEARCH_RESPONSE);
    }),
  );
  const embed = async (text: string) => { embedded.push(text); return [0.1, 0.2, 0.3]; };
  return { sent, embedded, embed };
}

function open(embed: (t: string) => Promise<number[]>, merge?: 'wordsFirst' | 'mixed', field?: string) {
  return createSearch({
    url: 'http://localhost', team: 'team', dataset: 'test', preAuthenticatedToken: 'test-token', enableFacets: false,
    hybrid: { embed, merge, field },
  });
}

describe('hybrid search', () => {
  it('sends the typed text with its vector and nothing else, and marks what meaning found', async () => {
    const { sent, embedded, embed } = record();
    const search = open(embed);
    search.start();
    await until(search, () => !search.getSnapshot().isFetchingInitial);
    search.setQuery('shoe');
    await until(search, () => (search.getSnapshot().state.results?.length ?? 0) > 0);

    const hybrid = sent.filter(s => s.route === 'hybrid');
    expect(hybrid).toHaveLength(1);
    expect(hybrid[0].body).toMatchObject({ text: 'shoe', vector: [0.1, 0.2, 0.3], includeDocuments: true });
    expect(hybrid[0].body.embeddingField).toBeUndefined();
    expect(hybrid[0].body.merge).toBeUndefined();
    expect(embedded).toEqual(['shoe']);
    const results = search.getSnapshot().state.results!;
    expect(results[results.length - 1]).toMatchObject({ documentKey: 99, byVector: true });
    expect(results[0].byVector).toBeUndefined();
  });

  it('shares the vector with Search or ask, asked for once', async () => {
    const { embedded, embed } = record();
    const search = open(embed, 'mixed', 'text_vec');
    search.start();
    await until(search, () => !search.getSnapshot().isFetchingInitial);
    search.setQuery('shoe');
    await until(search, () => (search.getSnapshot().state.results?.length ?? 0) > 0);

    expect(await search.hybridOf('shoe')).toEqual({ vector: [0.1, 0.2, 0.3], merge: 'mixed' });
    expect(embedded).toEqual(['shoe']);
    expect(await search.hybridOf('')).toBeNull();

    // A page that names the field and the merge sends them.
    const named = record().sent;
    search.setQuery('boot');
    await until(search, () => named.length > 0);
    expect(named[0].body).toMatchObject({ embeddingField: 'text_vec', merge: 'mixed' });
  });

  it("searches the text alone under the visitor's sort, and when embedding fails", async () => {
    const { sent, embed } = record();
    let fail = false;
    const search = open(async t => { if (fail) throw new Error('model down'); return embed(t); });
    search.start();
    await until(search, () => !search.getSnapshot().isFetchingInitial);

    search.setQuery('shoe');
    search.setSort('price', true);
    await until(search, () => !search.getSnapshot().state.isLoading && sent.length > 0);
    expect(sent.every(s => s.route === 'search')).toBe(true);

    search.setSort(null, true);
    fail = true;
    sent.length = 0;
    search.setQuery('boot');
    await until(search, () => !search.getSnapshot().state.isLoading && sent.length > 0);
    expect(sent.every(s => s.route === 'search')).toBe(true);
    expect(search.getSnapshot().state.error).toBeUndefined();
  });

  it('a page without hybrid never sends a vector', async () => {
    const { sent } = record();
    const search = createSearch({ url: 'http://localhost', team: 'team', dataset: 'test', preAuthenticatedToken: 'test-token', enableFacets: false });
    search.start();
    await until(search, () => !search.getSnapshot().isFetchingInitial);
    search.setQuery('shoe');
    await until(search, () => (search.getSnapshot().state.results?.length ?? 0) > 0);
    expect(sent.length).toBeGreaterThan(0);
    expect(sent.every(s => s.route === 'search')).toBe(true);
    expect(await search.hybridOf('shoe')).toBeNull();
  });
});
