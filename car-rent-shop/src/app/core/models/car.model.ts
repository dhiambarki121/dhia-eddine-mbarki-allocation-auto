export type CarCategory = 'CITADINE' | 'BERLINE' | 'SUV' | 'SPORTIVE';
export type Transmission = 'MANUELLE' | 'AUTOMATIQUE';

export interface CarResponse {
  id: number;
  brand: string;
  model: string;
  category: CarCategory;
  pricePerDay: number;
  transmission: Transmission;
  seats: number;
  city: string;
  imageUrl: string | null;
  available: boolean;
}

export interface CarRequest {
  brand: string;
  model: string;
  category: CarCategory;
  pricePerDay: number;
  transmission: Transmission;
  seats: number;
  city: string;
  imageUrl?: string;
  available?: boolean;
}

export interface CarFilterParams {
  onlyAvailable?: boolean;
  category?: CarCategory | '';
  transmission?: Transmission | '';
  maxPrice?: number | null;
  city?: string;
  search?: string;
}