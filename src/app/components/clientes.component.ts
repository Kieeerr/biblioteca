import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClienteService } from '../services/cliente.service';
import { Cliente } from '../models/cliente';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tabla-container">
      <div class="header">
        <h2>Gestión de Clientes</h2>
        <button class="btn btn-primary" (click)="nuevoCliente()">+ Nuevo Cliente</button>
      </div>

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      @if (cargando()) {
        <div class="loading">Cargando...</div>
      } @else if (clientes().length === 0) {
        <div class="empty">Sin clientes</div>
      } @else {
        <table class="tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>Correo</th>
              <th>Teléfono</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (cliente of clientes(); track cliente.clienteID) {
              <tr>
                <td>{{ cliente.clienteID }}</td>
                <td>{{ cliente.nombre }}</td>
                <td>{{ cliente.apellido }}</td>
                <td>{{ cliente.correo }}</td>
                <td>{{ cliente.telefono }}</td>
                <td>
                  <button class="btn btn-sm" (click)="editar(cliente)">Editar</button>
                  <button class="btn btn-sm btn-danger" (click)="eliminar(cliente.clienteID)">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (mostrarForm()) {
        <div class="modal">
          <div class="modal-content">
            <h2>{{ editando() ? 'Editar' : 'Nuevo' }} Cliente</h2>
            <form (ngSubmit)="guardar()">
              <div class="form-group">
                <label>Nombre *</label>
                <input
                  type="text"
                  [value]="formulario().nombre"
                  (input)="updateField('nombre', $event)"
                  required
                />
              </div>
              <div class="form-group">
                <label>Apellido *</label>
                <input
                  type="text"
                  [value]="formulario().apellido"
                  (input)="updateField('apellido', $event)"
                  required
                />
              </div>
              <div class="form-group">
                <label>Correo *</label>
                <input
                  type="email"
                  [value]="formulario().correo"
                  (input)="updateField('correo', $event)"
                  required
                />
              </div>
              <div class="form-group">
                <label>Teléfono *</label>
                <input
                  type="text"
                  [value]="formulario().telefono"
                  (input)="updateField('telefono', $event)"
                  required
                />
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">Guardar</button>
                <button type="button" (click)="cancelar()" class="btn btn-secondary">Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tabla-container { padding: 2rem; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .error { background: #fee; color: #c33; padding: 1rem; border-radius: 4px; margin-bottom: 1rem; }
    .loading { text-align: center; padding: 2rem; color: #666; }
    .empty { text-align: center; padding: 2rem; color: #999; }
    .tabla { width: 100%; border-collapse: collapse; background: white; }
    .tabla thead { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; }
    .tabla th { padding: 1rem; text-align: left; font-weight: 600; }
    .tabla td { padding: 1rem; border-bottom: 1px solid #eee; }
    .tabla tbody tr:hover { background: #f9f9f9; }
    .btn { padding: 0.5rem 1rem; border: none; border-radius: 4px; cursor: pointer; font-size: 0.9rem; }
    .btn-primary { background: #667eea; color: white; }
    .btn-secondary { background: #f0f0f0; color: #333; }
    .btn-sm { padding: 0.25rem 0.75rem; }
    .btn-danger { background: #ff6b6b; color: white; }
    .modal { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal-content { background: white; padding: 2rem; border-radius: 8px; width: 90%; max-width: 500px; }
    .form-group { margin-bottom: 1rem; }
    .form-group label { display: block; margin-bottom: 0.5rem; font-weight: 600; }
    .form-group input { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem; }
  `]
})
export class ClientesComponent implements OnInit {
  clientes = signal<Cliente[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarForm = signal(false);
  editando = signal<Cliente | null>(null);

  formulario = signal({
    nombre: '',
    apellido: '',
    correo: '',
    telefono: ''
  });

  constructor(private service: ClienteService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.service.obtener().subscribe({
      next: (data: Cliente[]) => {
        this.clientes.set(data);
        this.cargando.set(false);
      },
      error: (err: any) => {
        this.error.set('Error al cargar clientes');
        this.cargando.set(false);
      }
    });
  }

  nuevoCliente() {
    this.editando.set(null);
    this.formulario.set({ nombre: '', apellido: '', correo: '', telefono: '' });
    this.mostrarForm.set(true);
  }

  editar(cliente: Cliente) {
    this.editando.set(cliente);
    this.formulario.set({
      nombre: cliente.nombre,
      apellido: cliente.apellido,
      correo: cliente.correo,
      telefono: cliente.telefono
    });
    this.mostrarForm.set(true);
  }

  guardar() {
    const form = this.formulario();
    if (!form.nombre.trim() || !form.apellido.trim()) {
      this.error.set('Nombre y Apellido son requeridos');
      return;
    }

    const sub = this.editando()
      ? this.service.actualizar(this.editando()!.clienteID, form)
      : this.service.crear(form);

    sub.subscribe({
      next: () => {
        this.mostrarForm.set(false);
        this.cargar();
      },
      error: (err: any) => {
        this.error.set('Error al guardar: ' + (err.error?.message || err.message));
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
    const target = event.target as HTMLInputElement;
    const form = this.formulario();
    this.formulario.set({ ...form, [field]: target.value });
  }
}
