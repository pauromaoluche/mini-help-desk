import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { authGuard } from './guards/auth-guard';
import { TicketEdit } from './pages/ticket/ticket-edit/ticket-edit';
import { DefaultLayout } from './layouts/default-layout/default-layout';

export const routes: Routes = [
  {
    path: '',
    component: DefaultLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: Dashboard,
        pathMatch: 'full',
      },
      {
        path: 'ticket/:id',
        component: TicketEdit,
      },
    ],
  },
  {
    path: 'login',
    component: Login,
  },
];
