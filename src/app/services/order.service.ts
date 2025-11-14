import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CreateOrderRequest, Order } from '../models/order.interface';

/**
 * Servicio para gestionar órdenes y facturas.
 * Consume el microservicio ms_rapiserv_orders_lambda expuesto en AWS Lambda.
 * 
 * Referencia: https://github.com/david-ortegac/ms_rapiserv_orders_lambda
 * 
 * Todas las operaciones requieren autenticación JWT (Bearer token).
 */
@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly apiService = inject(ApiService);

  /**
   * Crea una nueva orden.
   * Endpoint: POST /api/orders
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param order Datos de la orden a crear
   * @returns Observable con la orden creada
   */
  createOrder(order: CreateOrderRequest): Observable<Order> {
    return this.apiService.post<Order>(`${this.apiService.ordersUrl}`, order);
  }

  /**
   * Obtiene todas las órdenes del usuario autenticado.
   * Para administradores: obtiene todas las órdenes del sistema.
   * Endpoint: GET /api/orders
   * Requiere autenticación JWT (Bearer token).
   * 
   * @returns Observable con el array de órdenes
   */
  getOrders(): Observable<Order[]> {
    return this.apiService.get<Order[]>(`${this.apiService.ordersUrl}`);
  }

  /**
   * Obtiene una orden por su ID.
   * Endpoint: GET /api/orders/:id
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param id ID de la orden (number)
   * @returns Observable con la orden
   */
  getOrderById(id: number | string): Observable<Order> {
    return this.apiService.get<Order>(`${this.apiService.ordersUrl}/${id}`);
  }

  /**
   * Cancela una orden.
   * Endpoint: PUT /api/orders/:id
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param id ID de la orden a cancelar (number)
   * @param order Objeto completo de la orden con el estado actualizado a CANCELADA
   * @returns Observable con la orden cancelada
   */
  cancelOrder(id: number | string, order: Order): Observable<Order> {
    return this.apiService.put<Order>(`${this.apiService.ordersUrl}/${id}`, order);
  }

  /**
   * Actualiza una orden completa.
   * Endpoint: PUT /api/orders/:id
   * Requiere autenticación JWT (Bearer token).
   * 
   * @param id ID de la orden a actualizar (number)
   * @param order Objeto completo de la orden con el estado actualizado
   * @returns Observable con la orden actualizada
   */
  updateOrder(id: number | string, order: Order): Observable<Order> {
    return this.apiService.put<Order>(`${this.apiService.ordersUrl}/${id}`, order);
  }
}

