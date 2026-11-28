import { Component, input, output, signal } from '@angular/core';
import { CurrencyPipe, NgClass, TitleCasePipe } from '@angular/common';
import { Prenda } from '../../models/modelos';

@Component({
  selector: 'app-tarjeta-prenda',
  imports: [CurrencyPipe, NgClass, TitleCasePipe],
  templateUrl: './tarjeta-prenda.html',
  styleUrl: './tarjeta-prenda.css'
})
export class TarjetaPrenda {
  // Dato que llega desde el padre
  prenda = input.required<Prenda>();

  // Avisos que la tarjeta envía al padre
  agregar = output<{ prenda: Prenda; talla: string; cantidad: number }>();
  alternarFavorito = output<Prenda>();

  imagenFallida = signal(false);

  pedir(talla: string, cantidad: number) {
    const unidades = Math.max(1, Math.floor(cantidad || 1));
    this.agregar.emit({ prenda: this.prenda(), talla, cantidad: unidades });
  }
}