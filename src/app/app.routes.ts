import { Routes } from '@angular/router';
import { BibliotecaComponent } from './components/biblioteca.component';
import { ClientesComponent } from './components/clientes.component';
import { VentasComponent } from './components/ventas.component';
import { DetalleVentaComponent } from './components/detalleventa.component';

export const routes: Routes = [
  { path: 'libros', component: BibliotecaComponent },
  { path: 'clientes', component: ClientesComponent },
  { path: 'ventas', component: VentasComponent },
  { path: 'detalleventas', component: DetalleVentaComponent },
  { path: '', redirectTo: 'libros', pathMatch: 'full' }
];
