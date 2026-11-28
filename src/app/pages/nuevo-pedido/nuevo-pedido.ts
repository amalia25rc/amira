import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Carrito } from '../../services/carrito';
import { Tienda } from '../../services/tienda';
import { Pedido } from '../../models/modelos';

@Component({
  selector: 'app-nuevo-pedido',
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  templateUrl: './nuevo-pedido.html',
  styleUrl: './nuevo-pedido.css'
})
export class NuevoPedido {
  private fb = inject(NonNullableFormBuilder);
  private tienda = inject(Tienda);
  private router = inject(Router);
  carrito = inject(Carrito);

  intentado = signal(false);
  guardando = signal(false);
  error = signal('');

  formulario = this.fb.group({
    cliente: ['', [Validators.required, Validators.minLength(3)]],
    telefono: ['', [Validators.required, Validators.pattern(/^[67]\d{7}$/)]]
  });

  invalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && (control.touched || this.intentado());
  }

  async guardar() {
    this.intentado.set(true);
    this.error.set('');

    if (this.carrito.items().length === 0) {
      this.error.set('Tu pedido está vacío. Agrega prendas desde el catálogo.');
      return;
    }
    if (this.formulario.invalid) return;

    const valores = this.formulario.getRawValue();
    const pedido: Pedido = {
      fecha: new Date().toISOString(),
      cliente: valores.cliente.trim(),
      telefono: valores.telefono,
      items: [...this.carrito.items()],
      total: this.carrito.total(),
      estado: 'pendiente'
    };

    this.guardando.set(true);
    try {
      const id = await this.tienda.registrarPedido(pedido);
      this.carrito.vaciar();
      this.router.navigateByUrl(`/pedidos/${id}`);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'No se pudo guardar el pedido.');
    } finally {
      this.guardando.set(false);
    }
  }
}