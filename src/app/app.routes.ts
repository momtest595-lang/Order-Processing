import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/orders',
    pathMatch: 'full'
  },
  {
    path: 'orders',
    loadComponent: () => import('./core/features/order-list/order-list.component')
      .then(m => m.OrderListComponent)
  },
  {
    path: 'orders/:id',
    loadComponent: () => import('./core/features/order-detail/order-detail.component')
      .then(m => m.OrderDetailComponent)
  },
  {
    path: 'create-order',
    loadComponent: () => import('./core/features/create-order/create-order.component')
      .then(m => m.CreateOrderComponent)
  },
  {
    path: '**',
    redirectTo: '/orders'
  }
];