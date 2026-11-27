export interface Prenda {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  tallas: string[];
  imagen: string;
  descripcion: string;
  favorito: boolean;
}

export type EstadoPedido = 'pendiente' | 'entregado' | 'cancelado';

export interface ItemPedido {
  prendaId: number;
  nombre: string;
  talla: string;
  cantidad: number;
  precio: number;
}

export interface Pedido {
  id?: number;
  fecha: string;
  cliente: string;
  telefono: string;
  items: ItemPedido[];
  total: number;
  estado: EstadoPedido;
}