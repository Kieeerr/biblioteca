import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { VistaFacturaService } from '../services/vistafactura.service';
import { VistaFactura } from '../models/vistafactura';

@Component({
  selector: 'app-vistafactura',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="tabla-container">
      <div class="header">
        <h2>Facturas</h2>
        <button class="btn btn-primary" (click)="cargar()">🔄 Actualizar</button>
      </div>

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }

      @if (cargando()) {
        <div class="loading">Cargando...</div>
      } @else if (facturas().length === 0) {
        <div class="empty">Sin facturas</div>
      } @else {
        <table class="tabla">
          <thead>
            <tr>
              <th>Venta</th>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Correo</th>
              <th>Libro</th>
              <th>Cant.</th>
              <th>Precio Unit.</th>
              <th>Subtotal</th>
              <th>Método</th>
            </tr>
          </thead>
          <tbody>
            @for (factura of facturas(); track factura.detalleID) {
              <tr>
                <td>{{ factura.ventaID }}</td>
                <td>{{ factura.fecha }}</td>
                <td>{{ factura.nombreCliente }}</td>
                <td>{{ factura.correoCliente }}</td>
                <td>{{ factura.tituloLibro }}</td>
                <td>{{ factura.cantidad }}</td>
                <td>{{ factura.precioUnitario }}</td>
                <td>{{ factura.subtotal }}</td>
                <td>{{ factura.metodoPago }}</td>
              </tr>
            }
          </tbody>
        </table>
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
  `]
})
export class VistaFacturaComponent implements OnInit {
  facturas = signal<VistaFactura[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);

  constructor(private service: VistaFacturaService) {}

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.service.obtener().subscribe({
      next: (data: VistaFactura[]) => {
        this.facturas.set(data);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('Error al cargar facturas');
        this.cargando.set(false);
      }
    });
  }
}
