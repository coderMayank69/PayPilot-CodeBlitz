'use client';

import { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { Header } from '@/components/dashboard/header';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { InvoiceList } from '@/components/dashboard/invoice-list';
import { InvoiceDetail } from '@/components/dashboard/invoice-detail';
import { CreateInvoiceDialog } from '@/components/dashboard/create-invoice-dialog';
import { ClientManager } from '@/components/dashboard/client-manager';
import { QuickActions } from '@/components/dashboard/quick-actions';
import { Invoice, Client, InvoiceItem } from '@/lib/types';
import { 
  getClients, 
  getInvoices, 
  getDashboardStats,
  addClient,
  addInvoice,
  updateInvoice,
  addInvoiceEvent,
  getClient,
} from '@/lib/store';
import { calculateRiskScore } from '@/lib/risk-engine';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'invoices' | 'clients'>('dashboard');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [stats, setStats] = useState(getDashboardStats());
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailSheet, setShowDetailSheet] = useState(false);

  // Load data
  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setInvoices(getInvoices());
    setClients(getClients());
    setStats(getDashboardStats());
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setSelectedClient(getClient(invoice.clientId) || null);
    setShowDetailSheet(true);
  };

  const handleSendReminder = (invoice: Invoice, message?: string) => {
    // Add reminder event
    addInvoiceEvent(invoice.id, {
      type: 'reminder_sent',
      message: message || 'Reminder sent',
    });
    
    // Update risk score
    const client = getClient(invoice.clientId);
    if (client) {
      const newRisk = calculateRiskScore(invoice, client);
      updateInvoice(invoice.id, { riskScore: newRisk });
    }
    
    refreshData();
    
    // Show toast with WhatsApp link simulation
    toast.success('Reminder prepared!', {
      description: 'Message copied. Opening WhatsApp...',
      action: {
        label: 'Open WhatsApp',
        onClick: () => {
          const client = getClient(invoice.clientId);
          if (client) {
            const phone = client.phone.replace(/\s/g, '').replace('+', '');
            const encodedMessage = encodeURIComponent(message || 'Payment reminder');
            window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
          }
        },
      },
    });
  };

  const handleMarkPaid = (invoice: Invoice) => {
    // Update invoice status
    updateInvoice(invoice.id, {
      status: 'paid',
      amountPaid: invoice.total,
      paidAt: new Date(),
      riskScore: 'low',
    });
    
    // Add paid event
    addInvoiceEvent(invoice.id, {
      type: 'paid',
      message: 'Payment received',
      metadata: { amount: invoice.total },
    });
    
    refreshData();
    setShowDetailSheet(false);
    toast.success('Invoice marked as paid!');
  };

  const handleOpenPublicPage = (invoice: Invoice) => {
    window.open(`/invoice/${invoice.id}`, '_blank');
  };

  const handleCreateInvoice = (data: {
    clientId: string;
    items: InvoiceItem[];
    dueDate: Date;
    notes?: string;
  }) => {
    const subtotal = data.items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.18;
    const total = subtotal + tax;

    const newInvoice = addInvoice({
      clientId: data.clientId,
      items: data.items,
      subtotal,
      tax,
      total,
      amountPaid: 0,
      dueDate: data.dueDate,
      status: 'draft',
      notes: data.notes,
    });

    refreshData();
    toast.success('Invoice created!', {
      description: `Invoice ${newInvoice.invoiceNumber} is ready to send.`,
    });
  };

  const handleAddClient = (clientData: Omit<Client, 'id' | 'createdAt' | 'overdueRatio' | 'totalInvoices' | 'paidOnTime'>) => {
    addClient(clientData);
    refreshData();
    toast.success('Client added!');
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors position="top-right" />
      
      <Header
        onCreateInvoice={() => setShowCreateDialog(true)}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="container mx-auto px-4 py-6 space-y-6">
        {activeTab === 'dashboard' && (
          <>
            <div>
              <h1 className="text-2xl font-bold text-balance">Welcome back</h1>
              <p className="text-muted-foreground">
                Here&apos;s an overview of your invoices and collections
              </p>
            </div>
            
            <StatsCards stats={stats} />

            <QuickActions
              invoices={invoices}
              clients={clients}
              onViewInvoice={handleViewInvoice}
              onSendReminder={(inv) => handleSendReminder(inv)}
            />
            
            <InvoiceList
              invoices={invoices}
              clients={clients}
              onViewInvoice={handleViewInvoice}
              onSendReminder={(inv) => handleSendReminder(inv)}
              onMarkPaid={handleMarkPaid}
              onOpenPublicPage={handleOpenPublicPage}
            />
          </>
        )}

        {activeTab === 'invoices' && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold">Invoices</h1>
                <p className="text-muted-foreground">
                  Manage and track all your invoices
                </p>
              </div>
            </div>
            
            <InvoiceList
              invoices={invoices}
              clients={clients}
              onViewInvoice={handleViewInvoice}
              onSendReminder={(inv) => handleSendReminder(inv)}
              onMarkPaid={handleMarkPaid}
              onOpenPublicPage={handleOpenPublicPage}
            />
          </>
        )}

        {activeTab === 'clients' && (
          <>
            <div>
              <h1 className="text-2xl font-bold">Clients</h1>
              <p className="text-muted-foreground">
                Manage your client relationships
              </p>
            </div>
            
            <ClientManager
              clients={clients}
              onAddClient={handleAddClient}
            />
          </>
        )}
      </main>

      <InvoiceDetail
        invoice={selectedInvoice}
        client={selectedClient}
        open={showDetailSheet}
        onClose={() => setShowDetailSheet(false)}
        onSendReminder={handleSendReminder}
        onMarkPaid={handleMarkPaid}
      />

      <CreateInvoiceDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        clients={clients}
        onCreateInvoice={handleCreateInvoice}
      />
    </div>
  );
}
