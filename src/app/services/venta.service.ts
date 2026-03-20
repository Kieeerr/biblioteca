import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Venta } from '../models/venta';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private api = 'http://localhost:5223/api/ventas';

  constructor(private http: HttpClient) {}

  private transformFromApi(data: any): Venta {
    return {
      ventaID: data.VentaID,
      fecha: data.Fecha,
      clienteID: data.ClienteID,
      metodoPago: data.MetodoPago,
      total: data.Total
    };
  }

  obtener(): Observable<Venta[]> {
    return this.http.get<any>(this.api).pipe(
      map(response => {
        const items = Array.isArray(response) ? response : (response.value || []);
        return items.map((item: any) => this.transformFromApi(item));
      })
    );
  }

  obtenerPorId(id: number): Observable<Venta> {
    return this.http.get<any>(`${this.api}/${id}`).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  crear(venta: Omit<Venta, 'ventaID'>): Observable<Venta> {
    const payload = {
      Fecha: venta.fecha,
      ClienteID: venta.clienteID,
      MetodoPago: venta.metodoPago,
      Total: venta.total
    };
    return this.http.post<any>(this.api, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  actualizar(id: number, venta: Omit<Venta, 'ventaID'>): Observable<Venta> {
    const payload = {
      Fecha: venta.fecha,
      ClienteID: venta.clienteID,
      MetodoPago: venta.metodoPago,
      Total: venta.total
    };
    return this.http.put<any>(`${this.api}/${id}`, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
