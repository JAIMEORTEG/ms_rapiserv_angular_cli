import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { LoginRequest, RegisterRequest, AuthResponse, User } from '../models/auth.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);

  private readonly currentUser = signal<User | null>(null);
  private readonly isAuthenticated = signal(false);

  constructor() {
    this.loadUserFromStorage();
  }

  getCurrentUser(): User | null {
    return this.currentUser();
  }

  getIsAuthenticated() {
    return this.isAuthenticated.asReadonly();
  }

  /**
   * Verifica si el usuario actual es administrador.
   * @returns true si el usuario tiene rol 'admin', false en caso contrario
   */
  isAdmin(): boolean {
    const user = this.currentUser();
    return user?.tipo === 'admin';
  }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>(`${this.apiService.authUrl}/login`, credentials, false).pipe(
      tap((response) => this.handleAuthResponse(response))
    );
  }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.apiService.post<AuthResponse>(`${this.apiService.authUrl}/register`, data, false).pipe(
      tap((response) => this.handleAuthResponse(response))
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return new Observable((observer) => {
        observer.error(new Error('No refresh token available'));
      });
    }

    return this.apiService.post<AuthResponse>(
      `${this.apiService.authUrl}/refresh`,
      { refreshToken },
      false
    ).pipe(
      tap((response) => this.handleAuthResponse(response))
    );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }

  private handleAuthResponse(response: AuthResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('refreshToken', response.refreshToken);
    localStorage.setItem('user', JSON.stringify(response.user));
    this.currentUser.set(response.user);
    this.isAuthenticated.set(true);
  }

  private loadUserFromStorage(): void {
    const userStr = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (userStr && token) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
        this.isAuthenticated.set(true);
        // Validar token al cargar
      } catch {
        this.logout();
      }
    }
  }
}

