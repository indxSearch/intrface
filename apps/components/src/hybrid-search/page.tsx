import '@indxsearch/intrface/styles.css';
import { useSearchContext } from '@indxsearch/intrface';
import { Chip } from '@indxsearch/systm';
import { MockSearchProvider } from '../mock/MockSearchProvider';
import styles from './page.module.css';

/** "toys that come alive" on a film catalogue, merged words first: the records holding every word
 *  first, those the vectors brought below them with byVector set. */
const FILMS = [
  { title: 'Toys That Come Alive at Night', year: 2019 },
  { title: 'When the Toys Come Alive', year: 2008 },
  { title: 'Toy Story', year: 1995, byVector: true },
  { title: 'The Nutcracker', year: 1993, byVector: true },
  { title: 'Pinocchio', year: 1940, byVector: true },
].map((f, i) => ({
  documentKey: i + 1, score: f.byVector ? 0 : 60000 - i, position: i + 1,
  document: { title: f.title, year: f.year }, ...(f.byVector ? { byVector: true } : {}),
}));

function Results() {
  const { state } = useSearchContext();
  return (
    <div>
      {(state.results ?? []).map(r => (
        <div key={r.documentKey} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: '0.5px solid var(--lv2)', font: 'var(--indx-text-sm)' }}>
          <span>{r.document.title}</span>
          <span style={{ color: 'var(--lv5)' }}>{r.document.year}</span>
          {r.byVector && <Chip>By meaning</Chip>}
        </div>
      ))}
    </div>
  );
}

const CODE = `<SearchProvider
  url={url} team={team} dataset={dataset} preAuthenticatedToken={token}
  hybrid={{
    embed: text => myModel.embed(text), // the model the records were embedded with
    // merge: 'mixed',                  // optional: the other merge
    // field: 'text_vec',               // optional: only with several Embeddable fields
  }}
>`;

export default function HybridSearchPage() {
  return (
    <MockSearchProvider results={FILMS}>
      <main className={styles.main}>
        <div className={styles.section}>
          <h1 className={styles.title}>Hybrid search</h1>
          <p className={styles.desc}>
            <code>SearchProvider</code>'s <code>hybrid</code> option: the page searches by text and meaning together, merged
            on the server (Indx server 2.0.2), and every component reads the merged list as it reads a search. With{' '}
            <code>wordsFirst</code> the records holding every word come first and the closest by meaning below them, so a name
            typed right is never pushed down; with <code>mixed</code> the two lists are woven together by position, for descriptions and
            questions. A result found by meaning alone has <code>byVector</code>, here shown as a chip.
          </p>
          <p className={styles.note}>
            The mock provider runs no search: the list is "toys that come alive" as the words-first merge would order it on a film
            catalogue.
          </p>
        </div>
        <div className={styles.grid}>
          <div className={styles.demo}>
            <h2 className={styles.heading}>The merged list, words first</h2>
            <Results />
          </div>
          <div className={styles.demo}>
            <h2 className={styles.heading}>The option</h2>
            <pre style={{ font: 'var(--indx-text-sm)', fontFamily: 'var(--indx-font-mono)', whiteSpace: 'pre-wrap', margin: 0 }}>{CODE}</pre>
          </div>
        </div>
      </main>
    </MockSearchProvider>
  );
}
