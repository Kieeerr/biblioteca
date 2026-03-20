import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Cliente } from '../models/cliente';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private api = 'http://localhost:5223/api/clientes';

  constructor(private http: HttpClient) {}

  private transformFromApi(data: any): Cliente {
    return {
      clienteID: data.ClienteID,
      nombre: data.Nombre,
      apellido: data.Apellido,
      correo: data.Correo,
      telefono: data.Telefono
    };
  }

  obtener(): Observable<Cliente[]> {
    return this.http.get<any>(this.api).pipe(
      map(response => {
        const items = Array.isArray(response) ? response : (response.value || []);
        return items.map((item: any) => this.transformFromApi(item));
      })
    );
  }

  obtenerPorId(id: number): Observable<Cliente> {
    return this.http.get<any>(`${this.api}/${id}`).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  crear(cliente: Omit<Cliente, 'clienteID'>): Observable<Cliente> {
    const payload = {
      Nombre: cliente.nombre,
      Apellido: cliente.apellido,
      Correo: cliente.correo,
      Telefono: cliente.telefono
    };
    return this.http.post<any>(this.api, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  actualizar(id: number, cliente: Omit<Cliente, 'clienteID'>): Observable<Cliente> {
    const payload = {
      Nombre: cliente.nombre,
      Apellido: cliente.apellido,
      Correo: cliente.correo,
      Telefono: cliente.telefono
    };
    return this.http.put<any>(`${this.api}/${id}`, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
