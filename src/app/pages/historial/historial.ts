import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Tienda } from '../../services/tienda';
import { EstadoPedido, Pedido } from '../../models/modelos';
import { EtiquetaEstado } from '../../components/etiqueta-estado/etiqueta-estado';

@Component({
  selector: 'app-historial',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe, RouterLink, EtiquetaEstado],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class Historial implements OnInit {
  private tienda = inject(Tienda);

  pedidos = signal<Pedido[]>([]);
  filtro = signal('todos');
  estados = ['todos', 'pendiente', 'entregado', 'cancelado'];

  pendientes = computed(() => this.contar('pendiente'));
  entregados = computed(() => this.contar('entregado'));
  cancelados = computed(() => this.contar('cancelado'));

  // Suma de los pedidos que no fueron cancelados
  ventas = computed(() =>
    this.pedidos()
      .filter(p => p.estado !== 'cancelado')
      .reduce((suma, p) => suma + p.total, 0)
  );

  // Pedidos según el filtro elegido, los más nuevos primero
  pedidosVisibles = computed(() =>
    this.pedidos()
      .filter(p => this.filtro() === 'todos' || p.estado === this.filtro())
      .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
  );

  async ngOnInit() {
    this.pedidos.set(await this.tienda.listarPedidos());
  }

  private contar(estado: EstadoPedido): number {
    return this.pedidos().filter(p => p.estado === estado).length;
  }
}