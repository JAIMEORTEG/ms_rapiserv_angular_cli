import { Injectable, signal } from '@angular/core';
import { CartItem, Product } from '../models/product.interface';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly cartItems = signal<CartItem[]>([]);

  getCartItems() {
    return this.cartItems.asReadonly();
  }

  getCartItemCount(): number {
    return this.cartItems().reduce((total, item) => total + item.quantity, 0);
  }

  getCartTotal(): number {
    return this.cartItems().reduce((total, item) => {
      const price = parseFloat(item.product.precio);
      return total + price * item.quantity;
    }, 0);
  }

  addToCart(product: Product, quantity: number = 1): void {
    const currentItems = this.cartItems();
    const existingItem = currentItems.find(item => item.product.id === product.id);

    if (existingItem) {
      this.updateQuantity(product.id, existingItem.quantity + quantity);
    } else {
      this.cartItems.set([...currentItems, { product, quantity }]);
    }
  }

  removeFromCart(productId: string): void {
    this.cartItems.set(this.cartItems().filter(item => item.product.id !== productId));
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    this.cartItems.set(
      this.cartItems().map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }

  clearCart(): void {
    this.cartItems.set([]);
  }

  isCartEmpty(): boolean {
    return this.cartItems().length === 0;
  }
}

