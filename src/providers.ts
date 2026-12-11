export interface Provider {
  id: string;
  name: string;
  credentials: string;
  specialty: string;
  practice: string;
  address: string;
  city: string;
  zip: string;
  network: 'In network' | 'Out of network';
  languages: string[];
  accepting: boolean;
  virtual: boolean;
  rating: number;
  reviews: number;
  initials: string;
  color: string;
  about: string;
}

export const providers: Provider[] = [
  {
    id: 'p-01', name: 'Alex Morgan', credentials: 'MD', specialty: 'Primary care',
    practice: 'Willow Family Medicine', address: '120 Example Avenue',
    city: 'Seattle', zip: '98101', network: 'In network',
    languages: ['English', 'Spanish'], accepting: true, virtual: true,
    rating: 4.9, reviews: 128, initials: 'AM', color: 'sage',
    about: 'A whole-person approach to everyday health, preventive visits, and long-term wellness. Partners with adults to build care plans that fit their lives.',
  },
  {
    id: 'p-02', name: 'Samira Patel', credentials: 'MD', specialty: 'Cardiology',
    practice: 'Evergreen Heart Center', address: '240 Sample Street',
    city: 'Seattle', zip: '98104', network: 'In network',
    languages: ['English', 'Hindi'], accepting: true, virtual: true,
    rating: 4.8, reviews: 96, initials: 'SP', color: 'lavender',
    about: 'Focuses on heart health, preventive cardiology, and helping adults understand their cardiovascular care options.',
  },
  {
    id: 'p-03', name: 'Jordan Lee', credentials: 'DO', specialty: 'Primary care',
    practice: 'Northside Wellness Clinic', address: '360 Demo Lane',
    city: 'Seattle', zip: '98103', network: 'In network',
    languages: ['English', 'Korean'], accepting: true, virtual: false,
    rating: 4.9, reviews: 84, initials: 'JL', color: 'peach',
    about: 'Provides relationship-centered primary care, routine checkups, and preventive health support for adults and families.',
  },
  {
    id: 'p-04', name: 'Taylor Brooks', credentials: 'PhD', specialty: 'Mental health',
    practice: 'Open Path Counseling', address: '480 Example Way',
    city: 'Bellevue', zip: '98004', network: 'In network',
    languages: ['English'], accepting: true, virtual: true,
    rating: 4.9, reviews: 72, initials: 'TB', color: 'blue',
    about: 'Offers a welcoming space for adults seeking support with stress, life transitions, and emotional well-being.',
  },
  {
    id: 'p-05', name: 'Casey Rivera', credentials: 'MD', specialty: 'Dermatology',
    practice: 'Clearview Skin Clinic', address: '510 Sample Boulevard',
    city: 'Seattle', zip: '98101', network: 'In network',
    languages: ['English', 'Spanish'], accepting: false, virtual: true,
    rating: 4.7, reviews: 113, initials: 'CR', color: 'rose',
    about: 'Specializes in general dermatology, skin health education, and preventive skin examinations for adults.',
  },
  {
    id: 'p-06', name: 'Robin Chen', credentials: 'MD', specialty: 'Pediatrics',
    practice: 'Little Sprout Pediatrics', address: '620 Demo Court',
    city: 'Redmond', zip: '98052', network: 'In network',
    languages: ['English', 'Mandarin'], accepting: true, virtual: false,
    rating: 4.8, reviews: 65, initials: 'RC', color: 'sage',
    about: 'Supports children and their families with well-child visits, preventive care, and age-appropriate health guidance.',
  },
  {
    id: 'p-07', name: 'Jamie Okafor', credentials: 'MD', specialty: 'Orthopedics',
    practice: 'Summit Movement Center', address: '730 Example Drive',
    city: 'Bellevue', zip: '98004', network: 'Out of network',
    languages: ['English', 'French'], accepting: true, virtual: false,
    rating: 4.6, reviews: 58, initials: 'JO', color: 'peach',
    about: 'Focuses on musculoskeletal health, joint concerns, and helping adults explore options for improved movement.',
  },
  {
    id: 'p-08', name: 'Avery Wilson', credentials: 'MD', specialty: 'Primary care',
    practice: 'Harbor Community Health', address: '840 Sample Place',
    city: 'Tacoma', zip: '98402', network: 'In network',
    languages: ['English', 'French'], accepting: false, virtual: true,
    rating: 4.8, reviews: 91, initials: 'AW', color: 'lavender',
    about: 'Provides adult primary care with an emphasis on prevention, continuity, and clear conversations about health.',
  },
];

export interface Filters {
  query: string;
  location: string;
  specialty: string;
  language: string;
  inNetwork: boolean;
  accepting: boolean;
  virtual: boolean;
}

export const defaultFilters: Filters = {
  query: '', location: '', specialty: '', language: '',
  inNetwork: true, accepting: false, virtual: false,
};

export function describeResults(count: number, filters: Filters, sort: string): string {
  const criteria = [
    filters.query && `search: ${filters.query}`,
    filters.location && `location: ${filters.location}`,
    filters.inNetwork && 'in-network only',
    filters.specialty && `specialty: ${filters.specialty}`,
    filters.language && `language: ${filters.language}`,
    filters.accepting && 'accepting new patients',
    filters.virtual && 'virtual visits',
  ].filter(Boolean);
  const order = sort === 'name' ? 'name A to Z' : sort === 'rating' ? 'highest rated' : 'directory order';
  return `${count} ${count === 1 ? 'provider matches' : 'providers match'} your preferences${criteria.length ? `. ${criteria.join(', ')}` : ''}. Sorted by ${order}.`;
}

const normalize = (value: string) => value.trim().toLocaleLowerCase('en-US');

export function searchProviders(directory: Provider[], filters: Filters): Provider[] {
  const terms = normalize(filters.query).split(/\s+/).filter(Boolean);
  const location = normalize(filters.location);
  return directory.filter((provider) => {
    const text = normalize([
      provider.name, provider.credentials, provider.specialty, provider.practice,
      ...provider.languages,
    ].join(' '));
    return terms.every((term) => text.includes(term))
      && (!location || normalize(`${provider.city} ${provider.zip}`).includes(location))
      && (!filters.specialty || provider.specialty === filters.specialty)
      && (!filters.language || provider.languages.includes(filters.language))
      && (!filters.inNetwork || provider.network === 'In network')
      && (!filters.accepting || provider.accepting)
      && (!filters.virtual || provider.virtual);
  });
}
