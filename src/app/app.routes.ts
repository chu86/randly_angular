import { Routes } from '@angular/router';
import { authenticationGuard } from './auth/services/auth-guard.service';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./start/components/start/start.component').then(m => m.StartComponent),
  },
  {
    path: 'list',
    canActivate: [authenticationGuard()],
    children: [
      {
        path: '',
        loadComponent: () => import('./list/components/collections-layout/collections-layout.component').then(m => m.CollectionsLayoutComponent),
      },
      {
        path: ':id',
        loadComponent: () => import('./list/components/list-layout/list-layout.component').then(m => m.ListLayoutComponent),
      },
    ]
  },
  {
    path: 'item/:listId/:docId',
    loadComponent: () => import('./item/components/item-layout/item-layout.component').then(m => m.ItemLayoutComponent),
  },
  {
    path: 'invite/:id',
    loadComponent: () => import('./invite/components/invite-layout/invite-layout.component').then(m => m.InviteLayoutComponent),
    canActivate: [authenticationGuard()]
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent),
    canActivate: [authenticationGuard()]
  },
];
