import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { VistaFactura } from '../models/vistafactura';

@Injectable({ providedIn: 'root' })
export class VistaFacturaService {
  private api = 'http://localhost:5223/api/VistaFacturas';

  constructor(private http: HttpClient) {}

  private transformFromApi(data: any): VistaFactura {
    return {
      ventaID: data.VentaID,
      fecha: data.Fecha,
      clienteID: data.ClienteID,
      nombreCliente: data.NombreCliente,
      correoCliente: data.CorreoCliente,
      metodoPago: data.MetodoPago,
      totalFactura: data.TotalFactura,
      detalleID: data.DetalleID,
      libroID: data.LibroID,
      tituloLibro: data.TituloLibro,
      autorLibro: data.AutorLibro,
      generoLibro: data.GeneroLibro,
      cantidad: data.Cantidad,
      precioUnitario: data.PrecioUnitario,
      subtotal: data.Subtotal
    };
  }

  obtener(): Observable<VistaFactura[]> {
    return this.http.get<any>(this.api).pipe(
      map(response => {
        const items = Array.isArray(response) ? response : (response.value || []);
        return items.map((item: any) => this.transformFromApi(item));
      })
    );
  }
}
