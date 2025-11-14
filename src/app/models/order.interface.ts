/**
 * Interfaz para productos en el contexto de una orden.
 * Representa un producto con su información básica dentro de una orden.
 */
export interface AdapterProductEntity {
  id: string;
  nombre: string;
  descripcion: string;
  precio: string;
  categoria: string;
  subcategoria: string;
  cantidad?: number; // Cantidad del producto en la orden
}

/**
 * Interfaz para órdenes.
 * Estructura que coincide exactamente con AdapterOrderEntity del backend.
 */
export interface Order {
  id?: number;
  mesa: number;
  cliente: string;
  productos: AdapterProductEntity[];
  impuesto: number;
  descuento: number;
  propina: number;
  subtotal: number;
  total: number;
  estado: string;
  fechaCreacion: Date;
  fechaActualizacion: Date;
  creadoPor: string;
  actualizadoPor: string;
}

/**
 * Interfaz para crear una nueva orden.
 */
export interface CreateOrderRequest {
  mesa: number;
  cliente: string;
  productos: Array<{
    id: string;
    cantidad: number;
  }>;
  impuesto?: number;
  descuento?: number;
  propina?: number;
  subtotal: number;
  total: number;
  creadoPor?: string;
}

/**
 * Interfaz legacy para compatibilidad (deprecated).
 * @deprecated Usar Order en su lugar
 */
export interface OrderItem {
  productId: string;
  quantity: number;
  price: string;
  nombre?: string;
}

