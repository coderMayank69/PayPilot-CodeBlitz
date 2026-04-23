// PayPilot Core Types

export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'overdue' | 'partial';
export type RiskLevel = 'low' | 'medium' | 'high';
export type EventType = 
  | 'created' 
  | 'sent' 
  | 'viewed' 
  | 'reminder_sent' 
  | 'paid' 
  | 'partial_payment'
  | 'extension_requested'
  | 'split_requested'
  | 'overdue';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  businessName?: string;
  overdueRatio: number; // 0-1, percentage of overdue invoices
  totalInvoices: number;
  paidOnTime: number;
  createdAt: Date;
}

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  items: InvoiceItem[];
  subtotal: number;
  tax: number;
  total: number;
  amountPaid: number;
  dueDate: Date;
  createdAt: Date;
  sentAt?: Date;
  paidAt?: Date;
  status: InvoiceStatus;
  riskScore: RiskLevel;
  notes?: string;
  events: InvoiceEvent[];
}

export interface InvoiceEvent {
  id: string;
  type: EventType;
  timestamp: Date;
  message?: string;
  metadata?: Record<string, unknown>;
}

export interface BuyerPromise {
  id: string;
  invoiceId: string;
  type: 'extension' | 'split';
  newDueDate?: Date;
  splitPlan?: {
    installments: number;
    amountPerInstallment: number;
  };
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  message?: string;
}

export interface DashboardStats {
  totalReceivables: number;
  totalPaid: number;
  totalOverdue: number;
  invoiceCount: number;
  paidCount: number;
  overdueCount: number;
  collectionRate: number;
}

export interface NextAction {
  type: 'wait' | 'remind' | 'escalate' | 'follow_up';
  message: string;
  priority: 'low' | 'medium' | 'high';
}
