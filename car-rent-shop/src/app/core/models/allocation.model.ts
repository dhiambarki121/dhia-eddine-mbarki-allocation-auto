export type AllocationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'RETURNED';

export interface AllocationRequest {
  carId: number;
  startDate: string; // format ISO YYYY-MM-DD
  endDate: string;   // format ISO YYYY-MM-DD
}

export interface AllocationResponse {
  id: number;
  userId: number;
  userFullName: string;
  userEmail: string;
  carId: number;
  carBrand: string;
  carModel: string;
  carImageUrl: string | null;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: AllocationStatus;
  adminNote: string | null;
  createdAt: string;
}