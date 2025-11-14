export interface Product {
  id: string;
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string;
  subcategoria: string;
  fechaCreacion?: string;
  fechaActualizacion?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

