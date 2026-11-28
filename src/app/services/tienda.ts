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
}