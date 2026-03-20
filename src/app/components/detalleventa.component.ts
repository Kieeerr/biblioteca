import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DetalleVentaService } from '../services/detalleventa.service';
import { DetalleVenta } from '../models/detalleventa';

@Component({
  selector: 'app-detalleventa',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tabla-container">
      <div class="header">
        <h2>Gestión de Detalle de Ventas</h2>
        <button class="btn btn-primary" (click)="nuevoDetalle()">+ Nuevo Detalle</button>
      </div>

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      @if (cargando()) {
        <div class="loading">Cargando...</div>
      } @else if (detalles().length === 0) {
        <div class="empty">Sin detalles</div>
      } @else {
        <table class="tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Venta ID</th>
              <th>Libro ID</th>
              <th>Cantidad</th>
              <th>Precio Unitario</th>
              <th>Subtotal</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (detalle of detalles(); track detalle.detalleID) {
              <tr>
                <td>{{ detalle.detalleID }}</td>
                <td>{{ detalle.ventaID }}</td>
                <td>{{ detalle.libroID }}</td>
                <td>{{ detalle.cantidad }}</td>
                <td>{{ detalle.precioUnitario.toFixed(2) }}</td>
                <td>{{ (detalle.cantidad * detalle.precioUnitario).toFixed(2) }}</td>
                <td>
                  <button class="btn btn-sm" (click)="editar(detalle)">Editar</button>
                  <button class="btn btn-sm btn-danger" (click)="eliminar(detalle.detalleID)">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (mostrarForm()) {
        <div class="modal">
          <div class="modal-content">
            <h2>{{ editando() ? 'Editar' : 'Nuevo' }} Detalle</h2>
            <form (ngSubmit)="guardar()">
              <div class="form-group">
                <label>Venta ID *</label>
                <input type="number" [value]="formulario().ventaID" (input)="updateField('ventaID', $event)" required />
              </div>
              <div class="form-group">
                <label>Libro ID *</label>
                <input type="number" [value]="formulario().libroID" (input)="updateField('libroID', $event)" required />
              </div>
              <div class="form-group">
                <label>Cantidad *</label>
                <input type="number" [value]="formulario().cantidad" (input)="updateField('cantidad', $event)" required />
              </div>
              <div class="form-group">
                <label>Precio Unitario *</label>
                <input type="number" step="0.01" [value]="formulario().precioUnitario" (input)="updateField('precioUnitario', $event)" required />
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
export class DetalleVentaComponent implements OnInit {
  detalles = signal<DetalleVenta[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarForm = signal(false);
  editando = signal<DetalleVenta | null>(null);

  formulario = signal({
    ventaID: 0,
    libroID: 0,
    cantidad: 0,
    precioUnitario: 0
  });

  constructor(private service: DetalleVentaService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.service.obtener().subscribe({
      next: (data: DetalleVenta[]) => {
        this.detalles.set(data);
        this.cargando.set(false);
      },
      error: (err: any) => {
        this.error.set('Error al cargar detalles');
        this.cargando.set(false);
      }
    });
  }

  nuevoDetalle() {
    this.editando.set(null);
    this.formulario.set({ ventaID: 0, libroID: 0, cantidad: 0, precioUnitario: 0 });
    this.mostrarForm.set(true);
  }

  editar(detalle: DetalleVenta) {
    this.editando.set(detalle);
    this.formulario.set({
      ventaID: detalle.ventaID,
      libroID: detalle.libroID,
      cantidad: detalle.cantidad,
      precioUnitario: detalle.precioUnitario
    });
    this.mostrarForm.set(true);
  }

  guardar() {
    const form = this.formulario();
    if (!form.ventaID || !form.libroID || !form.cantidad || !form.precioUnitario) {
      this.error.set('Completa todos los campos');
      return;
    }

    const sub = this.editando()
      ? this.service.actualizar(this.editando()!.detalleID, form)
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
    let value: any = target.value;
    value = ['ventaID', 'libroID', 'cantidad'].includes(field) ? parseInt(value) : parseFloat(value);
    
    const form = this.formulario();
    this.formulario.set({ ...form, [field]: value });
  }
}
