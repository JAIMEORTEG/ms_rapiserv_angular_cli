import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.interface';
import { Order } from '../../models/order.interface';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);

  protected readonly activeTab = signal<'products' | 'orders'>('products');

  // Productos
  protected readonly products = signal<Product[]>([]);
  protected readonly loadingProducts = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly showProductForm = signal(false);
  protected readonly editingProduct = signal<Product | null>(null);

  // Formulario de producto (propiedades normales para ngModel)
  protected productForm = {
    nombre: '',
    descripcion: '',
    precio: '',
    categoria: '',
    subcategoria: ''
  };

  // Órdenes
  protected readonly orders = signal<Order[]>([]);
  protected readonly loadingOrders = signal(false);
  protected readonly errorMessageOrders = signal<string | null>(null);

  ngOnInit(): void {
    this.loadProducts();
    this.loadOrders();
  }

  protected switchTab(tab: 'products' | 'orders'): void {
    this.activeTab.set(tab);
    if (tab === 'orders' && this.orders().length === 0) {
      this.loadOrders();
    }
  }

  // ========== Gestión de Productos ==========
  protected loadProducts(): void {
    this.loadingProducts.set(true);
    this.errorMessage.set(null);

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loadingProducts.set(false);
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Error al cargar productos');
        this.loadingProducts.set(false);
      }
    });
  }

  protected openProductForm(product?: Product): void {
    if (product) {
      this.editingProduct.set(product);
      this.productForm = {
        nombre: product.nombre,
        descripcion: product.descripcion,
        precio: product.precio,
        categoria: product.categoria,
        subcategoria: product.subcategoria
      };
    } else {
      this.editingProduct.set(null);
      this.productForm = {
        nombre: '',
        descripcion: '',
        precio: '',
        categoria: '',
        subcategoria: ''
      };
    }
    this.showProductForm.set(true);
  }

  protected closeProductForm(): void {
    this.showProductForm.set(false);
    this.editingProduct.set(null);
    this.productForm = {
      nombre: '',
      descripcion: '',
      precio: '',
      categoria: '',
      subcategoria: ''
    };
  }

  protected saveProduct(): void {
    const form = this.productForm;
    const editing = this.editingProduct();

    if (!form.nombre || !form.descripcion || !form.precio || !form.categoria || !form.subcategoria) {
      this.errorMessage.set('Por favor, completa todos los campos');
      return;
    }

    this.loadingProducts.set(true);
    this.errorMessage.set(null);

    if (editing) {
      // Actualizar producto existente
      this.productService.updateProduct(editing.id, form).subscribe({
        next: () => {
          this.loadProducts();
          this.closeProductForm();
        },
        error: (error) => {
          this.errorMessage.set(error.message || 'Error al actualizar el producto');
          this.loadingProducts.set(false);
        }
      });
    } else {
      // Crear nuevo producto
      this.productService.createProduct(form).subscribe({
        next: () => {
          this.loadProducts();
          this.closeProductForm();
        },
        error: (error) => {
          this.errorMessage.set(error.message || 'Error al crear el producto');
          this.loadingProducts.set(false);
        }
      });
    }
  }

  protected deleteProduct(id: string): void {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      return;
    }

    this.loadingProducts.set(true);
    this.errorMessage.set(null);

    this.productService.deleteProduct(id).subscribe({
      next: () => {
        this.loadProducts();
      },
      error: (error) => {
        this.errorMessage.set(error.message || 'Error al eliminar el producto');
        this.loadingProducts.set(false);
      }
    });
  }

  protected formatPrice(price: string | number): string {
    const numPrice = typeof price === 'string' ? Number.parseFloat(price) : price;
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(numPrice);
  }

  // ========== Gestión de Órdenes ==========
  protected loadOrders(): void {
    this.loadingOrders.set(true);
    this.errorMessageOrders.set(null);

    this.orderService.getOrders().subscribe({
      next: (orders) => {
        // Convertir fechas de string a Date si vienen del backend como string
        // y asegurar que cada producto tenga su cantidad
        const ordersWithDates = orders.map(order => ({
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

        // Filtrar solo órdenes pendientes y preparando
        const pendingOrders = ordersWithDates.filter(order => {
          const estado = order.estado.toUpperCase();
          return estado === 'PENDIENTE' || estado === 'PENDING' ||
            estado === 'PREPARANDO' || estado === 'PREPARING';
        });

        // Ordenar por fecha de creación (más recientes primero)
        const sortedOrders = [...pendingOrders].sort((a, b) => {
          const dateA = a.fechaCreacion.getTime();
          const dateB = b.fechaCreacion.getTime();
          return dateB - dateA;
        });
        this.orders.set(sortedOrders);
        this.loadingOrders.set(false);
      },
      error: (error) => {
        this.errorMessageOrders.set(error.message || 'Error al cargar las órdenes');
        this.loadingOrders.set(false);
      }
    });
  }

  protected updateOrderToPreparing(order: Order): void {
    if (!order.id) return;

    this.loadingOrders.set(true);
    this.errorMessageOrders.set(null);

    // Crear una copia del objeto con el estado actualizado
    // Asegurar que las fechas sean objetos Date
    const fechaCreacion = order.fechaCreacion instanceof Date
      ? order.fechaCreacion
      : new Date(order.fechaCreacion);

    const updatedOrder: Order = {
      ...order,
      estado: 'PREPARANDO',
      fechaCreacion: fechaCreacion,
      fechaActualizacion: new Date()
    };

    this.orderService.updateOrder(order.id, updatedOrder).subscribe({
      next: () => {
        this.loadOrders(); // Recargar órdenes
      },
      error: (error) => {
        this.errorMessageOrders.set(error.message || 'Error al actualizar la orden');
        this.loadingOrders.set(false);
      }
    });
  }

  protected updateOrderToPaid(order: Order): void {
    if (!order.id) return;

    this.loadingOrders.set(true);
    this.errorMessageOrders.set(null);

    // Crear una copia del objeto con el estado actualizado
    // Asegurar que las fechas sean objetos Date
    const fechaCreacion = order.fechaCreacion instanceof Date
      ? order.fechaCreacion
      : new Date(order.fechaCreacion);

    const updatedOrder: Order = {
      ...order,
      estado: 'ENTREGADO',
      fechaCreacion: fechaCreacion,
      fechaActualizacion: new Date()
    };

    this.orderService.updateOrder(order.id, updatedOrder).subscribe({
      next: () => {
        this.loadOrders(); // Recargar órdenes (se eliminará de la lista al no estar pendiente)
      },
      error: (error) => {
        this.errorMessageOrders.set(error.message || 'Error al actualizar la orden');
        this.loadingOrders.set(false);
      }
    });
  }

  protected isPending(order: Order): boolean {
    const estado = order.estado.toUpperCase();
    return estado === 'PENDIENTE' || estado === 'PENDING';
  }

  protected isPreparing(order: Order): boolean {
    const estado = order.estado.toUpperCase();
    return estado === 'PREPARANDO' || estado === 'PREPARING';
  }

  protected formatDate(date: Date | string): string {
    // Manejar tanto Date como string (por si viene del backend como string en JSON)
    const dateObj = date instanceof Date ? date : new Date(date);
    return new Intl.DateTimeFormat('es-CO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(dateObj);
  }

  protected formatNumber(value: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value);
  }

  protected getStatusBadgeClass(estado: string): string {
    const statusMap: Record<string, string> = {
      'PENDING': 'status-pending',
      'CONFIRMED': 'status-confirmed',
      'PREPARING': 'status-preparing',
      'READY': 'status-ready',
      'DELIVERED': 'status-delivered',
      'CANCELLED': 'status-cancelled',
      'PAID': 'status-paid',
      'PAGO': 'status-paid',
      'PENDIENTE': 'status-pending',
      'CONFIRMADA': 'status-confirmed',
      'PREPARANDO': 'status-preparing',
      'LISTA': 'status-ready',
      'ENTREGADA': 'status-delivered',
      'CANCELADA': 'status-cancelled'
    };
    return statusMap[estado.toUpperCase()] || 'status-pending';
  }

  /**
   * Obtiene el nombre del producto por su ID
   * Si el producto ya tiene nombre en la orden, lo retorna
   * Si no, busca en la lista de productos cargados
   */
  protected getProductName(producto: { id: string; nombre?: string;[key: string]: any }): string {
    // Si ya tiene nombre, retornarlo
    if (producto.nombre) {
      return producto.nombre;
    }

    // Buscar en la lista de productos cargados
    const product = this.products().find(p => p.id === producto.id);
    return product?.nombre || `Producto #${producto.id}`;
  }

  /**
   * Obtiene el precio del producto por su ID
   * Si el producto ya tiene precio en la orden, lo retorna
   * Si no, busca en la lista de productos cargados
   */
  protected getProductPrice(producto: { id: string; precio?: string;[key: string]: any }): string {
    // Si ya tiene precio, retornarlo
    if (producto.precio) {
      return producto.precio;
    }

    // Buscar en la lista de productos cargados
    const product = this.products().find(p => p.id === producto.id);
    return product?.precio || '0';
  }

  protected getCurrentUser() {
    return this.authService.getCurrentUser();
  }
}

