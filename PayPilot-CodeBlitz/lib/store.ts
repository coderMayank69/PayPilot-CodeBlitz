// PayPilot In-Memory Data Store (for prototype)
// In production, this would be replaced with a database

import { Client, Invoice, BuyerPromise, InvoiceEvent, InvoiceItem, InvoiceStatus } from './types';

// Generate unique IDs
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

// Generate invoice number
export function generateInvoiceNumber(): string {
  const prefix = 'INV';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

// Sample clients
const sampleClients: Client[] = [
  {
    id: 'client-1',
    name: 'Rahul Sharma',
    email: 'rahul@sharma.co',
    phone: '+91 98765 43210',
    businessName: 'Sharma Electronics',
    overdueRatio: 0.3,
    totalInvoices: 10,
    paidOnTime: 7,
    createdAt: new Date('2024-01-15'),
  },
  {
    id: 'client-2',
    name: 'Priya Patel',
    email: 'priya@pateltraders.com',
    phone: '+91 87654 32109',
    businessName: 'Patel Traders',
    overdueRatio: 0.1,
    totalInvoices: 8,
    paidOnTime: 7,
    createdAt: new Date('2024-02-20'),
  },
  {
    id: 'client-3',
    name: 'Amit Kumar',
    email: 'amit@kumarservices.in',
    phone: '+91 76543 21098',
    businessName: 'Kumar Services',
    overdueRatio: 0.5,
    totalInvoices: 12,
    paidOnTime: 6,
    createdAt: new Date('2024-03-10'),
  },
];

// Sample invoices
const sampleInvoices: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-001',
    clientId: 'client-1',
    items: [
      { id: 'item-1', description: 'Web Development Services', quantity: 1, rate: 50000, amount: 50000 },
      { id: 'item-2', description: 'UI/UX Design', quantity: 1, rate: 25000, amount: 25000 },
    ],
    subtotal: 75000,
    tax: 13500,
    total: 88500,
    amountPaid: 0,
    dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    sentAt: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000),
    status: 'overdue',
    riskScore: 'high',
    events: [
      { id: 'ev-1', type: 'created', timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000) },
      { id: 'ev-2', type: 'sent', timestamp: new Date(Date.now() - 19 * 24 * 60 * 60 * 1000) },
      { id: 'ev-3', type: 'viewed', timestamp: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000) },
      { id: 'ev-4', type: 'overdue', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    ],
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-002',
    clientId: 'client-2',
    items: [
      { id: 'item-3', description: 'Monthly Retainer', quantity: 1, rate: 30000, amount: 30000 },
    ],
    subtotal: 30000,
    tax: 5400,
    total: 35400,
    amountPaid: 35400,
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    sentAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
    paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    status: 'paid',
    riskScore: 'low',
    events: [
      { id: 'ev-5', type: 'created', timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000) },
      { id: 'ev-6', type: 'sent', timestamp: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) },
      { id: 'ev-7', type: 'viewed', timestamp: new Date(Date.now() - 13 * 24 * 60 * 60 * 1000) },
      { id: 'ev-8', type: 'paid', timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
    ],
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-003',
    clientId: 'client-3',
    items: [
      { id: 'item-4', description: 'Consulting Services', quantity: 10, rate: 5000, amount: 50000 },
      { id: 'item-5', description: 'Travel Expenses', quantity: 1, rate: 8000, amount: 8000 },
    ],
    subtotal: 58000,
    tax: 10440,
    total: 68440,
    amountPaid: 20000,
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    sentAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000),
    status: 'partial',
    riskScore: 'medium',
    events: [
      { id: 'ev-9', type: 'created', timestamp: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      { id: 'ev-10', type: 'sent', timestamp: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000) },
      { id: 'ev-11', type: 'viewed', timestamp: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000) },
      { id: 'ev-12', type: 'partial_payment', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), metadata: { amount: 20000 } },
    ],
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-004',
    clientId: 'client-1',
    items: [
      { id: 'item-6', description: 'Mobile App Development', quantity: 1, rate: 150000, amount: 150000 },
    ],
    subtotal: 150000,
    tax: 27000,
    total: 177000,
    amountPaid: 0,
    dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    sentAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    status: 'sent',
    riskScore: 'medium',
    events: [
      { id: 'ev-13', type: 'created', timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { id: 'ev-14', type: 'sent', timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) },
    ],
  },
];

const samplePromises: BuyerPromise[] = [
  {
    id: 'promise-1',
    invoiceId: 'inv-3',
    type: 'split',
    splitPlan: { installments: 3, amountPerInstallment: 16147 },
    status: 'approved',
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    message: 'Can we split this into 3 monthly payments?',
  },
];

// In-memory store
let clients: Client[] = [...sampleClients];
let invoices: Invoice[] = [...sampleInvoices];
let promises: BuyerPromise[] = [...samplePromises];

