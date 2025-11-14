import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { User } from '../../models/auth.interface';
import { Order } from '../../models/order.interface';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);

  protected readonly user = signal<User | null>(null);
  protected readonly orders = signal<Order[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProfile();
    this.loadOrders();
  }

  private loadProfile(): void {
    this.user.set(this.authService.getCurrentUser()!);
  }

  private loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.orderService.getOrders().subscribe({
      next: (orders) => {
        // Convertir fechas de string a Date si vienen del backend como string
        // y asegurar que cada producto tenga su cantidad
        const ordersWithDates = (Array.isArray(orders) ? orders : []).map(order => ({
          ...order,
          fechaCreacion: order.fechaCreacion instanceof Date
            ? order.fechaCreacion
            : new Date(order.fechaCreacion),
          fechaActualizacion: order.fechaActualizacion instanceof Date
            ? order.fechaActualizacion
            : new Date(order.fechaActualizacion),
          // Asegurar que cada producto tenga cantidad (por defecto 1 si no viene)
          productos: order.productos.map(producto => ({
            ...producto,
            cantidad: producto.cantidad ?? 1
          }))
        }));
        this.orders.set(ordersWithDates);
        this.loading.set(false);
      },
      error: (error) => {
        const errorMsg = error instanceof Error ? error.message : 'Error al cargar órdenes';
        this.errorMessage.set(errorMsg);
        this.loading.set(false);
        console.error('Error loading orders:', error);
        // Si no hay órdenes, establecer array vacío en lugar de mostrar error
        if (errorMsg.includes('404') || errorMsg.includes('no encontrado')) {
          this.orders.set([]);
          this.errorMessage.set(null);
        }
      }
    });
  }

  protected logout(): void {
    this.authService.logout();
  }

  protected formatPrice(price: string): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(Number.parseFloat(price));
  }

  protected formatDate(date: Date | string): string {
    // Manejar tanto Date como string (por si viene del backend como string en JSON)
    const dateObj = date instanceof Date ? date : new Date(date);
    return dateObj.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  protected formatNumber(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  }

  protected getStatusColor(estado: string): string {
    const colors: Record<string, string> = {
      PENDING: '#f59e0b',
      CONFIRMED: '#3b82f6',
      PREPARING: '#8b5cf6',
      READY: '#10b981',
      DELIVERED: '#059669',
      CANCELLED: '#ef4444',
      PENDIENTE: '#f59e0b',
      CONFIRMADA: '#3b82f6',
      PREPARANDO: '#8b5cf6',
      LISTA: '#10b981',
      ENTREGADA: '#059669',
      CANCELADA: '#ef4444'
    };
    return colors[estado.toUpperCase()] || '#6b7280';
  }
}

