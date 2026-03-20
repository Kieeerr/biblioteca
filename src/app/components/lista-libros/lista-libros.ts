import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Libro } from '../../models/libro.model';
import { FormularioLibroComponent } from '../formulario-libro/formulario-libro.component';

@Component({
  selector: 'app-lista-libros',
  standalone: true,
  imports: [CommonModule, FormularioLibroComponent],
  templateUrl: './lista-libros.html',
  styleUrl: './lista-libros.css'
})
export class ListaLibrosComponent implements OnInit {
  libros = signal<Libro[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarFormulario = signal(false);
  libroSeleccionado = signal<Libro | null>(null);

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.cargarLibros();
  }

  cargarLibros() {
    this.cargando.set(true);
    this.error.set(null);
    this.apiService.getLibros().subscribe({
      next: (libros) => {
        this.libros.set(libros);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar los libros: ' + err.message);
        this.cargando.set(false);
      }
    });
  }

  abrirFormulario() {
    this.libroSeleccionado.set(null);
    this.mostrarFormulario.set(true);
  }

  editarLibro(libro: Libro) {
    this.libroSeleccionado.set(libro);
    this.mostrarFormulario.set(true);
  }

  eliminarLibro(id: number) {
    if (confirm('¿Estás seguro de que deseas eliminar este libro?')) {
      this.apiService.eliminarLibro(id).subscribe({
        next: () => {
          this.cargarLibros();
        },
        error: (err) => {
          this.error.set('Error al eliminar el libro: ' + err.message);
        }
      });
    }
  }

  onLibroGuardado(libro: Libro) {
    this.mostrarFormulario.set(false);
    this.cargarLibros();
  }

  cerrarFormulario() {
    this.mostrarFormulario.set(false);
  }
}
