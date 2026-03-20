import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DetalleVenta } from '../models/detalleventa';

@Injectable({ providedIn: 'root' })
export class DetalleVentaService {
  private api = 'http://localhost:5223/api/DetalleVenta';

  constructor(private http: HttpClient) {}

  private transformFromApi(data: any): DetalleVenta {
    return {
      detalleID: data.DetalleID,
      ventaID: data.VentaID,
      libroID: data.LibroID,
      cantidad: data.Cantidad,
      precioUnitario: data.PrecioUnitario
    };
  }

  obtener(): Observable<DetalleVenta[]> {
    return this.http.get<any>(this.api).pipe(
      map(response => {
        const items = Array.isArray(response) ? response : (response.value || []);
        return items.map((item: any) => this.transformFromApi(item));
      })
    );
  }

  obtenerPorId(id: number): Observable<DetalleVenta> {
    return this.http.get<any>(`${this.api}/${id}`).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  crear(detalle: Omit<DetalleVenta, 'detalleID'>): Observable<DetalleVenta> {
    const payload = {
      VentaID: detalle.ventaID,
      LibroID: detalle.libroID,
      Cantidad: detalle.cantidad,
      PrecioUnitario: detalle.precioUnitario
    };
    return this.http.post<any>(this.api, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  actualizar(id: number, detalle: Omit<DetalleVenta, 'detalleID'>): Observable<DetalleVenta> {
    const payload = {
      VentaID: detalle.ventaID,
      LibroID: detalle.libroID,
      Cantidad: detalle.cantidad,
      PrecioUnitario: detalle.precioUnitario
    };
    return this.http.put<any>(`${this.api}/${id}`, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
