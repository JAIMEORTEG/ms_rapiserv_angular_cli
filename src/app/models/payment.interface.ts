export interface PaymentRequest {
  orderId: string;
  amount: string;
  paymentMethod: 'CASH' | 'DIGITAL';
  paymentProvider?: string;
}

export interface PaymentResponse {
  id: string;
  orderId: string;
  amount: string;
  paymentMethod: 'CASH' | 'DIGITAL';
  status: 'PENDING' | 'COMPLETED' | 'FAILED';
  transactionId?: string;
  createdAt: string;
}

