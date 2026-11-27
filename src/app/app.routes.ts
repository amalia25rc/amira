import { Routes } from '@angular/router';
import { Catalogo } from './pages/catalogo/catalogo';
import { NuevoPedido } from './pages/nuevo-pedido/nuevo-pedido';
import { Historial } from './pages/historial/historial';
import { DetallePedido } from './pages/detalle-pedido/detalle-pedido';
import { NoEncontrado } from './pages/no-encontrado/no-encontrado';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo', component: Catalogo },
  { path: 'nuevo-pedido', component: NuevoPedido },
  { path: 'pedidos', component: Historial },
  { path: 'pedidos/:id', component: DetallePedido },
  { path: '**', component: NoEncontrado }
];