import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Libro } from '../models/libro.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:5223/api/libros'; // URL de la API C# - Puerto 5223

  constructor(private http: HttpClient) {}

  // No necesita transformación, los campos ya coinciden
  private transformFromApi(libro: any): Libro {
    return {
      libroID: libro.libroID,
      titulo: libro.titulo,
      autor: libro.autor,
      genero: libro.genero,
      fechaPublicacion: libro.fechaPublicacion,
      precio: libro.precio
    };
  }

  // Transformar para POST/PUT
  private transformToApi(libro: any): any {
    return {
      titulo: libro.titulo,
      autor: libro.autor,
      genero: libro.genero,
      fechaPublicacion: libro.fechaPublicacion,
      precio: libro.precio
    };
  }

  // GET - Obtener todos los libros
  getLibros(): Observable<Libro[]> {
    return this.http.get<any[]>(this.apiUrl)
      .pipe(
        map(libros => libros.map(libro => this.transformFromApi(libro))),
        catchError(this.handleError)
      );
  }

  // GET - Obtener un libro por ID
  getLibroById(id: number): Observable<Libro> {
    return this.http.get<any>(`${this.apiUrl}/${id}`)
      .pipe(
        map(libro => this.transformFromApi(libro)),
        catchError(this.handleError)
      );
  }

  // POST - Crear un nuevo libro
  crearLibro(libro: Omit<Libro, 'libroID'>): Observable<Libro> {
    const libroApi = this.transformToApi(libro);
    return this.http.post<any>(this.apiUrl, libroApi)
      .pipe(
        map(resp => this.transformFromApi(resp)),
        catchError(this.handleError)
      );
  }

  // PUT - Actualizar un libro
  actualizarLibro(id: number, libro: Omit<Libro, 'libroID'>): Observable<Libro> {
    const libroApi = this.transformToApi(libro);
    return this.http.put<any>(`${this.apiUrl}/${id}`, libroApi)
      .pipe(
        map(resp => this.transformFromApi(resp)),
        catchError(this.handleError)
      );
  }

  // DELETE - Eliminar un libro
  eliminarLibro(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(catchError(this.handleError));
  }

  // Manejo de errores
  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Ocurrió un error desconocido';
    if (error.error instanceof ErrorEvent) {
      // Error del cliente
      errorMessage = error.error.message || 'Error de cliente';
    } else {
      // Error del servidor
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else {
        errorMessage = `Código de error: ${error.status}`;
      }
    }
    console.error('Error API:', error);
    return throwError(() => new Error(errorMessage));
  }
}
