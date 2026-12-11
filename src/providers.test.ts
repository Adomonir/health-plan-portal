import { describe, it } from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { defaultFilters, describeResults, providers, searchProviders } from './providers.ts';

describe('provider directory search', () => {
  it('defaults to in-network providers and can include out-of-network care', () => {
    strictEqual(searchProviders(providers, defaultFilters).length, 7);
    strictEqual(searchProviders(providers, { ...defaultFilters, inNetwork: false }).length, 8);
  });

  describe('result announcements', () => {
    it('describes empty and singular results and the applied criteria', () => {
      strictEqual(describeResults(0, { ...defaultFilters, query: 'nobody', virtual: true }, 'recommended'), '0 providers match your preferences. search: nobody, in-network only, virtual visits. Sorted by directory order.');
      strictEqual(describeResults(1, { ...defaultFilters, inNetwork: false }, 'name'), '1 provider matches your preferences. Sorted by name A to Z.');
    });

    it('changes when filters change even if the result count does not', () => {
      const seattle = describeResults(1, { ...defaultFilters, location: 'Seattle' }, 'recommended');
      const bellevue = describeResults(1, { ...defaultFilters, location: 'Bellevue' }, 'recommended');
      strictEqual(seattle === bellevue, false);
      strictEqual(describeResults(1, defaultFilters, 'rating').endsWith('Sorted by highest rated.'), true);
    });
  });

  it('matches case-insensitive name, specialty, practice, and language tokens', () => {
    for (const query of ['  ALEX  MORGAN ', 'primary willow', 'SPANISH willow']) {
      deepStrictEqual(searchProviders(providers, { ...defaultFilters, query }).map((p) => p.id), ['p-01']);
    }
  });

  it('combines location, specialty, language, availability, and virtual filters', () => {
    deepStrictEqual(searchProviders(providers, {
      ...defaultFilters, location: ' SEATTLE ', specialty: 'Primary care',
      language: 'Spanish', accepting: true, virtual: true,
    }).map((p) => p.id), ['p-01']);
    deepStrictEqual(searchProviders(providers, { ...defaultFilters, location: '98004' }).map((p) => p.id), ['p-04']);
  });

  it('does not present unavailable or non-virtual providers as eligible', () => {
    const results = searchProviders(providers, { ...defaultFilters, accepting: true, virtual: true });
    deepStrictEqual(results.map((p) => p.id), ['p-01', 'p-02', 'p-04']);
  });

  it('returns an empty result for unmatched or conflicting requirements', () => {
    deepStrictEqual(searchProviders(providers, { ...defaultFilters, query: 'no-such-provider' }), []);
    deepStrictEqual(searchProviders(providers, { ...defaultFilters, specialty: 'Cardiology', location: 'Tacoma' }), []);
  });
});
