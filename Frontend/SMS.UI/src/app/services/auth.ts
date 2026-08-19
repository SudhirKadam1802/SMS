import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'https://localhost:7178/api/Auth';

  constructor(private http: HttpClient) {}

  register(username: string, password: string): Observable<string> {

    return this.http.post<string>(
      `${this.apiUrl}/register`,
      {
        username,
        password
      },
      {
        responseType: 'text' as 'json'
      }
    );
  }

  login(
    username: string,
    password: string
  ): Observable<{ token: string }> {

    return this.http.post<{ token: string }>(
      `${this.apiUrl}/login`,
      {
        username,
        password
      }
    ).pipe(

      tap((response) => {

        localStorage.setItem('token', response.token);
        localStorage.setItem('username', username);

      })

    );
  }

  logout(): void {

    localStorage.removeItem('token');
    localStorage.removeItem('username');

  }

  private isTokenExpired(token: string): boolean {

    try {

      const payload = token.split('.')[1];

      if (!payload) {
        return true;
      }

      const normalized = payload
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const decoded = JSON.parse(
        atob(normalized)
      );

      if (!decoded.exp) {
        return true;
      }

      return Date.now() >= decoded.exp * 1000;

    }
    catch {

      return true;

    }
  }

  isAuthenticated(): boolean {

    const token = localStorage.getItem('token');

    if (!token) {
      return false;
    }

    if (this.isTokenExpired(token)) {

      this.logout();

      return false;
    }

    return true;
  }

  getToken(): string | null {

    return localStorage.getItem('token');

  }

  getUsername(): string | null {

    return localStorage.getItem('username');

  }
}