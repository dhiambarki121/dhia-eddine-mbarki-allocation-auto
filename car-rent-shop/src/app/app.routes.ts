import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { CatalogueComponent } from './catalogue/catalogue.component';
import { CarDetailComponent } from './features/car-detail/car-detail.component';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { UserSpaceComponent } from './features/user-space/user-space.component';
import { AdminSpaceComponent } from './features/admin-space/admin-space.component';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'catalogue', component: CatalogueComponent },
  { path: 'cars/:id', component: CarDetailComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: 'my-space',
    component: UserSpaceComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    component: AdminSpaceComponent,
    canActivate: [adminGuard]
  },
  { path: '**', redirectTo: '' }
];