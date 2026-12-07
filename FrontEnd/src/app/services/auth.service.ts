import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser { id: number; name: string; email: string; }

interface AuthResponse { token: string; expiresAt: string; user: AuthUser; }

export const TOKEN_STORAGE_KEY = 'comparador.token';

@Injectable({providedIn:'root'})
export class AuthService {
  private http = inject(HttpClient);

  readonly user = signal<AuthUser | null>(null);

  constructor() {
    // Ao abrir a página com um token salvo, confirma com a API quem é o usuário.
    if (this.storedToken()) {
      this.http.get<AuthUser>('/api/auth/me').subscribe({
        next: user => this.user.set(user),
        error: () => this.logout()
      });
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/login', {email, password}).pipe(tap(response => this.save(response)));
  }

  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>('/api/auth/register', {name, email, password}).pipe(tap(response => this.save(response)));
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(TOKEN_STORAGE_KEY);
    this.user.set(null);
  }

  private save(response: AuthResponse): void {
    if (typeof localStorage !== 'undefined') localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
    this.user.set(response.user);
  }

  private storedToken(): string | null {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(TOKEN_STORAGE_KEY);
  }
}
