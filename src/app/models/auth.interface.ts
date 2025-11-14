export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
}

export interface User {
  id: string;
  email: string;
  nombre: string;
  tipo?: 'admin' | 'user';
  status?: 'active' | 'inactive';
  createdAt?: string;
  updatedAt?: string;
}

export interface TokenValidationResponse {
  valid: boolean;
  payload?: {
    userId: string;
    email: string;
    name: string;
    type: string;
  };
  error?: string;
}

