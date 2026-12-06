import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  Budget, Category, Dashboard, Page, Report, Transaction, TransactionRequest, TransactionType,
} from './models';
import { API_URL } from './utils';

/** Every call to the backend (other than login and profile) goes through here. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  categories(type?: TransactionType) {
    return this.http.get<Category[]>(`${API_URL}/categories`, { params: this.params({ type }) });
  }
  saveCategory(id: number | null, body: { name: string; type: TransactionType }) {
    return id
      ? this.http.put<Category>(`${API_URL}/categories/${id}`, body)
      : this.http.post<Category>(`${API_URL}/categories`, body);
  }
  deleteCategory(id: number, reassignTo?: number) {
    return this.http.delete<void>(`${API_URL}/categories/${id}`, { params: this.params({ reassignTo }) });
  }

  history(filters: Record<string, unknown>) {
    return this.http.get<Page<Transaction>>(`${API_URL}/transactions`, { params: this.params(filters) });
  }
  saveTransaction(type: TransactionType, id: number | null, body: TransactionRequest) {
    const url = this.typeUrl(type);
    return id ? this.http.put<Transaction>(`${url}/${id}`, body) : this.http.post<Transaction>(url, body);
  }
  deleteTransaction(type: TransactionType, id: number) {
    return this.http.delete<void>(`${this.typeUrl(type)}/${id}`);
  }

  budgets(month: string) {
    return this.http.get<Budget[]>(`${API_URL}/budgets`, { params: { month } });
  }
  saveBudget(id: number | null, body: { categoryId: number | null; amount: number; month: string }) {
    return id
      ? this.http.put<Budget>(`${API_URL}/budgets/${id}`, body)
      : this.http.post<Budget>(`${API_URL}/budgets`, body);
  }
  deleteBudget(id: number) {
    return this.http.delete<void>(`${API_URL}/budgets/${id}`);
  }

  dashboard(month: string) {
    return this.http.get<Dashboard>(`${API_URL}/dashboard`, { params: { month } });
  }
  report(kind: 'monthly' | 'yearly' | 'range', params: Record<string, unknown>) {
    return this.http.get<Report>(`${API_URL}/reports/${kind}`, { params: this.params(params) });
  }

  private typeUrl(type: TransactionType) {
    return `${API_URL}/${type === 'INCOME' ? 'incomes' : 'expenses'}`;
  }

  /** Leaves out empty filters so they are not sent in the query string. */
  private params(values: Record<string, unknown>): HttpParams {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return params;
  }
}
