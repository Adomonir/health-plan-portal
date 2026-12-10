import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Icon from './Icon';
import type { IconName } from './Icon';
import { defaultFilters, locationSuggestions, providers, searchProviders } from './providers';
import type { Filters, Provider } from './providers';

const storageKey = 'evergreen-demo-saved-providers';
const specialties = [...new Set(providers.map((provider) => provider.specialty))].sort();
const languages = [...new Set(providers.flatMap((provider) => provider.languages))].sort();
const locations = locationSuggestions(providers);

function readSaved(): { ids: string[]; error: string } {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(stored) || !stored.every((id) => typeof id === 'string')) {
      return { ids: [], error: 'Saved providers could not be loaded because the stored data is invalid. Save a provider to replace it.' };
    }
    return { ids: stored.filter((id) => providers.some((provider) => provider.id === id)), error: '' };
  } catch {
    return { ids: [], error: 'Saved providers could not be loaded. Browser storage may be unavailable or contain invalid data.' };
  }
}

function ProviderModal({ provider, onClose, saved, onSave }: {
  provider: Provider; onClose: () => void; saved: boolean; onSave: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => { element?.close(); };
  }, []);

  return <dialog ref={dialog} className="provider-dialog" onCancel={onClose} onClick={(event) => {
    if (event.target === event.currentTarget) onClose();
  }} aria-labelledby="provider-title">
    <div className="dialog-content">
      <button className="icon-button dialog-close" onClick={onClose} aria-label="Close provider details" autoFocus><Icon name="close" /></button>
      <div className={`avatar avatar-large ${provider.color}`}>{provider.initials}</div>
      <p className="eyebrow">PROVIDER PROFILE</p>
      <h2 id="provider-title">Dr. {provider.name}, {provider.credentials}</h2>
      <p className="specialty">{provider.specialty} <span> | {provider.practice}</span></p>
      <div className="profile-tags"><span className={provider.network === 'In network' ? 'badge' : 'badge neutral'}><Icon name="shield" size={14} />{provider.network}</span><span className="rating"><Icon name="star" size={15} />{provider.rating.toFixed(1)} <span>({provider.reviews} demo reviews)</span></span></div>
      <h3>A little about this provider</h3>
      <p>{provider.about}</p>
      <div className="detail-grid">
        <div><h3>Office location</h3><p>{provider.practice}<br />{provider.address}<br />{provider.city}, WA {provider.zip}</p></div>
        <div><h3>Languages</h3><p>{provider.languages.join(', ')}</p><h3>Care options</h3><p>{provider.accepting ? 'Accepting new patients' : 'Not accepting new patients'}<br />{provider.virtual ? 'Virtual and in-person visits' : 'In-person visits'}</p></div>
      </div>
      <div className="demo-notice"><Icon name="help" /><p>This is a fictional provider. Addresses, ratings, availability, and network information are synthetic. Scheduling and calls are not available in this demo.</p></div>
      <button className={saved ? 'primary-button saved-action' : 'primary-button'} onClick={onSave}><Icon name={saved ? 'check' : 'heart'} size={18} />{saved ? 'Remove from saved providers' : 'Save this provider'}</button>
    </div>
  </dialog>;
}

function ProviderCard({ provider, saved, onSave, onDetails }: {
  provider: Provider; saved: boolean; onSave: () => void; onDetails: () => void;
}) {
  return <article className="provider-card">
    <div className={`avatar ${provider.color}`} aria-hidden="true">{provider.initials}<span className="avatar-mark"><Icon name="check" size={10} /></span></div>
    <div className="provider-info">
      <div className="provider-heading"><div><h3><button className="name-button" onClick={onDetails}>Dr. {provider.name}, {provider.credentials}</button></h3><p className="specialty">{provider.specialty}</p></div><button className={`save-button ${saved ? 'is-saved' : ''}`} onClick={onSave} aria-label={`${saved ? 'Unsave' : 'Save'} Dr. ${provider.name}`} aria-pressed={saved}><Icon name="heart" size={20} /></button></div>
      <p className="practice">{provider.practice}</p>
      <p className="location-line"><Icon name="pin" size={15} />{provider.city}, WA {provider.zip}</p>
      <div className="provider-meta"><span className={provider.network === 'In network' ? 'badge' : 'badge neutral'}><Icon name="shield" size={13} />{provider.network}</span><span className="rating"><Icon name="star" size={14} />{provider.rating.toFixed(1)} <span>({provider.reviews} reviews)</span></span></div>
      <div className="card-bottom"><div className="availability"><span className={provider.accepting ? 'status-dot' : 'status-dot unavailable'} />{provider.accepting ? 'Accepting new patients' : 'Not accepting new patients'}{provider.virtual && <span className="virtual-label"><Icon name="video" size={14} />Virtual visits</span>}</div><button className="details-button" onClick={onDetails}>View profile<Icon name="arrow" size={16} /></button></div>
    </div>
  </article>;
}

