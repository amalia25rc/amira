import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Tienda } from '../../services/tienda';

@Component({
  selector: 'app-agregar-prenda',
  imports: [ReactiveFormsModule],
  templateUrl: './agregar-prenda.html',
  styleUrl: './agregar-prenda.css'
})
export class AgregarPrenda {
  private fb = inject(NonNullableFormBuilder);
  private tienda = inject(Tienda);
  private router = inject(Router);

  categorias = ['Blusas', 'Pantalones', 'Vestidos', 'Chaquetas', 'Accesorios'];
  imagen = signal('');
  intentado = signal(false);

  formulario = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria: ['Blusas', Validators.required],
    precio: [0, [Validators.required, Validators.min(1)]],
    stock: [1, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    tallas: ['S, M, L', [Validators.required, Validators.pattern(/^\s*\w+(\s*,\s*\w+)*\s*$/)]],
    descripcion: ['', [Validators.required, Validators.minLength(10)]]
  });

  // Indica si hay que mostrar el error de un campo
  invalido(campo: string): boolean {
    const control = this.formulario.get(campo);
    return !!control && control.invalid && (control.touched || this.intentado());
  }

  async elegirImagen(entrada: HTMLInputElement) {
    const archivo = entrada.files?.[0];
    if (archivo) {
      this.imagen.set(await this.reducirImagen(archivo));
    }
  }

  async guardar() {
    this.intentado.set(true);
    if (this.formulario.invalid) return;

    const valores = this.formulario.getRawValue();
    await this.tienda.crearPrenda({
      nombre: valores.nombre.trim(),
      categoria: valores.categoria,
      precio: valores.precio,
      stock: valores.stock,
      tallas: valores.tallas.split(',').map(t => t.trim().toUpperCase()).filter(t => t),
      imagen: this.imagen(),
      descripcion: valores.descripcion.trim(),
      favorito: false
    });

    this.router.navigateByUrl('/catalogo');
  }

  // Reduce la foto a un máximo de 600 px de ancho para que no pese
  private reducirImagen(archivo: File): Promise<string> {
    return new Promise(resolver => {
      const lector = new FileReader();
      lector.onload = () => {
        const foto = new Image();
        foto.onload = () => {
          const ancho = Math.min(600, foto.width);
          const alto = foto.height * (ancho / foto.width);
          const lienzo = document.createElement('canvas');
          lienzo.width = ancho;
          lienzo.height = alto;
          lienzo.getContext('2d')!.drawImage(foto, 0, 0, ancho, alto);
          resolver(lienzo.toDataURL('image/jpeg', 0.8));
        };
        foto.src = lector.result as string;
      };
      lector.readAsDataURL(archivo);
    });
  }
}