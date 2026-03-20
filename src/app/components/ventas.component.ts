import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VentaService } from '../services/venta.service';
import { Venta } from '../models/venta';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tabla-container">
      <div class="header">
        <h2>Gestión de Ventas</h2>
        <button class="btn btn-primary" (click)="nuevoVenta()">+ Nueva Venta</button>
      </div>

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      @if (cargando()) {
        <div class="loading">Cargando...</div>
      } @else if (ventas().length === 0) {
        <div class="empty">Sin ventas</div>
      } @else {
        <table class="tabla">
          <thead>
            <tr>
              <th>ID</th>
              <th>Fecha</th>
              <th>Cliente ID</th>
              <th>Método Pago</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            @for (venta of ventas(); track venta.ventaID) {
              <tr>
                <td>{{ venta.ventaID }}</td>
                <td>{{ venta.fecha }}</td>
                <td>{{ venta.clienteID }}</td>
                <td>{{ venta.metodoPago }}</td>
                <td>{{ venta.total.toFixed(2) }}</td>
                <td>
                  <button class="btn btn-sm" (click)="editar(venta)">Editar</button>
                  <button class="btn btn-sm btn-danger" (click)="eliminar(venta.ventaID)">Eliminar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }

      @if (mostrarForm()) {
        <div class="modal">
          <div class="modal-content">
            <h2>{{ editando() ? 'Editar' : 'Nueva' }} Venta</h2>
            <form (ngSubmit)="guardar()">
              <div class="form-group">
                <label>Cliente ID *</label>
                <input type="number" [value]="formulario().clienteID" (input)="updateField('clienteID', $event)" required />
              </div>
              <div class="form-group">
                <label>Fecha *</label>
                <input type="text" [value]="formulario().fecha" (input)="updateField('fecha', $event)" required />
              </div>
              <div class="form-group">
                <label>Método Pago *</label>
                <select [value]="formulario().metodoPago" (change)="updateField('metodoPago', $event)" required>
                  <option value="">Seleccione</option>
                  <option value="Efectivo">Efectivo</option>
                  <option value="Tarjeta">Tarjeta</option>
                  <option value="Transferencia">Transferencia</option>
                </select>
              </div>
              <div class="form-group">
                <label>Total *</label>
                <input type="number" step="0.01" [value]="formulario().total" (input)="updateField('total', $event)" required />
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
    .form-group input, .form-group select { width: 100%; padding: 0.75rem; border: 1px solid #ddd; border-radius: 4px; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 2rem; }
  `]
})
export class VentasComponent implements OnInit {
  ventas = signal<Venta[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  mostrarForm = signal(false);
  editando = signal<Venta | null>(null);

  formulario = signal({
    fecha: '',
    clienteID: 0,
    metodoPago: '',
    total: 0
  });

  constructor(private service: VentaService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.service.obtener().subscribe({
      next: (data: Venta[]) => {
        this.ventas.set(data);
        this.cargando.set(false);
      },
      error: (err: any) => {
        this.error.set('Error al cargar ventas');
        this.cargando.set(false);
      }
    });
  }

  nuevoVenta() {
    this.editando.set(null);
    const today = new Date().toLocaleDateString();
    this.formulario.set({ fecha: today, clienteID: 0, metodoPago: '', total: 0 });
    this.mostrarForm.set(true);
  }

  editar(venta: Venta) {
    this.editando.set(venta);
    this.formulario.set({
      fecha: venta.fecha,
      clienteID: venta.clienteID,
      metodoPago: venta.metodoPago,
      total: venta.total
    });
    this.mostrarForm.set(true);
  }

  guardar() {
    const form = this.formulario();
    if (!form.fecha || form.clienteID === 0 || !form.metodoPago || form.total <= 0) {
      this.error.set('Completa todos los campos');
      return;
    }

    const sub = this.editando()
      ? this.service.actualizar(this.editando()!.ventaID, form)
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
    const target = event.target as HTMLInputElement | HTMLSelectElement;
    let value: any = target.value;
    
    if (field === 'clienteID' || field === 'total') {
      value = field === 'clienteID' ? parseInt(value) : parseFloat(value);
    }
    
    const form = this.formulario();
    this.formulario.set({ ...form, [field]: value });
  }
}
