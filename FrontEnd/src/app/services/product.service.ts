import { Injectable, inject, isDevMode, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, tap, throwError } from 'rxjs';

export interface ProductOffer {
  id: number; productId: number; productName: string; supplier: string; brand: string; price: number;
  packageQuantity: string; unitPrice: string; imageUrl: string; category: string;
  availability: string; collectedAt: string; productUrl: string;
}

type DemoOffer = Omit<ProductOffer, 'productId'>;

// Dados demonstrativos. Só são usados em desenvolvimento (isDevMode) quando a API falha,
// e a interface sinaliza isso via `usingDemo`. Em produção a falha é apresentada como erro.
const DEMO_OFFERS_RAW: DemoOffer[] = [
  {id:1,productName:'Macarrão Espaguete',supplier:'Assaí Atacadista',brand:'Dona Benta',price:4.99,packageQuantity:'500 g',unitPrice:'R$ 9,98/kg',imageUrl:'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=500',category:'Massas',availability:'Disponível na consulta',collectedAt:'Demonstração — sem coleta real',productUrl:'#'},
  {id:2,productName:'Macarrão Espaguete',supplier:'Atacadão',brand:'Dona Benta',price:4.69,packageQuantity:'500 g',unitPrice:'R$ 9,38/kg',imageUrl:'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=500',category:'Massas',availability:'Disponibilidade não informada',collectedAt:'Demonstração — sem coleta real',productUrl:'#'},
  {id:3,productName:'Leite Integral',supplier:'Supermercados BH',brand:'Italac',price:5.49,packageQuantity:'1 L',unitPrice:'R$ 5,49/L',imageUrl:'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500',category:'Laticínios',availability:'Disponível na consulta',collectedAt:'Demonstração — sem coleta real',productUrl:'#'},
  {id:4,productName:'Arroz Tipo 1',supplier:'Assaí Atacadista',brand:'Prato Fino',price:24.90,packageQuantity:'5 kg',unitPrice:'R$ 4,98/kg',imageUrl:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',category:'Mercearia',availability:'Disponibilidade não informada',collectedAt:'Demonstração — sem coleta real',productUrl:'#'},
  {id:5,productName:'Óleo de Soja',supplier:'Atacado Vem',brand:'Liza',price:7.29,packageQuantity:'900 ml',unitPrice:'R$ 8,10/L',imageUrl:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500',category:'Mercearia',availability:'Disponível na consulta',collectedAt:'Demonstração — sem coleta real',productUrl:'#'}
];
const DEMO_OFFERS: ProductOffer[] = DEMO_OFFERS_RAW.map(offer => ({ ...offer, productId: offer.id }));

@Injectable({providedIn:'root'})
export class ProductService {
  private http = inject(HttpClient);

  /** true quando a última resposta exibida veio dos dados demonstrativos (somente em desenvolvimento). */
  readonly usingDemo = signal(false);

  list(): Observable<ProductOffer[]> {
    return this.withFallback(this.http.get<ProductOffer[]>('/api/products'), () => DEMO_OFFERS);
  }

  getById(id: number): Observable<ProductOffer> {
    return this.withFallback(this.http.get<ProductOffer>(`/api/products/${id}`),
      () => DEMO_OFFERS.find(p => p.id === id));
  }

  search(term: string): Observable<ProductOffer[]> {
    const params = new HttpParams().set('q', term);
    const needle = term.toLowerCase();
    return this.withFallback(this.http.get<ProductOffer[]>('/api/products/search', {params}),
      () => DEMO_OFFERS.filter(p => `${p.productName} ${p.brand} ${p.category}`.toLowerCase().includes(needle)));
  }

  private withFallback<T>(request: Observable<T>, demo: () => T | undefined): Observable<T> {
    return request.pipe(
      tap(() => this.usingDemo.set(false)),
      catchError(error => {
        const fallback = isDevMode() ? demo() : undefined;
        if (fallback === undefined) return throwError(() => error);
        this.usingDemo.set(true);
        return of(fallback);
      })
    );
  }
}
