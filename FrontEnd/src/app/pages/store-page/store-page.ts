import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ProductOffer, ProductService } from '../../services/product.service';
import { FavoriteItem, FavoriteService } from '../../services/favorite.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-store-page', standalone: true,
  imports: [RouterLink, FormsModule, CurrencyPipe],
  templateUrl: './store-page.html', styleUrl: './store-page.css'
})
export class StorePage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private favoriteApi = inject(FavoriteService);
  readonly products = inject(ProductService);
  readonly auth = inject(AuthService);

  page = 'search'; query = '';
  results = signal<ProductOffer[]>([]);
  loading = signal(false); message = signal(''); errorMessage = signal('');
  flippedIds = signal<number[]>([]);
  allOffers = signal<ProductOffer[]>([]);
  detailOffer = signal<ProductOffer | null>(null);
  favorites = signal<FavoriteItem[]>([]);

  authMode = signal<'login' | 'register'>('login'); authError = signal(''); authBusy = signal(false);
  name = ''; email = ''; password = '';

  readonly categories = ['Massas','Laticínios','Arroz e Feijão','Bebidas','Carnes','Óleos','Limpeza','Higiene','Mercearia','Congelados'];
  private readonly categoryIcons: Record<string, string> = {
    'Massas':'🍝','Laticínios':'🥛','Arroz e Feijão':'🍚','Bebidas':'🥤','Carnes':'🥩',
    'Óleos':'🫒','Limpeza':'🧽','Higiene':'🧴','Mercearia':'🛒','Congelados':'❄️'
  };

  // Ícone usado no lugar da foto quando o fornecedor não publicou imagem do produto.
  categoryIcon(category: string): string { return this.categoryIcons[category] ?? '🛒'; }

  constructor() {
    // Sempre que o usuário entra ou sai, a lista de favoritos é recarregada.
    effect(() => {
      if (this.auth.user()) this.loadFavorites();
      else this.favorites.set([]);
    });
  }

  ngOnInit() {
    this.route.data.subscribe(data => {
      this.page = data['page'] ?? 'search';
      if (this.page === 'search') {
        // Usa o termo da URL (ex.: /pesquisa?q=Massas) já na primeira busca.
        this.query = this.route.snapshot.queryParamMap.get('q') ?? this.query;
        this.search();
      }
      if (this.page === 'comparison') this.loadComparison();
      if (this.page === 'details') this.loadDetail();
    });
    this.route.paramMap.subscribe(() => { if (this.page === 'details') this.loadDetail(); });
    this.route.queryParamMap.subscribe(params => {
      const q = params.get('q');
      if (q && q !== this.query) { this.query = q; this.search(); }
    });
  }

  search() {
    const term = this.query.trim();
    this.loading.set(true); this.errorMessage.set('');
    const request = term ? this.products.search(term) : this.products.list();
    request.subscribe({
      next: data => {
        this.results.set(data); this.loading.set(false);
        this.message.set(data.length ? '' : 'Nenhum resultado encontrado para essa palavra-chave.');
      },
      error: () => this.failLoad('Não foi possível consultar as ofertas agora. Verifique se a API está em execução.', true)
    });
  }

  selectCategory(category: string) {
    // Na tela de categorias não há lista de resultados: abre a pesquisa já filtrada.
    if (this.page !== 'search') { this.router.navigate(['/pesquisa'], { queryParams: { q: category } }); return; }
    this.query = category; this.search();
  }

  toggleCard(id: number) {
    this.flippedIds.update(ids => ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]);
  }

  get comparisonGroups() {
    const groups = new Map<string, ProductOffer[]>();
    for (const item of this.allOffers()) {
      const key = [item.productName, item.brand, item.packageQuantity].join('|');
      groups.set(key, [...(groups.get(key) || []), item]);
    }
    return [...groups.entries()].map(([key, items]) => ({
      key, name: items[0].productName, brand: items[0].brand, packageQuantity: items[0].packageQuantity,
      offers: [...items].sort((a, b) => a.price - b.price)
    }));
  }

  isFavorite(item: ProductOffer): boolean {
    return this.favorites().some(fav => fav.productId === item.productId);
  }

  toggleFavorite(item: ProductOffer, event: Event) {
    event.stopPropagation();
    if (!this.auth.user()) { this.router.navigate(['/login']); return; }
    const request = this.isFavorite(item)
      ? this.favoriteApi.remove(item.productId)
      : this.favoriteApi.add(item.productId);
    request.subscribe({
      next: () => this.loadFavorites(),
      error: () => this.errorMessage.set('Não foi possível atualizar seus favoritos. Tente novamente.')
    });
  }

  removeFavorite(productId: number) {
    this.favoriteApi.remove(productId).subscribe({
      next: () => this.loadFavorites(),
      error: () => this.errorMessage.set('Não foi possível remover o favorito. Tente novamente.')
    });
  }

  toggleAuthMode() {
    this.authMode.update(mode => mode === 'login' ? 'register' : 'login');
    this.authError.set('');
  }

  submitAuth() {
    this.authError.set(''); this.authBusy.set(true);
    const request = this.authMode() === 'login'
      ? this.auth.login(this.email, this.password)
      : this.auth.register(this.name, this.email, this.password);
    request.subscribe({
      next: () => {
        this.authBusy.set(false); this.password = '';
        this.router.navigate(['/favoritos']);
      },
      error: (error: HttpErrorResponse) => {
        this.authBusy.set(false);
        this.authError.set(this.describeAuthError(error));
      }
    });
  }

  // Traduz a resposta de erro da API em uma mensagem que diga a causa real.
  private describeAuthError(error: HttpErrorResponse): string {
    const body = error.error;
    if (body && typeof body === 'object') {
      if (body.error) return body.error;                       // validação: e-mail, senha, nome
      if (error.status === 409) return 'Este e-mail já está cadastrado. Use "Já tenho conta" para entrar.';
      if (error.status === 503) return 'A API está no ar, mas não conseguiu acessar o banco de dados. Confira se o MySQL está ligado e a senha na conexão do backend.';
      if (body.title) return body.title;
    }
    if (error.status === 0 || error.status === 502 || error.status === 504 || (error.status === 500 && !body))
      return 'A API não respondeu. Confira se o backend (dotnet run) está rodando e mostra "Now listening on: http://localhost:5000".';
    return `Não foi possível concluir (erro ${error.status}). Veja a mensagem no terminal do backend.`;
  }

  private loadFavorites() {
    this.favoriteApi.list().subscribe({
      next: items => this.favorites.set(items),
      error: () => this.errorMessage.set('Não foi possível carregar seus favoritos.')
    });
  }

  private loadComparison() {
    this.products.list().subscribe({
      next: items => this.allOffers.set(items),
      error: () => this.failLoad('Não foi possível carregar as ofertas para comparação.', false)
    });
  }

  private loadDetail() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.products.getById(id).subscribe({
      next: item => this.detailOffer.set(item),
      error: () => { this.detailOffer.set(null); this.errorMessage.set('Oferta não encontrada ou indisponível.'); }
    });
  }

  private failLoad(text: string, clearResults: boolean) {
    this.loading.set(false); this.message.set('');
    if (clearResults) this.results.set([]);
    this.errorMessage.set(text);
  }
}
