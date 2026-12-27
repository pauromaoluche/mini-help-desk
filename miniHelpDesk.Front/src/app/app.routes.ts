import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { authGuard } from './guards/auth-guard';
import { TicketEdit } from './pages/tickets/ticket-edit/ticket-edit';
import { DefaultLayout } from './layouts/default-layout/default-layout';
import { TicketCreate } from './pages/tickets/ticket-create/ticket-create';
import { Dashboard } from './pages/dashboard/dashboard';
import { Tickets } from './pages/tickets/tickets';
import { Profile } from './pages/profile/profile';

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
        path: 'tickets',
        component: Tickets,
        pathMatch: 'full',
      },
      {
        path: 'ticket/create',
        component: TicketCreate,
      },
      {
        path: 'ticket/:id',
        component: TicketEdit,
      },
      {
        path: 'perfil',
        component: Profile,
      },
      {
        path: 'profile',
        redirectTo: 'perfil',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: 'login',
    component: Login,
  },
];
