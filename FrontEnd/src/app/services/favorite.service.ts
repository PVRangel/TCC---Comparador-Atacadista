import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FavoriteItem {
  productId: number; productName: string; brand: string; imageUrl: string; category: string; createdAt: string;
}

@Injectable({providedIn:'root'})
export class FavoriteService {
  private http = inject(HttpClient);

  list(): Observable<FavoriteItem[]> {
    return this.http.get<FavoriteItem[]>('/api/favorites');
  }

  add(productId: number): Observable<void> {
    return this.http.post<void>(`/api/favorites/${productId}`, null);
  }

  remove(productId: number): Observable<void> {
    return this.http.delete<void>(`/api/favorites/${productId}`);
  }
}
