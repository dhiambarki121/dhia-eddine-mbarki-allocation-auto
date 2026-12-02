export type UserRole = 'USER' | 'ADMIN';

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface UserSession {
  userId: number;
  fullName: string;
  email: string;
  role: UserRole;
}