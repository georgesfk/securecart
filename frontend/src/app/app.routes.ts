import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./components/login').then(m => m.LoginComponent) },
  { path: 'products', loadComponent: () => import('./components/product-list').then(m => m.ProductListComponent) },
  { path: '', redirectTo: '/products', pathMatch: 'full' },
  { path: '**', redirectTo: '/products' }
];
