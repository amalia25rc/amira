import { computed, Injectable, signal } from '@angular/core';
import { ItemPedido, Prenda } from '../models/modelos';

@Injectable({ providedIn: 'root' })
export class Carrito {
  items = signal<ItemPedido[]>([]);

  total = computed(() =>
    this.items().reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  );

  totalUnidades = computed(() =>
    this.items().reduce((suma, item) => suma + item.cantidad, 0)
  );

  // Cuántas unidades de una prenda ya están en el pedido (de todas las tallas)
  unidadesDe(prendaId: number): number {
    return this.items()
      .filter(item => item.prendaId === prendaId)
      .reduce((suma, item) => suma + item.cantidad, 0);
  }

  // Devuelve un mensaje de error si no se puede agregar, o null si todo salió bien
  agregar(prenda: Prenda, talla: string, cantidad: number): string | null {
    const yaEnPedido = this.unidadesDe(prenda.id);

    if (yaEnPedido + cantidad > prenda.stock) {
      const extra = yaEnPedido > 0 ? ` (ya tienes ${yaEnPedido} en tu pedido)` : '';
      return `Solo quedan ${prenda.stock} unidades de ${prenda.nombre}${extra}.`;
    }

    const existente = this.items().find(
      item => item.prendaId === prenda.id && item.talla === talla
    );

    if (existente) {
      this.items.update(lista =>
        lista.map(item =>
          item === existente ? { ...item, cantidad: item.cantidad + cantidad } : item
        )
      );
    } else {
      this.items.update(lista => [
        ...lista,
        { prendaId: prenda.id, nombre: prenda.nombre, talla, cantidad, precio: prenda.precio }
      ]);
    }
    return null;
  }
    quitar(prendaId: number, talla: string) {
    this.items.update(lista =>
      lista.filter(item => !(item.prendaId === prendaId && item.talla === talla))
    );
  }

  vaciar() {
    this.items.set([]);
  }
}