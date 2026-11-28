import { Injectable } from '@angular/core';
import { Pedido, Prenda } from '../models/modelos';
import { PRENDAS_INICIALES } from '../models/prendas-iniciales';

@Injectable({ providedIn: 'root' })
export class Tienda {
  private readonly nombreBD = 'amira-db';
  private bd: Promise<IDBDatabase> | null = null;
  private inicio: Promise<void> | null = null;

  // Abre la base de datos (la crea la primera vez)
  private abrir(): Promise<IDBDatabase> {
    if (!this.bd) {
      this.bd = new Promise((resolver, rechazar) => {
        const peticion = indexedDB.open(this.nombreBD, 1);

        peticion.onupgradeneeded = () => {
          const db = peticion.result;
          db.createObjectStore('prendas', { keyPath: 'id' });
          db.createObjectStore('pedidos', { keyPath: 'id', autoIncrement: true });
        };
        peticion.onsuccess = () => resolver(peticion.result);
        peticion.onerror = () => rechazar(peticion.error);
      });
    }
    return this.bd;
  }

  // Hace una operación sobre un almacén ("prendas" o "pedidos")
  private async pedir<T = unknown>(
    almacen: string,
    modo: IDBTransactionMode,
    accion: (a: IDBObjectStore) => IDBRequest
  ): Promise<T> {
    const db = await this.abrir();
    return new Promise<T>((resolver, rechazar) => {
      const peticion = accion(db.transaction(almacen, modo).objectStore(almacen));
      peticion.onsuccess = () => resolver(peticion.result as T);
      peticion.onerror = () => rechazar(peticion.error);
    });
  }

  // Carga las prendas iniciales una sola vez
  private iniciar(): Promise<void> {
    if (!this.inicio) {
      this.inicio = this.cargarDatosIniciales();
    }
    return this.inicio;
  }

  private async cargarDatosIniciales(): Promise<void> {
    const cantidad = await this.pedir<number>('prendas', 'readonly', a => a.count());
    if (cantidad > 0) return;

    for (const prenda of PRENDAS_INICIALES) {
      await this.pedir('prendas', 'readwrite', a => a.add(prenda));
    }
  }

  // ---------- Prendas ----------
  async listarPrendas(): Promise<Prenda[]> {
    await this.iniciar();
    return this.pedir<Prenda[]>('prendas', 'readonly', a => a.getAll());
  }

  async obtenerPrenda(id: number): Promise<Prenda | undefined> {
    await this.iniciar();
    return this.pedir<Prenda | undefined>('prendas', 'readonly', a => a.get(id));
  }

  async guardarPrenda(prenda: Prenda): Promise<void> {
    await this.iniciar();
    await this.pedir('prendas', 'readwrite', a => a.put(prenda));
  }

  async crearPrenda(datos: Omit<Prenda, 'id'>): Promise<void> {
    await this.iniciar();
    const prendas = await this.pedir<Prenda[]>('prendas', 'readonly', a => a.getAll());
    const nuevoId = prendas.length > 0 ? Math.max(...prendas.map(p => p.id)) + 1 : 1;
    await this.pedir('prendas', 'readwrite', a => a.add({ ...datos, id: nuevoId }));
  }

  // ---------- Pedidos ----------
  async listarPedidos(): Promise<Pedido[]> {
    await this.iniciar();
    return this.pedir<Pedido[]>('pedidos', 'readonly', a => a.getAll());
  }

  async obtenerPedido(id: number): Promise<Pedido | undefined> {
    await this.iniciar();
    return this.pedir<Pedido | undefined>('pedidos', 'readonly', a => a.get(id));
  }

  async crearPedido(pedido: Pedido): Promise<number> {
    await this.iniciar();
    return this.pedir<number>('pedidos', 'readwrite', a => a.add(pedido));
  }

  async actualizarPedido(pedido: Pedido): Promise<void> {
    await this.iniciar();
    await this.pedir('pedidos', 'readwrite', a => a.put(pedido));
  }
    // Guarda el pedido y descuenta el stock. Si no alcanza el stock, lanza un error.
  async registrarPedido(pedido: Pedido): Promise<number> {
    await this.iniciar();

    // 1. Revisar que haya stock suficiente para cada prenda
    for (const item of pedido.items) {
      const prenda = await this.obtenerPrenda(item.prendaId);
      const pedidas = pedido.items
        .filter(i => i.prendaId === item.prendaId)
        .reduce((suma, i) => suma + i.cantidad, 0);

      if (!prenda || prenda.stock < pedidas) {
        throw new Error(`No hay stock suficiente de ${item.nombre}. Ajusta tu pedido.`);
      }
    }

    // 2. Descontar las unidades del stock
    for (const item of pedido.items) {
      const prenda = (await this.obtenerPrenda(item.prendaId))!;
      await this.guardarPrenda({ ...prenda, stock: prenda.stock - item.cantidad });
    }

    // 3. Guardar el pedido
    return this.crearPedido(pedido);
  }

    // Devuelve el pedido solo si sigue pendiente (así no se puede repetir la acción)
  private async pedidoPendiente(id: number): Promise<Pedido> {
    const pedido = await this.obtenerPedido(id);
    if (!pedido) throw new Error('El pedido no existe.');
    if (pedido.estado !== 'pendiente') {
      throw new Error(`Este pedido ya está ${pedido.estado} y no se puede cambiar.`);
    }
    return pedido;
  }

  // Cancela el pedido y devuelve las unidades al stock
  async cancelarPedido(id: number): Promise<Pedido> {
    const pedido = await this.pedidoPendiente(id);

    for (const item of pedido.items) {
      const prenda = await this.obtenerPrenda(item.prendaId);
      if (prenda) {
        await this.guardarPrenda({ ...prenda, stock: prenda.stock + item.cantidad });
      }
    }

    const actualizado: Pedido = { ...pedido, estado: 'cancelado' };
    await this.actualizarPedido(actualizado);
    return actualizado;
  }

  async entregarPedido(id: number): Promise<Pedido> {
    const pedido = await this.pedidoPendiente(id);
    const actualizado: Pedido = { ...pedido, estado: 'entregado' };
    await this.actualizarPedido(actualizado);
    return actualizado;
  }
}