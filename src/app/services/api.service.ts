import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly http = inject(HttpClient);
  
  // URLs base de los microservicios
  // En desarrollo: usar proxy (/api/*) para evitar CORS
  // En producción: usar URLs absolutas (Firebase Hosting)
  private readonly baseUrl = 'https://qwu6iehn9d.execute-api.us-east-1.amazonaws.com/dev';
  
  // Detectar si estamos en desarrollo o producción
  private readonly isDevelopment = !window.location.hostname.includes('firebaseapp.com') && 
                                   !window.location.hostname.includes('web.app') &&
                                   (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  
  private readonly authApiUrl = this.isDevelopment ? '/api/auth' : `${this.baseUrl}/api/auth`;
  private readonly productsApiUrl = this.isDevelopment ? '/api/products' : `${this.baseUrl}/api/products`;
  private readonly ordersApiUrl = this.isDevelopment ? '/api/orders' : `${this.baseUrl}/api/orders`;
  private readonly paymentsApiUrl = this.isDevelopment ? '/api/payments' : `${this.baseUrl}/api/payments`;

  private getHeaders(includeAuth = true): HttpHeaders {
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (includeAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  get<T>(url: string, includeAuth = true): Observable<T> {
    return this.http.get<T>(url, { 
      headers: this.getHeaders(includeAuth)
    }).pipe(
      catchError(this.handleError)
    );
  }

  post<T>(url: string, body: any, includeAuth = true): Observable<T> {
    return this.http.post<T>(url, body, { 
      headers: this.getHeaders(includeAuth)
    }).pipe(
      catchError(this.handleError)
    );
  }

  put<T>(url: string, body: any, includeAuth = true): Observable<T> {
    return this.http.put<T>(url, body, { 
      headers: this.getHeaders(includeAuth)
    }).pipe(
      catchError(this.handleError)
    );
  }

  delete<T>(url: string, includeAuth = true): Observable<T> {
    return this.http.delete<T>(url, { 
      headers: this.getHeaders(includeAuth)
    }).pipe(
      catchError(this.handleError)
    );
  }

  get authUrl(): string {
    return this.authApiUrl;
  }

  get productsUrl(): string {
    return this.productsApiUrl;
  }

  get ordersUrl(): string {
    return this.ordersApiUrl;
  }

  get paymentsUrl(): string {
    return this.paymentsApiUrl;
  }

  private handleError = (error: HttpErrorResponse): Observable<never> => {
    let errorMessage = 'Ocurrió un error desconocido';
    
    // Manejar errores de parsing JSON
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else if (error.error instanceof ProgressEvent || error.status === 0) {
      // Error de red, CORS o conexión
      const isCorsError = error.message?.includes('CORS') || 
                         error.message?.includes('Access-Control') ||
                         (error.status === 0 && !this.isDevelopment);
      
      if (isCorsError) {
        errorMessage = 'Error de CORS: El servidor no permite requests desde este origen. Verifica la configuración de CORS en tu API Gateway.';
      } else {
        errorMessage = 'Error de conexión. Verifica tu conexión a internet.';
      }
    } else {
      // Error del servidor
      if (error.status === 404) {
        errorMessage = 'Recurso no encontrado. Verifica la URL del endpoint.';
      } else if (error.status === 401) {
        errorMessage = 'No autorizado. Por favor, inicia sesión.';
      } else if (error.status === 403) {
        errorMessage = 'Acceso denegado. No tienes permisos para esta acción.';
      } else if (error.status >= 500) {
        errorMessage = 'Error del servidor. Por favor, intenta más tarde.';
      } else {
        // Intentar extraer el mensaje de error del cuerpo de la respuesta
        const body = error.error;
        if (typeof body === 'string') {
          try {
            const parsed = JSON.parse(body);
            errorMessage = parsed.message || parsed.error || errorMessage;
          } catch {
            errorMessage = body || errorMessage;
          }
        } else if (body && typeof body === 'object') {
          errorMessage = body.message || body.error || body.errorMessage || errorMessage;
        } else {
          errorMessage = error.message || `Error Code: ${error.status}`;
        }
      }
    }
    
    console.error('API Error:', {
      status: error.status,
      statusText: error.statusText,
      url: error.url,
      error: error.error,
      message: errorMessage,
      isDevelopment: this.isDevelopment
    });
    
    return throwError(() => new Error(errorMessage));
  };
}

