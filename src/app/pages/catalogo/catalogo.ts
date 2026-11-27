import { Component, inject, OnInit, signal } from '@angular/core';
import { Tienda } from '../../services/tienda';
import { Prenda } from '../../models/modelos';

@Component({
  selector: 'app-catalogo',
  imports: [],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private tienda = inject(Tienda);
  prendas = signal<Prenda[]>([]);

  async ngOnInit() {
    this.prendas.set(await this.tienda.listarPrendas());
  }
}