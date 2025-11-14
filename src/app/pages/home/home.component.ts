import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { Product } from '../../models/product.interface';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly categories = signal<string[]>([]);
  protected readonly selectedCategory = signal<string>('TODOS');
  protected readonly searchTerm = signal('');

  ngOnInit(): void {
    this.loadProducts();
  }

  protected loadProducts(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.productService.getProducts().subscribe({
      next: (products) => {
        this.products.set(products);
        const uniqueCategories = Array.from(new Set(products.map(p => p.categoria)));
        this.categories.set(['TODOS', ...uniqueCategories]);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Error al cargar productos');
        this.loading.set(false);
        console.error(error);
      }
    });
  }

  protected getFilteredProducts(): Product[] {
    let filtered = this.products();
    if (this.selectedCategory() !== 'TODOS') {
      filtered = filtered.filter(p => p.categoria === this.selectedCategory());
    }
    if (this.searchTerm()) {
      const search = this.searchTerm().toLowerCase();
      filtered = filtered.filter(p =>
        p.nombre.toLowerCase().includes(search) ||
        p.descripcion.toLowerCase().includes(search)
      );
    }
    return filtered;
  }

  protected selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  protected addToCart(product: Product): void {
    this.cartService.addToCart(product, 1);
  }

  protected getCartItemCount(): number {
    return this.cartService.getCartItemCount();
  }

  protected formatPrice(price: string): string {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(Number.parseFloat(price));
  }

  protected getCurrentUser() {
    return this.authService.getCurrentUser();
  }

  protected isAdmin(): boolean {
    return this.authService.isAdmin();
  }
}

