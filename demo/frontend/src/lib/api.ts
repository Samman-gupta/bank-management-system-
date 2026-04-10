const API_BASE = import.meta.env.VITE_API_URL || "/api";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers = new Headers(options?.headers);
  if (options?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    headers,
    ...options,
  });
  const text = await res.text();
  if (!res.ok) {
    let message = `API error: ${res.status}`;
    if (text) {
      try {
        const data = JSON.parse(text) as { message?: string; error?: string };
        message = data.message || data.error || message;
      } catch {
        message = text;
      }
    }
    throw new ApiError(res.status, message);
  }
  return text ? JSON.parse(text) : ({} as T);
}

// Types
export interface Customer {
  id?: number;
  name: string;
  dob: string;
  address: string;
  phone: string;
  aadhaar: string;
  pan: string;
  kycVerified: boolean;
}

export interface Account {
  id?: number;
  accountNumber: string;
  type: string;
  balance: number;
  active: boolean;
  customer: Customer;
}

export interface Loan {
  id?: number;
  amount: number;
  interestRate: number;
  tenure: number;
  status: string;
  customer: Customer;
}

export interface LoanApplicationRequest {
  amount: number;
  interestRate: number;
  tenure: number;
  customerReference: string;
}

export interface Transaction {
  id?: number;
  type: string;
  amount: number;
  date: string;
  account: Account;
}

// Customer API
export const customerApi = {
  getAll: () => request<Customer[]>("/customers"),
  create: (c: Customer) =>
    request<Customer>("/customers", {
      method: "POST",
      body: JSON.stringify(c),
      headers: { "Content-Type": "application/json" },
    }),
  delete: (id: number) => request<void>(`/customers/${id}`, { method: "DELETE" }),
};

// Account API
export const accountApi = {
  getAll: () => request<Account[]>("/accounts"),
  create: (customerId: number, type: string) =>
    request<Account>(`/accounts?customerId=${customerId}&type=${type}`, { method: "POST" }),
  delete: (id: number) => request<void>(`/accounts/${id}`, { method: "DELETE" }),
};

// Transaction API
export const transactionApi = {
  getAll: () => request<Transaction[]>("/transactions"),
  delete: (id: number) => request<void>(`/transactions/${id}`, { method: "DELETE" }),
  deposit: (account: string, amt: number) =>
    request<void>(`/transactions/deposit?account=${encodeURIComponent(account)}&amt=${amt}`, { method: "POST" }),
  withdraw: (account: string, amt: number) =>
    request<void>(`/transactions/withdraw?account=${encodeURIComponent(account)}&amt=${amt}`, { method: "POST" }),
  transfer: (fromAccount: string, toAccount: string, amt: number) =>
    request<void>(
      `/transactions/transfer?fromAccount=${encodeURIComponent(fromAccount)}&toAccount=${encodeURIComponent(toAccount)}&amt=${amt}`,
      { method: "POST" }
    ),
};

// Loan API
export const loanApi = {
  getAll: () => request<Loan[]>("/loans"),
  apply: (loan: LoanApplicationRequest) =>
    request<Loan>("/loans", {
      method: "POST",
      body: JSON.stringify(loan),
      headers: { "Content-Type": "application/json" },
    }),
  approve: (id: number) => request<Loan>(`/loans/approve/${id}`, { method: "POST" }),
};
