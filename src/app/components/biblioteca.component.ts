import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LibroService } from '../services/libro.service';
import { Libro } from '../models/libro';

@Component({
  selector: 'app-biblioteca',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './biblioteca.component.html',
  styleUrl: './biblioteca.component.css'
})
export class BibliotecaComponent implements OnInit {
  libros = signal<Libro[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarForm = signal(false);
  editando = signal<Libro | null>(null);

  // Formulario
  formData = signal({
    titulo: '',
    autor: '',
    genero: '',
    fechaPublicacion: '',
    precio: 0
  });

  constructor(private service: LibroService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.service.obtener().subscribe({
      next: (data) => {
        this.libros.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Error al cargar libros');
        this.cargando.set(false);
      }
    });
  }

  nuevoLibro() {
    this.editando.set(null);
    this.formData.set({
      titulo: '',
      autor: '',
      genero: '',
      fechaPublicacion: '',
      precio: 0
    });
    this.mostrarForm.set(true);
  }

  editar(libro: Libro) {
    this.editando.set(libro);
    this.formData.set({
      titulo: libro.titulo,
      autor: libro.autor,
      genero: libro.genero,
      fechaPublicacion: libro.fechaPublicacion,
      precio: libro.precio
    });
    this.mostrarForm.set(true);
  }

  guardar() {
    const form = this.formData();
    if (!form.titulo.trim() || !form.autor.trim()) {
      this.error.set('Completa: Título y Autor');
      return;
    }

    const libro = { ...form, precio: parseFloat(String(form.precio)) };
    const sub = this.editando()
      ? this.service.actualizar(this.editando()!.libroID, libro as any)
      : this.service.crear(libro as any);

    sub.subscribe({
      next: () => {
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (err) => {
        this.error.set('Error al guardar: ' + err.error?.message || err.message);
      }
    });
  }

  eliminar(id: number) {
    if (confirm('¿Seguro?')) {
      this.service.eliminar(id).subscribe({
        next: () => this.cargar(),
        error: () => this.error.set('Error al eliminar')
      });
    }
  }

  cancelar() {
    this.mostrarForm.set(false);
  }

  updateField(field: string, event: Event) {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    let value: any = target.value;
    
    if (field === 'precio') {
      value = parseFloat(value) || 0;
    }
    
    const form = this.formData();
    this.formData.set({ ...form, [field]: value });
  }
}
