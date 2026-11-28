import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Tienda } from '../../services/tienda';
import { Carrito } from '../../services/carrito';
import { Prenda } from '../../models/modelos';
import { TarjetaPrenda } from '../../components/tarjeta-prenda/tarjeta-prenda';

@Component({
  selector: 'app-catalogo',
  imports: [RouterLink, TarjetaPrenda],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private tienda = inject(Tienda);
  carrito = inject(Carrito);

  prendas = signal<Prenda[]>([]);
  busqueda = signal('');
  categoria = signal('Todas');
  orden = signal('nombre');
  soloFavoritos = signal(false);
  aviso = signal<{ tipo: string; texto: string } | null>(null);

  categorias = computed(() => [
    'Todas',
    ...new Set(this.prendas().map(p => p.categoria))
  ]);

  // La búsqueda y los filtros trabajan juntos aquí
  prendasVisibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();

    const lista = this.prendas().filter(p =>
      (p.nombre.toLowerCase().includes(texto) || p.descripcion.toLowerCase().includes(texto)) &&
      (this.categoria() === 'Todas' || p.categoria === this.categoria()) &&
      (!this.soloFavoritos() || p.favorito)
    );

    switch (this.orden()) {
      case 'precio-menor':
        return lista.sort((a, b) => a.precio - b.precio);
      case 'precio-mayor':
        return lista.sort((a, b) => b.precio - a.precio);
      default:
        return lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
    }
  });

  async ngOnInit() {
    this.prendas.set(await this.tienda.listarPrendas());
  }

  async alternarFavorito(prenda: Prenda) {
    const actualizada = { ...prenda, favorito: !prenda.favorito };
    await this.tienda.guardarPrenda(actualizada);
    this.prendas.update(lista => lista.map(p => (p.id === prenda.id ? actualizada : p)));
  }

  agregarAlPedido(datos: { prenda: Prenda; talla: string; cantidad: number }) {
    const error = this.carrito.agregar(datos.prenda, datos.talla, datos.cantidad);

    if (error) {
      this.aviso.set({ tipo: 'warning', texto: error });
    } else {
      this.aviso.set({
        tipo: 'success',
        texto: `Agregaste ${datos.cantidad} × ${datos.prenda.nombre} (talla ${datos.talla}) a tu pedido.`
      });
    }
  }

  cerrarAviso() {
    this.aviso.set(null);
  }
}