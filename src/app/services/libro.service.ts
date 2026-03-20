import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Libro } from '../models/libro';

@Injectable({providedIn: 'root'})
export class LibroService {
  private api = 'http://localhost:5223/api/libros';

  constructor(private http: HttpClient) {}

  private transformFromApi(data: any): Libro {
    return {
      libroID: data.LibroID,
      titulo: data.Titulo,
      autor: data.Autor,
      genero: data.Genero,
      fechaPublicacion: data.FechaPublicacion,
      precio: data.Precio
    };
  }

  obtener(): Observable<Libro[]> {
    return this.http.get<any[]>(this.api).pipe(
      map(items => items.map(item => this.transformFromApi(item)))
    );
  }

  obtenerPorId(id: number): Observable<Libro> {
    return this.http.get<any>(`${this.api}/${id}`).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  crear(libro: Omit<Libro, 'libroID'>): Observable<Libro> {
    const payload = {
      Titulo: libro.titulo,
      Autor: libro.autor,
      Genero: libro.genero,
      FechaPublicacion: libro.fechaPublicacion,
      Precio: libro.precio
    };
    return this.http.post<any>(this.api, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  actualizar(id: number, libro: Omit<Libro, 'libroID'>): Observable<Libro> {
    const payload = {
      Titulo: libro.titulo,
      Autor: libro.autor,
      Genero: libro.genero,
      FechaPublicacion: libro.fechaPublicacion,
      Precio: libro.precio
    };
    return this.http.put<any>(`${this.api}/${id}`, payload).pipe(
      map(item => this.transformFromApi(item))
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
