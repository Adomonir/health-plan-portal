import { describe, it } from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { defaultFilters, providers, searchProviders } from './providers.ts';

describe('provider directory search', () => {
  it('defaults to in-network providers and can include out-of-network care', () => {
    strictEqual(searchProviders(providers, defaultFilters).length, 7);
    strictEqual(searchProviders(providers, { ...defaultFilters, inNetwork: false }).length, 8);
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
