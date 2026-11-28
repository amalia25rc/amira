import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, TitleCasePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Tienda } from '../../services/tienda';
import { Pedido } from '../../models/modelos';
import { EtiquetaEstado } from '../../components/etiqueta-estado/etiqueta-estado';

@Component({
  selector: 'app-detalle-pedido',
  imports: [CurrencyPipe, DatePipe, TitleCasePipe, RouterLink, EtiquetaEstado],
  templateUrl: './detalle-pedido.html',
  styleUrl: './detalle-pedido.css'
})
export class DetallePedido implements OnInit {
  private route = inject(ActivatedRoute);
  private tienda = inject(Tienda);

  cargando = signal(true);
  pedido = signal<Pedido | null>(null);
  confirmando = signal(false);
  procesando = signal(false);
  aviso = signal<{ tipo: string; texto: string } | null>(null);

  ngOnInit() {
    // Lee el :id de la dirección (por ejemplo /pedidos/5)
    this.route.paramMap.subscribe(params => this.cargar(Number(params.get('id'))));
  }

  private async cargar(id: number) {
    this.cargando.set(true);
    this.pedido.set(null);
    this.aviso.set(null);
    this.confirmando.set(false);

    if (Number.isInteger(id) && id > 0) {
      try {
        this.pedido.set((await this.tienda.obtenerPedido(id)) ?? null);
      } catch {
        this.pedido.set(null);
      }
    }
    this.cargando.set(false);
  }

  cancelar() {
    return this.cambiar('cancelar');
  }

  entregar() {
    return this.cambiar('entregar');
  }

  private async cambiar(accion: 'cancelar' | 'entregar') {
    const actual = this.pedido();
    if (!actual?.id || this.procesando()) return;

    this.procesando.set(true);
    this.confirmando.set(false);

    try {
      if (accion === 'cancelar') {
        this.pedido.set(await this.tienda.cancelarPedido(actual.id));
        const unidades = actual.items.reduce((suma, i) => suma + i.cantidad, 0);
        this.aviso.set({ tipo: 'success', texto: `Pedido cancelado. Se devolvieron ${unidades} unidades al stock.` });
      } else {
        this.pedido.set(await this.tienda.entregarPedido(actual.id));
        this.aviso.set({ tipo: 'success', texto: 'Pedido marcado como entregado.' });
      }
    } catch (e) {
      this.aviso.set({ tipo: 'danger', texto: e instanceof Error ? e.message : 'No se pudo actualizar el pedido.' });
    } finally {
      this.procesando.set(false);
    }
  }

}