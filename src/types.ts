export type CategoryId =
  | 'food'
  | 'transportation'
  | 'hotel'
  | 'flights'
  | 'activities'
  | 'money';

export interface Destination {
  id: string;
  city: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  summary: string;
  popularNeeds: string[];
  weather: string;
}

export interface ServiceRecommendation {
  category: CategoryId;
  rank: number;
  name: string;
  bestFor: string;
  priceSignal: '$' | '$$' | '$$$';
  availabilityNote: string;
  ctaLabel: string;
  url?: string;
}

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  subtitle: string;
  accent: string;
}
