import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { PaymentService } from '../../services/payment.service';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models/product.interface';
import { Order } from '../../models/order.interface';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.css'
})
export class CartComponent implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly cartItems = signal<CartItem[]>([]);
  protected readonly cartTotal = signal(0);
  protected readonly cartSubtotal = signal(0);
  protected readonly cartTax = signal(0);
  protected readonly cartDiscount = signal(0);
  protected readonly cartItemCount = signal(0);
  protected readonly cartTip = signal(0);
  protected readonly isLoading = signal(false);
  protected readonly paymentMethod = signal<'CASH' | 'DIGITAL'>('CASH');
  protected readonly mesa = signal<number>(1);
  protected readonly cliente = signal<string>('');

  ngOnInit(): void {
    this.loadCart();
    this.cliente.set(this.authService.getCurrentUser()?.nombre || '');
  }

  protected loadCart(): void {
    const items = this.cartService.getCartItems()();
    this.cartItems.set(items);

    // Calcular subtotal
    const subtotal = this.cartService.getCartTotal();
    this.cartSubtotal.set(subtotal);

    // Calcular IVA (19%)
    const tax = subtotal * 0.19;
    this.cartTax.set(tax);

    // Mantener los valores de descuento y propina si ya existen
    // Solo resetear si no hay valores establecidos
    if (this.cartDiscount() === 0 && this.cartTip() === 0) {
      // Esto solo se ejecuta la primera vez
    }

    // Calcular total de items
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    this.cartItemCount.set(itemCount);

    // Calcular total final: subtotal + impuesto - descuento + propina
    // El descuento reduce el total, la propina lo aumenta
    const total = subtotal + tax - this.cartDiscount() + this.cartTip();
    this.cartTotal.set(total);
  }

  protected updateQuantity(productId: string, quantity: number): void {
    this.cartService.updateQuantity(productId, quantity);
    this.loadCart();
  }

  protected removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
    this.loadCart();
  }

  protected clearCart(): void {
    this.cartService.clearCart();
    this.loadCart();
  }

  protected formatPrice(price: string): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(Number.parseFloat(price));
  }

  protected formatTotal(total: number): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(total);
  }

  protected getItemSubtotal(item: CartItem): number {
    return Number.parseFloat(item.product.precio) * item.quantity;
  }

  protected async checkout(): Promise<void> {
    if (this.cartItems().length === 0) return;

    const cliente = this.cliente().trim();
    if (!cliente) {
      alert('Por favor, ingresa el nombre del cliente');
      return;
    }

    this.isLoading.set(true);

    try {
      const currentUser = this.authService.getCurrentUser();

      // Agrupar productos por ID y sumar cantidades
      const productosMap = new Map<string, number>();
      for (const item of this.cartItems()) {
        const currentQuantity = productosMap.get(item.product.id) || 0;
        productosMap.set(item.product.id, currentQuantity + item.quantity);
      }

      // Convertir el Map a array con id y cantidad
      const productos = Array.from(productosMap.entries()).map(([id, cantidad]) => ({
        id: id,
        cantidad: cantidad
      }));

      // Calcular valores para la orden
      const subtotal = this.cartSubtotal();
      const impuesto = this.cartTax();
      const descuento = this.cartDiscount(); // Reduce el total
      const propina = this.cartTip(); // Aumenta el total
      // Fórmula: subtotal + impuesto - descuento + propina
      const total = subtotal + impuesto - descuento + propina;

      const order = await firstValueFrom(
        this.orderService.createOrder({
          mesa: this.mesa(),
          cliente: cliente,
          productos: productos,
          impuesto: impuesto,
          descuento: descuento,
          propina: propina,
          subtotal: subtotal,
          total: total,
          creadoPor: currentUser?.nombre
        })
      );

      // Usar el total calculado localmente si el backend no lo devuelve
      const orderTotal = order.total ?? total;

      const payment = await firstValueFrom(
        this.paymentService.processPayment({
          orderId: order.id?.toString() || '',
          amount: orderTotal.toString(),
          paymentMethod: this.paymentMethod()
        })
      );

      if (payment) {
        // Asegurar que la orden quede en estado PENDIENTE después del pago
        // y que los productos incluyan la cantidad
        if (order.id && order.estado !== 'PENDIENTE' && order.estado !== 'PENDING') {
          // Convertir fechas si vienen como string del backend
          const fechaCreacion = order.fechaCreacion instanceof Date
            ? order.fechaCreacion
            : new Date(order.fechaCreacion);
          const fechaActualizacion = new Date();

          // Asegurar que cada producto tenga su cantidad
          const productosConCantidad = order.productos.map(producto => {
            // Si el producto ya tiene cantidad, mantenerla
            if (producto.cantidad !== undefined && producto.cantidad !== null) {
              return producto;
            }

            // Si no tiene cantidad, buscarla en el array original de productos enviados
            const productoOriginal = productos.find(p => p.id === producto.id);
            return {
              ...producto,
              cantidad: productoOriginal?.cantidad
            };
          });

          const pendingOrder: Order = {
            ...order,
            productos: productosConCantidad,
            estado: 'PENDIENTE',
            fechaCreacion: fechaCreacion,
            fechaActualizacion: fechaActualizacion
          };

          try {
            await firstValueFrom(
              this.orderService.updateOrder(order.id, pendingOrder)
            );
          } catch (error) {
            console.error('Error al actualizar estado de la orden:', error);
            // Continuar aunque falle la actualización del estado
          }
        }

        this.cartService.clearCart();
        alert('¡Pedido realizado exitosamente!');
        await this.router.navigate(['/home']);
      }
    } catch (error) {
      console.error('Error en checkout:', error);
      alert('Error al procesar el pedido. Intenta de nuevo.');
    } finally {
      this.isLoading.set(false);
    }
  }
}

