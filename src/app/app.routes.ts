import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () => import('./presentation/views/dashboard/dashboard.component').then(c => c.DashboardComponent),
    canActivate: []
  }

];