// Client operations
export function getClients(): Client[] {
  return clients;
}

export function getClient(id: string): Client | undefined {
  return clients.find(c => c.id === id);
}

export function addClient(client: Omit<Client, 'id' | 'createdAt' | 'overdueRatio' | 'totalInvoices' | 'paidOnTime'>): Client {
  const newClient: Client = {
    ...client,
    id: generateId(),
    createdAt: new Date(),
    overdueRatio: 0,
    totalInvoices: 0,
    paidOnTime: 0,
  };
  clients.push(newClient);
  return newClient;
}

export function updateClient(id: string, data: Partial<Client>): Client | undefined {
  const index = clients.findIndex(c => c.id === id);
  if (index === -1) return undefined;
  clients[index] = { ...clients[index], ...data };
  return clients[index];
}

export function deleteClient(id: string): boolean {
  const index = clients.findIndex(c => c.id === id);
  if (index === -1) return false;
  clients.splice(index, 1);
  return true;
}

// Invoice operations
export function getInvoices(): Invoice[] {
  return invoices;
}

export function getInvoice(id: string): Invoice | undefined {
  return invoices.find(i => i.id === id);
}

export function getInvoicesByClient(clientId: string): Invoice[] {
  return invoices.filter(i => i.clientId === clientId);
}

export function addInvoice(invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt' | 'events' | 'riskScore'>): Invoice {
  const newInvoice: Invoice = {
    ...invoice,
    id: generateId(),
    invoiceNumber: generateInvoiceNumber(),
    createdAt: new Date(),
    riskScore: 'low',
    events: [
      { id: generateId(), type: 'created', timestamp: new Date() },
    ],
  };
  invoices.push(newInvoice);
  return newInvoice;
}

export function updateInvoice(id: string, data: Partial<Invoice>): Invoice | undefined {
  const index = invoices.findIndex(i => i.id === id);
  if (index === -1) return undefined;
  invoices[index] = { ...invoices[index], ...data };
  return invoices[index];
}

export function addInvoiceEvent(invoiceId: string, event: Omit<InvoiceEvent, 'id' | 'timestamp'>): Invoice | undefined {
  const invoice = getInvoice(invoiceId);
  if (!invoice) return undefined;
  
  const newEvent: InvoiceEvent = {
    ...event,
    id: generateId(),
    timestamp: new Date(),
  };
  
  invoice.events.push(newEvent);
  return invoice;
}

export function deleteInvoice(id: string): boolean {
  const index = invoices.findIndex(i => i.id === id);
  if (index === -1) return false;
  invoices.splice(index, 1);
  return true;
}

// Promise operations
export function getPromises(): BuyerPromise[] {
  return promises;
}

export function getPromisesByInvoice(invoiceId: string): BuyerPromise[] {
  return promises.filter(p => p.invoiceId === invoiceId);
}

export function addPromise(promise: Omit<BuyerPromise, 'id' | 'createdAt' | 'status'>): BuyerPromise {
  const newPromise: BuyerPromise = {
    ...promise,
    id: generateId(),
    createdAt: new Date(),
    status: 'pending',
  };
  promises.push(newPromise);
  return newPromise;
}

export function updatePromiseStatus(id: string, status: BuyerPromise['status']): BuyerPromise | undefined {
  const index = promises.findIndex(p => p.id === id);
  if (index === -1) return undefined;
  promises[index].status = status;
  return promises[index];
}

// Dashboard stats
export function getDashboardStats(): {
  totalReceivables: number;
  totalPaid: number;
  totalOverdue: number;
  invoiceCount: number;
  paidCount: number;
  overdueCount: number;
  pendingCount: number;
  collectionRate: number;
} {
  const allInvoices = getInvoices();
  
  const totalReceivables = allInvoices.reduce((sum, inv) => sum + (inv.total - inv.amountPaid), 0);
  const totalPaid = allInvoices.reduce((sum, inv) => sum + inv.amountPaid, 0);
  const overdueInvoices = allInvoices.filter(inv => inv.status === 'overdue');
  const totalOverdue = overdueInvoices.reduce((sum, inv) => sum + (inv.total - inv.amountPaid), 0);
  
  const paidCount = allInvoices.filter(inv => inv.status === 'paid').length;
  const overdueCount = overdueInvoices.length;
  const pendingCount = allInvoices.filter(inv => ['sent', 'viewed', 'partial'].includes(inv.status)).length;
  
  const completedInvoices = allInvoices.filter(inv => inv.status === 'paid' || inv.status === 'overdue');
  const collectionRate = completedInvoices.length > 0 
    ? (paidCount / completedInvoices.length) * 100 
    : 100;
  
  return {
    totalReceivables,
    totalPaid,
    totalOverdue,
    invoiceCount: allInvoices.length,
    paidCount,
    overdueCount,
    pendingCount,
    collectionRate,
  };
}