export default function App() {
  const [filters, setFilters] = useState<Filters>({ ...defaultFilters });
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [view, setView] = useState<'directory' | 'saved'>('directory');
  const [sort, setSort] = useState('recommended');
  const [selected, setSelected] = useState<Provider | null>(null);
  const [savedState, setSavedState] = useState(readSaved);
  const [announcement, setAnnouncement] = useState('');
  const [info, setInfo] = useState('');

  const results = useMemo(() => {
    const filtered = searchProviders(providers, filters)
      .filter((provider) => view !== 'saved' || savedState.ids.includes(provider.id));
    if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'rating') filtered.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    return filtered;
  }, [filters, sort, view, savedState.ids]);

  const filterCount = Number(filters.inNetwork) + Number(filters.accepting) + Number(filters.virtual)
    + Number(Boolean(filters.specialty)) + Number(Boolean(filters.language));

  function updateFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function removeFilter(key: keyof Filters) {
    const controlIds: Record<keyof Filters, string> = {
      query: 'provider-search', location: 'location-search', specialty: 'specialty-filter',
      language: 'language-filter', inNetwork: 'network-filter', accepting: 'accepting-filter',
      virtual: 'virtual-filter',
    };
    if (key === 'query') setQuery('');
    if (key === 'location') setLocation('');
    setFilters((current) => ({
      ...current,
      [key]: key === 'inNetwork' || key === 'accepting' || key === 'virtual' ? false : '',
    }));
    document.getElementById(controlIds[key])?.focus();
  }

  function reset() {
    setFilters({ ...defaultFilters });
    setQuery('');
    setLocation('');
  }

  function changeView(next: 'directory' | 'saved') {
    setView(next);
    reset();
    if (next === 'saved') setFilters({ ...defaultFilters, inNetwork: false });
    setInfo('');
  }

  function toggleSaved(provider: Provider) {
    const wasSaved = savedState.ids.includes(provider.id);
    const ids = wasSaved ? savedState.ids.filter((id) => id !== provider.id) : [...savedState.ids, provider.id];
    let error = '';
    try {
      localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      error = 'Your selection is saved only for this session. Browser storage is unavailable.';
    }
    setSavedState({ ids, error });
    setAnnouncement(`Dr. ${provider.name} ${wasSaved ? 'removed from' : 'added to'} saved providers.`);
  }

  function search(event: FormEvent) {
    event.preventDefault();
    setFilters((current) => ({ ...current, query, location }));
  }

  const navItems: { icon: IconName; label: string; target?: 'directory' | 'saved' }[] = [
    { icon: 'home', label: 'Overview' },
    { icon: 'search', label: 'Find care', target: 'directory' },
    { icon: 'heart', label: 'Saved providers', target: 'saved' },
    { icon: 'card', label: 'My coverage' },
    { icon: 'document', label: 'Claims & spending' },
    { icon: 'message', label: 'Messages' },
  ];

  return <div className="app-shell">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="sidebar">
      <a href="#main" className="brand" onClick={() => changeView('directory')} aria-label="Evergreen Health home"><span className="brand-symbol"><Icon name="leaf" size={27} /></span><span>evergreen<span className="brand-sub">HEALTH PLAN</span></span></a>
      <div className="workspace-label">YOUR MEMBER PORTAL</div>
      <nav aria-label="Main navigation">{navItems.map((item) => <button key={item.label} className={`nav-item ${item.target === view ? 'active' : ''}`} aria-current={item.target === view ? 'page' : undefined} onClick={() => item.target ? changeView(item.target) : setInfo(`${item.label} is not part of this provider-directory demo. Use Find care or Saved providers to explore.`)}><Icon name={item.icon} size={20} /><span>{item.label}</span>{item.target === 'saved' && savedState.ids.length > 0 && <span className="nav-count">{savedState.ids.length}</span>}{item.target === view && <span className="active-dot" />}</button>)}</nav>
      <div className="sidebar-bottom"><div className="support-card"><span className="support-icon"><Icon name="message" size={22} /></span><h3>A little help goes a long way.</h3><p>We can help you find your next step.</p><button onClick={() => setInfo('Demo support: search by provider, specialty, city, or ZIP code. Open a profile to see care options, and use the heart to save a provider on this browser. No live support or medical advice is provided.')}>Get support<Icon name="arrow" size={16} /></button></div><div className="secure-label"><Icon name="shield" size={15} />Local demo · Synthetic data</div></div>
    </aside>

    <div className="main-shell">
      <header className="topbar"><div className="breadcrumb">Member portal<Icon name="chevron" size={13} /><span>{view === 'directory' ? 'Find care' : 'Saved providers'}</span></div><div className="topbar-right"><span className="demo-pill">DEMO EXPERIENCE</span><span className="header-divider" /><div className="member-avatar">DM</div><div className="member-label">Demo member<span>Evergreen Choice PPO</span></div></div></header>
      <main id="main">
        <div className="page-title-row"><div><p className="eyebrow">YOUR HEALTH. YOUR PEOPLE.</p><h1>{view === 'directory' ? 'Good care starts with the right provider.' : 'Your care, a little closer.'}</h1><p className="page-subtitle">{view === 'directory' ? 'Find someone who fits your needs, your life, and your health plan.' : 'Keep your favorite providers in one place. Saved on this browser, just for you.'}</p></div><div className="plan-chip"><span className="plan-icon"><Icon name="shield" size={21} /></span><div>Your demo plan<strong>Evergreen Choice PPO</strong></div><span className="plan-status">Active demo</span></div></div>

        {info && <div className="info-banner" role="status"><Icon name="help" /><span>{info}</span><button className="icon-button" aria-label="Dismiss message" onClick={() => setInfo('')}><Icon name="close" size={16} /></button></div>}
        {savedState.error && <div className="error-banner" role="alert">{savedState.error}</div>}
        <section className="search-panel" aria-label="Search provider directory"><div className="search-panel-heading"><span className="small-icon"><Icon name="search" size={18} /></span><h2>{view === 'directory' ? 'Find your next care connection' : 'Search your saved providers'}</h2><span className="directory-label">PROVIDER DIRECTORY</span></div><form className="search-form" onSubmit={search}><div className="search-field"><label htmlFor="provider-search">Provider, specialty, or practice</label><div className="input-wrap"><Icon name="search" size={20} /><input id="provider-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="e.g. primary care, Alex Morgan" /></div></div><div className="search-field location-field"><label htmlFor="location-search">City or ZIP code</label><div className="input-wrap"><Icon name="pin" size={20} /><input id="location-search" list="location-suggestions" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="e.g. Seattle or 98101" /><datalist id="location-suggestions">{locations.map((suggestion) => <option key={suggestion} value={suggestion} />)}</datalist></div></div><button className="primary-button search-submit" type="submit"><Icon name="search" size={19} />Search providers</button></form><div className="popular-searches"><span>Popular searches</span>{['Primary care', 'Mental health', 'Pediatrics'].map((specialty) => <button key={specialty} onClick={() => { setQuery(''); setLocation(''); setFilters({ ...defaultFilters, inNetwork: view === 'directory', specialty }); }}>{specialty}<Icon name="arrow" size={12} /></button>)}</div></section>

        <div className="directory-layout"><aside className="filters" aria-label="Filter providers"><div className="filter-heading"><h2><Icon name="sliders" size={18} />Filters<span aria-hidden="true">{filterCount}</span></h2><button className="text-button" onClick={reset}>Reset</button></div><fieldset><legend>Coverage</legend><label className="checkbox-label"><input id="network-filter" type="checkbox" checked={filters.inNetwork} onChange={(event) => updateFilter('inNetwork', event.target.checked)} /><span>In-network providers only<small>Make the most of your plan</small></span></label></fieldset><fieldset><legend>Specialty</legend><div className="select-wrap"><select id="specialty-filter" aria-label="Specialty" value={filters.specialty} onChange={(event) => updateFilter('specialty', event.target.value)}><option value="">All specialties</option>{specialties.map((specialty) => <option key={specialty}>{specialty}</option>)}</select><Icon name="down" size={14} /></div></fieldset><fieldset><legend>Availability & visit type</legend><label className="checkbox-label"><input id="accepting-filter" type="checkbox" checked={filters.accepting} onChange={(event) => updateFilter('accepting', event.target.checked)} /><span>Accepting new patients</span></label><label className="checkbox-label"><input id="virtual-filter" type="checkbox" checked={filters.virtual} onChange={(event) => updateFilter('virtual', event.target.checked)} /><span>Offers virtual visits<Icon name="video" size={15} /></span></label></fieldset><fieldset><legend>Language</legend><div className="select-wrap"><select id="language-filter" aria-label="Language" value={filters.language} onChange={(event) => updateFilter('language', event.target.value)}><option value="">Any language</option>{languages.map((language) => <option key={language}>{language}</option>)}</select><Icon name="down" size={14} /></div></fieldset><div className="filter-tip"><Icon name="help" size={18} /><p>A good fit matters.<br /><span>Check a provider's profile for languages and care options.</span></p></div></aside>

          <section className="results-section" aria-label="Provider results"><div className="results-toolbar"><div><h2>{view === 'saved' ? 'Saved providers' : 'Providers for you'}<span className="result-number" aria-hidden="true">{results.length}</span></h2><p role="status" aria-atomic="true">{results.length} {results.length === 1 ? 'provider matches' : 'providers match'} {filters.query || filters.location ? 'your search' : 'your preferences'}{filters.location && ` in ${filters.location}`}. {filterCount} {filterCount === 1 ? 'filter' : 'filters'} active.</p></div><label className="sort-label">Sort by<select value={sort} onChange={(event) => setSort(event.target.value)}><option value="recommended">Directory order</option><option value="rating">Highest rated</option><option value="name">Name A-Z</option></select></label></div>
            {(filters.query || filters.location || filterCount > 0) && <div className="active-filters" aria-label="Active search and filters">
              {filters.query && <button aria-label={`Remove search: ${filters.query}`} onClick={() => removeFilter('query')}>Search: {filters.query}<Icon name="close" size={12} /></button>}
              {filters.location && <button aria-label={`Remove location: ${filters.location}`} onClick={() => removeFilter('location')}>Location: {filters.location}<Icon name="close" size={12} /></button>}
              {filters.inNetwork && <button aria-label="Remove in-network providers only filter" onClick={() => removeFilter('inNetwork')}>In-network only<Icon name="close" size={12} /></button>}
              {filters.specialty && <button aria-label={`Remove specialty filter: ${filters.specialty}`} onClick={() => removeFilter('specialty')}>{filters.specialty}<Icon name="close" size={12} /></button>}
              {filters.language && <button aria-label={`Remove language filter: ${filters.language}`} onClick={() => removeFilter('language')}>{filters.language}<Icon name="close" size={12} /></button>}
              {filters.accepting && <button aria-label="Remove accepting new patients filter" onClick={() => removeFilter('accepting')}>Accepting patients<Icon name="close" size={12} /></button>}
              {filters.virtual && <button aria-label="Remove virtual visits filter" onClick={() => removeFilter('virtual')}>Virtual visits<Icon name="close" size={12} /></button>}
            </div>}
            <div className="provider-list">{results.map((provider) => <ProviderCard key={provider.id} provider={provider} saved={savedState.ids.includes(provider.id)} onSave={() => toggleSaved(provider)} onDetails={() => setSelected(provider)} />)}</div>
            {results.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name={view === 'saved' && savedState.ids.length === 0 ? 'heart' : 'search'} size={30} /></span><h3>{view === 'saved' && savedState.ids.length === 0 ? 'Your care connections start here' : 'No providers found just yet'}</h3><p>{view === 'saved' && savedState.ids.length === 0 ? 'Tap the heart on a provider to save them for later.' : 'Try a different city, name, or specialty, or broaden your filters.'}</p><button className="primary-button" onClick={() => { if (view === 'saved' && savedState.ids.length === 0) changeView('directory'); else reset(); }}>{view === 'saved' && savedState.ids.length === 0 ? 'Explore providers' : 'Reset search'}</button></div>}
            <div className="results-footnote"><Icon name="shield" size={16} /><p>All providers and reviews are fictional. Network status and availability are for demonstration only. This demo does not confirm benefits or provide medical advice.</p></div>
          </section></div>
        <section className="care-banner"><div className="care-banner-icon"><Icon name="users" size={28} /></div><div><h2>A healthier you starts with a conversation.</h2><p>Your primary care provider is your partner in everyday well-being.</p></div><button onClick={() => { changeView('directory'); setFilters({ ...defaultFilters, specialty: 'Primary care', accepting: true }); }}>Find primary care<Icon name="arrow" size={17} /></button></section>
        <footer><span>&copy; {new Date().getFullYear()} Evergreen Health. Fictional demonstration brand.</span><span>No real member or medical data. <span className="footer-dot">·</span> Built around you.</span></footer>
      </main>
    </div>
    <span className="sr-only" role="status">{announcement}</span>
    {selected && <ProviderModal provider={selected} onClose={() => setSelected(null)} saved={savedState.ids.includes(selected.id)} onSave={() => toggleSaved(selected)} />}
  </div>;
}
