import { Component, Input, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Libro } from '../../models/libro.model';

@Component({
  selector: 'app-formulario-libro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './formulario-libro.html',
  styleUrl: './formulario-libro.css'
})
export class FormularioLibroComponent implements OnInit {
  @Input() libro: Libro | null = null;
  @Output() libroGuardado = new EventEmitter<Libro>();
  @Output() cerrar = new EventEmitter<void>();

  formulario = signal({
    titulo: '',
    autor: '',
    genero: '',
    fechaPublicacion: new Date().getFullYear().toString(),
    precio: 0
  });

  guardando = signal(false);
  error = signal<string | null>(null);

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    if (this.libro) {
      this.formulario.set({
        titulo: this.libro.titulo,
        autor: this.libro.autor,
        genero: this.libro.genero,
        fechaPublicacion: this.libro.fechaPublicacion,
        precio: this.libro.precio
      });
    }
  }

  guardar() {
    const form = this.formulario();
    
    if (!this.validar()) return;

    this.guardando.set(true);
    this.error.set(null);

    const request = this.libro
      ? this.apiService.actualizarLibro(this.libro.libroID, form)
      : this.apiService.crearLibro(form);

    request.subscribe({
      next: (libroGuardado) => {
        this.guardando.set(false);
        this.libroGuardado.emit(libroGuardado);
      },
      error: (err) => {
        this.error.set('Error al guardar: ' + err.message);
        this.guardando.set(false);
      }
    });
  }

  validar(): boolean {
    const form = this.formulario();
    if (!form.titulo.trim()) {
      this.error.set('El título es requerido');
      return false;
    }
    if (!form.autor.trim()) {
      this.error.set('El autor es requerido');
      return false;
    }
    if (!form.genero.trim()) {
      this.error.set('El género es requerido');
      return false;
    }
    if (!form.fechaPublicacion.trim()) {
      this.error.set('La fecha de publicación es requerida');
      return false;
    }
    if (form.precio <= 0) {
      this.error.set('El precio debe ser mayor a 0');
      return false;
    }
    return true;
  }

  cerrarFormulario() {
    this.cerrar.emit();
  }

  updateFormulario(field: string, event: any) {
    let value = event?.target?.value;
    
    if (field === 'precio') {
      value = parseFloat(value) || 0;
    }
    
    const form = this.formulario();
    this.formulario.set({ ...form, [field]: value });
  }
}
