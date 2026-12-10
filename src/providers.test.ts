import { describe, it } from 'node:test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { defaultFilters, locationSuggestions, providers, searchProviders } from './providers.ts';

describe('location suggestions', () => {
  it('returns sorted unique standalone city and ZIP values from the supplied directory', () => {
    const directory = [
      { ...providers[0], city: 'Zebraville', zip: '12345' },
      { ...providers[1], city: 'appleton', zip: '67890' },
      { ...providers[2], city: 'Zebraville', zip: '67890' },
      { ...providers[3], city: 'Appleton', zip: '12345' },
    ];
    deepStrictEqual(locationSuggestions(directory), ['12345', '67890', 'Appleton', 'Zebraville', 'appleton']);
    deepStrictEqual(locationSuggestions([]), []);
  });

  it('does not alter directory order or the order of subsequent searches', () => {
    const directory = [providers[4], providers[0], providers[2], providers[6]];
    const original = [...directory];
    locationSuggestions(directory);
    deepStrictEqual(directory, original);
    deepStrictEqual(searchProviders(directory, { ...defaultFilters, location: 'seattle' }).map((p) => p.id),
      ['p-05', 'p-01', 'p-03']);
    deepStrictEqual(searchProviders(directory, { ...defaultFilters, inNetwork: false }).map((p) => p.id),
      ['p-05', 'p-01', 'p-03', 'p-07']);
  });
});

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
