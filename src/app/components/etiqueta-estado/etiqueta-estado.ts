import { Component, input } from '@angular/core';
import { NgClass, TitleCasePipe } from '@angular/common';
import { EstadoPedido } from '../../models/modelos';

@Component({
  selector: 'app-etiqueta-estado',
  imports: [NgClass, TitleCasePipe],
  templateUrl: './etiqueta-estado.html',
  styleUrl: './etiqueta-estado.css'
})
export class EtiquetaEstado {
  estado = input.required<EstadoPedido>();
}