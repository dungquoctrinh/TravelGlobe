import { useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  ChevronDown,
  CircleDollarSign,
  Compass,
  Heart,
  Hotel,
  Luggage,
  Map,
  MapPin,
  Plane,
  Search,
  Settings,
  SlidersHorizontal,
  Soup,
  Sun,
  Train,
  User,
  Utensils,
  Wifi,
  X,
} from 'lucide-react';
import GlobeScene from './GlobeScene';
import { categories, destinations, recommendationsFor } from './data';
import type { CategoryId, Destination, ServiceRecommendation } from './types';

const categoryIcons: Record<CategoryId, typeof Utensils> = {
  food: Utensils,
  transportation: Train,
  hotel: Hotel,
  flights: Plane,
  activities: Compass,
  money: Wifi,
};

const navItems = [
  { label: 'Explore', icon: Search, active: true },
  { label: 'Itinerary', icon: CalendarDays },
  { label: 'Map', icon: Map },
  { label: 'Bookings', icon: Luggage },
  { label: 'Saved', icon: Heart },
  { label: 'Profile', icon: User },
  { label: 'Settings', icon: Settings },
];

const origin = destinations.find((destination) => destination.id === 'london') ?? destinations[0];

function formatDestination(destination: Destination) {
  return `${destination.city}, ${destination.country}`;
}

