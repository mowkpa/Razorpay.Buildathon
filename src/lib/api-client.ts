/**
 * 10.14: RecoverAI Frontend-to-Backend API Client
 * Connects the Next.js UI directly to the FastAPI + PostgreSQL backend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

export interface BackendDashboardSummary {
  total_records: number;
  total_failed_amount: number;
  total_recovered_amount: number;
  total_ptp_amount: number;
  recovery_rate_percent: number;
  recovered_count: number;
  retrying_count: number;
  ptp_count: number;
  escalated_count: number;
  blocked_count: number;
  waiting_approval_count: number;
}

export class RecoverAIClient {
  private static async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': 'recoverai_live_key_2026',
        ...options?.headers,
      },
    });

    if (!res.ok) {
      const errorBody = await res.text();
      throw new Error(`API Request Error [${res.status}]: ${errorBody}`);
    }

    return res.json();
  }

  // 10.3: Transactions API
  public static async getTransactions(status?: string) {
    const query = status ? `?status=${status}` : '';
    return this.request<any[]>(`/transactions${query}`);
  }

  public static async getTransaction(id: string) {
    return this.request<any>(`/transactions/${id}`);
  }

  public static async createTransaction(payload: {
    amount: number;
    currency?: string;
    rail?: string;
    failure_reason?: string;
    customer_id: number;
    id?: string;
  }) {
    return this.request<any>('/transactions', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // 10.4: Policy Evaluation API
  public static async evaluatePolicy(payload: {
    transaction_id: string;
    recommended_action?: string;
    recovery_probability?: number;
    confidence?: number;
  }) {
    return this.request<any>('/policies/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // 10.5: AI Diagnostics API
  public static async analyzeTransaction(transactionId: string) {
    return this.request<any>('/ai/analyze', {
      method: 'POST',
      body: JSON.stringify({ transaction_id: transactionId }),
    });
  }

  // 10.6 & 10.7: Recovery Outreach API
  public static async startRecovery(transactionId: string, overrideChannel?: string) {
    return this.request<any>('/recovery/start', {
      method: 'POST',
      body: JSON.stringify({
        transaction_id: transactionId,
        override_channel: overrideChannel,
      }),
    });
  }

  // 10.8: Customer Response & Intent API
  public static async sendCustomerResponse(transactionId: string, message: string) {
    return this.request<any>('/recovery/respond', {
      method: 'POST',
      body: JSON.stringify({
        transaction_id: transactionId,
        message,
      }),
    });
  }

  // 10.10: Payment Verification API
  public static async verifyPayment(transactionId: string, paymentId?: string, simulateNotFound?: boolean) {
    return this.request<any>('/payments/verify', {
      method: 'POST',
      body: JSON.stringify({
        transaction_id: transactionId,
        payment_id: paymentId,
        simulate_not_found: simulateNotFound,
      }),
    });
  }

  // 10.12: Audit Timeline API
  public static async getAuditTrail(transactionId: string) {
    return this.request<any[]>(`/transactions/${transactionId}/audit`);
  }

  // 10.13: Dashboard Summary API
  public static async getDashboardSummary(): Promise<BackendDashboardSummary> {
    return this.request<BackendDashboardSummary>('/dashboard/summary');
  }
}
