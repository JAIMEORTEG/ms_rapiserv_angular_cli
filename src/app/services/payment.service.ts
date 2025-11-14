import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { PaymentRequest, PaymentResponse } from '../models/payment.interface';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private readonly apiService = inject(ApiService);

  processPayment(payment: PaymentRequest): Observable<PaymentResponse> {
    return this.apiService.post<PaymentResponse>(`${this.apiService.paymentsUrl}`, payment);
  }

  getPaymentById(id: string): Observable<PaymentResponse> {
    return this.apiService.get<PaymentResponse>(`${this.apiService.paymentsUrl}/${id}`);
  }
}

