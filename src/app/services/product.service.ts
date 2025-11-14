import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Product } from '../models/product.interface';

/**
 * Servicio para gestionar productos.
 * Consume el microservicio ms_rapiserv_products_lambda expuesto en AWS Lambda.
 * 
 * Referencia: https://github.com/david-ortegac/ms_rapiserv_products_lambda
 * 
 * Todas las operaciones de escritura (POST, PUT, DELETE) requieren autenticación JWT.
 * Las operaciones de lectura (GET) pueden ser públicas según la configuración del microservicio.
 */
@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly apiService = inject(ApiService);

  /**
   * Obtiene todos los productos.
   * Endpoint: GET /api/products
   * No requiere autenticación (público para clientes).
   */
  getProducts(): Observable<Product[]> {
    return this.apiService.get<Product[]>(`${this.apiService.productsUrl}`, false);
  }

  /**
   * Obtiene un producto por su ID.
   * Endpoint: GET /api/products/:id
   * No requiere autenticación (público para clientes).
   */
  getProductById(id: string): Observable<Product> {
    return this.apiService.get<Product>(`${this.apiService.productsUrl}/${id}`, false);
  }

  /**
   * Obtiene productos filtrados por categoría.
   * Endpoint: GET /api/products?categoria=:categoria
   * No requiere autenticación (público para clientes).
   */
  getProductsByCategory(categoria: string): Observable<Product[]> {
    return this.apiService.get<Product[]>(`${this.apiService.productsUrl}?categoria=${categoria}`, false);
  }

  /**
   * Crea un nuevo producto.
   * Endpoint: POST /api/products
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param product Datos del producto a crear (sin id, fechaCreacion, fechaActualizacion)
   * @returns Observable con el producto creado
   */
  createProduct(product: Omit<Product, 'id' | 'fechaCreacion' | 'fechaActualizacion'>): Observable<Product> {
    return this.apiService.post<Product>(`${this.apiService.productsUrl}`, product);
  }

  /**
   * Actualiza un producto existente.
   * Endpoint: PUT /api/products/:id
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param id ID del producto a actualizar
   * @param product Datos parciales del producto a actualizar
   * @returns Observable con el producto actualizado
   */
  updateProduct(id: string, product: Partial<Product>): Observable<Product> {
    return this.apiService.put<Product>(`${this.apiService.productsUrl}/${id}`, product);
  }

  /**
   * Elimina un producto.
   * Endpoint: DELETE /api/products/:id
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param id ID del producto a eliminar
   * @returns Observable vacío
   */
  deleteProduct(id: string): Observable<void> {
    return this.apiService.delete<void>(`${this.apiService.productsUrl}/${id}`);
  }
}

