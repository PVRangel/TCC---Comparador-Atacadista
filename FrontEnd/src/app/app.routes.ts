import { Routes } from '@angular/router';
import { Intro } from './pages/intro/intro';
import { StorePage } from './pages/store-page/store-page';
import { About } from './pages/about/about';

export const routes: Routes = [
  { path: '', component: Intro },
  { path: 'pesquisa', component: StorePage, data: { page: 'search' } },
  { path: 'comparacao', component: StorePage, data: { page: 'comparison' } },
  { path: 'categorias', component: StorePage, data: { page: 'categories' } },
  { path: 'produto/:id', component: StorePage, data: { page: 'details' } },
  { path: 'login', component: StorePage, data: { page: 'login' } },
  { path: 'favoritos', component: StorePage, data: { page: 'favorites' } },
  { path: 'sobre', component: About },
  { path: '**', redirectTo: '' }
];