function RecommendationCard({
  categoryId,
  services,
  saved,
  onToggleSaved,
}: {
  categoryId: CategoryId;
  services: ServiceRecommendation[];
  saved: Set<string>;
  onToggleSaved: (name: string) => void;
}) {
  const category = categories.find((item) => item.id === categoryId)!;
  const Icon = categoryIcons[category.id];

  return (
    <section className="recommendation-card">
      <div className="category-heading">
        <span className="category-icon" style={{ background: category.accent }}>
          <Icon size={17} />
        </span>
        <span>
          <strong>{category.label}</strong>
          <small>{category.subtitle}</small>
        </span>
        <button className="text-button" type="button">
          View all
        </button>
      </div>
      <div className="service-table">
        {services.slice(0, 4).map((service) => {
          const key = `${category.id}:${service.name}`;
          const isSaved = saved.has(key);
          return (
            <div className="service-row" key={key}>
              <span className="rank">{service.rank}</span>
              <span className="service-mark" style={{ background: category.accent }}>
                {service.name.slice(0, 1)}
              </span>
              <span className="service-main">
                <strong>{service.name}</strong>
                <small>{service.bestFor}</small>
              </span>
              <span className="price">{service.priceSignal}</span>
              <span className="availability">{service.availabilityNote}</span>
              <button className="open-button" type="button" onClick={() => onToggleSaved(key)}>
                {isSaved ? 'Saved' : service.ctaLabel}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function App() {
  const [activeDestination, setActiveDestination] = useState(destinations[0]);
  const [query, setQuery] = useState(formatDestination(destinations[0]));
  const [activeCategory, setActiveCategory] = useState<CategoryId>('food');
  const [savedServices, setSavedServices] = useState<Set<string>>(new Set());

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return destinations;
    return destinations.filter((destination) =>
      `${destination.city} ${destination.country} ${destination.region}`.toLowerCase().includes(normalized),
    );
  }, [query]);

  const allRecommendations = recommendationsFor(activeDestination.id);
  const grouped = categories.map((category) => ({
    ...category,
    services: allRecommendations.filter((service) => service.category === category.id),
  }));

  const selectedCategory = grouped.find((category) => category.id === activeCategory) ?? grouped[0];

  const selectDestination = (destination: Destination) => {
    setActiveDestination(destination);
    setQuery(formatDestination(destination));
  };

  const toggleSaved = (key: string) => {
    setSavedServices((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <main className="app-shell">
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand">
          <span className="brand-mark">
            <MapPin size={20} fill="currentColor" />
          </span>
          <span>TravelGlobe</span>
        </div>
        <nav className="side-nav">
          {navItems.map(({ label, icon: Icon, active }) => (
            <button className={`side-nav-item ${active ? 'active' : ''}`} type="button" key={label}>
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>
        <button className="theme-toggle" type="button">
          <Sun size={18} />
          <span>Theme</span>
          <ChevronDown size={14} />
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="top-tabs">
            <button className="top-tab active" type="button">
              <Search size={18} />
              Explore
            </button>
            <button className="top-tab" type="button">
              <Luggage size={18} />
              Trips
            </button>
            <button className="top-tab" type="button">
              <CalendarDays size={18} />
              Bookings
            </button>
            <button className="top-tab" type="button">
              <Heart size={18} />
              Saved
            </button>
          </div>
          <div className="profile">
            <Bell size={19} />
            <span className="avatar">A</span>
            <span>Alex</span>
            <ChevronDown size={14} />
          </div>
        </header>

        <div className="content-grid">
          <section className="globe-panel">
            <GlobeScene destination={activeDestination} origin={origin} />
            <div className="search-card">
              <label className="search-input">
                <Search size={21} />
                <input
                  aria-label="Search destination"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onFocus={(event) => event.currentTarget.select()}
                />
                {query && (
                  <button type="button" className="clear-button" onClick={() => setQuery('')} aria-label="Clear search">
                    <X size={15} />
                  </button>
                )}
              </label>
              <div className="suggestions-label">Popular destinations</div>
              <div className="suggestions">
                {(suggestions.length ? suggestions : destinations).slice(0, 8).map((destination) => (
                  <button
                    type="button"
                    className={`destination-option ${activeDestination.id === destination.id ? 'selected' : ''}`}
                    key={destination.id}
                    onClick={() => selectDestination(destination)}
                  >
                    <span className="destination-thumb">{destination.city.slice(0, 1)}</span>
                    <span>{formatDestination(destination)}</span>
                    <span className="arrow">↗</span>
                  </button>
                ))}
              </div>
              <button className="view-all" type="button">
                View all destinations
                <span>→</span>
              </button>
            </div>

            <div className="globe-controls" aria-hidden="true">
              <button type="button">⌖</button>
              <button type="button">+</button>
              <button type="button">−</button>
            </div>

            <div className="route-pill">
              <Plane size={22} />
              <span>
                <strong>Flying to {activeDestination.city}</strong>
                <small>8850 km · 10h 45m</small>
              </span>
              <button type="button">View route</button>
            </div>

            <div className="map-pin-label">
              <MapPin size={36} fill="#ff6849" />
              <strong>{activeDestination.city}</strong>
              <small>{activeDestination.country}</small>
            </div>
          </section>

          <aside className="recommendations" aria-label="Recommended travel services">
            <div className="recommended-heading">
              <span>Recommended for</span>
              <h1>{formatDestination(activeDestination)}</h1>
              <p>
                <Sun size={16} fill="#ffc044" /> {activeDestination.weather}
              </p>
            </div>
            <div className="category-tabs" role="tablist" aria-label="Recommendation categories">
              {categories.map((category) => {
                const Icon = categoryIcons[category.id];
                return (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === category.id}
                    className={`category-tab ${activeCategory === category.id ? 'active' : ''}`}
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                  >
                    <Icon size={16} />
                    {category.label}
                  </button>
                );
              })}
            </div>
            <RecommendationCard
              categoryId={selectedCategory.id}
              services={selectedCategory.services}
              saved={savedServices}
              onToggleSaved={toggleSaved}
            />
            <div className="all-categories">
              {grouped
                .filter((category) => category.id !== selectedCategory.id)
                .map((category) => (
                  <RecommendationCard
                    key={category.id}
                    categoryId={category.id}
                    services={category.services}
                    saved={savedServices}
                    onToggleSaved={toggleSaved}
                  />
                ))}
            </div>
          </aside>
        </div>

        <section className="planning-strip" aria-label="Trip planning overview">
          <div>
            <h2>Plan your trip to {activeDestination.city}</h2>
            <div className="planning-tabs">
              <button className="active" type="button">
                <Compass size={16} />
                Overview
              </button>
              <button type="button">
                <CalendarDays size={16} />
                Itinerary
              </button>
              <button type="button">
                <Hotel size={16} />
                Stay
              </button>
              <button type="button">
                <CircleDollarSign size={16} />
                Budget
              </button>
            </div>
          </div>
          <div className="trip-controls">
            <button type="button">
              <CalendarDays size={16} />
              May 25 - Jun 1
            </button>
            <button type="button">
              <User size={16} />2 Travelers
              <ChevronDown size={14} />
            </button>
            <button type="button" aria-label="Trip filters">
              <SlidersHorizontal size={16} />
            </button>
          </div>
          <div className="mini-route">
            <strong>Your route</strong>
            <span>10h 45m · 1 stop</span>
            <Soup size={20} />
          </div>
        </section>
      </section>
    </main>
  );
}

export default App;
