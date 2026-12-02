export interface Car {
  id: number;
  name: string;
  brand: string;
  category: 'Citadine' | 'Berline' | 'SUV' | 'Sportive';
  pricePerDay: number;
  transmission: 'Manuelle' | 'Automatique';
  seats: number;
  imageUrl: string;
  available: boolean;
}