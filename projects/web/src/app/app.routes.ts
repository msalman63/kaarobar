import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { AppShellComponent } from './pages/app/app-shell.component';
import { ComingSoonComponent } from './pages/app/coming-soon.component';
import { DashboardComponent } from './pages/app/dashboard/dashboard.component';
import { AuthComponent } from './pages/auth/auth.component';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'auth', component: AuthComponent },
  {
    path: 'app',
    component: AppShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'pos', component: ComingSoonComponent, data: { title: 'POS & Saved Slips' } },
      { path: 'inventory', component: ComingSoonComponent, data: { title: 'Inventory & Daily Prices' } },
      { path: 'udhaar', component: ComingSoonComponent, data: { title: 'Customer & Supplier Udhaar' } },
      { path: 'reports', component: ComingSoonComponent, data: { title: 'Sales & Profit Reports' } },
    ],
  },
  { path: '**', redirectTo: '' },
];
