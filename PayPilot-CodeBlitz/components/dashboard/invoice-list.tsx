'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Invoice, Client, RiskLevel, InvoiceStatus } from '@/lib/types';
import { MoreHorizontal, Eye, Send, Bell, CheckCircle, ExternalLink } from 'lucide-react';

interface InvoiceListProps {
  invoices: Invoice[];
  clients: Client[];
  onViewInvoice: (invoice: Invoice) => void;
  onSendReminder: (invoice: Invoice) => void;
  onMarkPaid: (invoice: Invoice) => void;
  onOpenPublicPage: (invoice: Invoice) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(date));
}

function getStatusBadge(status: InvoiceStatus) {
  const variants: Record<InvoiceStatus, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    draft: { variant: 'secondary', label: 'Draft' },
    sent: { variant: 'outline', label: 'Sent' },
    viewed: { variant: 'outline', label: 'Viewed' },
    paid: { variant: 'default', label: 'Paid' },
    overdue: { variant: 'destructive', label: 'Overdue' },
    partial: { variant: 'secondary', label: 'Partial' },
  };
  
  const config = variants[status];
  return (
    <Badge variant={config.variant} className={status === 'paid' ? 'bg-success text-success-foreground' : ''}>
      {config.label}
    </Badge>
  );
}

function getRiskBadge(risk: RiskLevel) {
  const colors: Record<RiskLevel, string> = {
    low: 'bg-success/10 text-success border-success/20',
    medium: 'bg-warning/10 text-warning-foreground border-warning/20',
    high: 'bg-destructive/10 text-destructive border-destructive/20',
  };
  
  return (
    <Badge variant="outline" className={colors[risk]}>
      {risk.charAt(0).toUpperCase() + risk.slice(1)} Risk
    </Badge>
  );
}

function getDaysLabel(dueDate: Date): string {
  const now = new Date();
  const due = new Date(dueDate);
  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) {
    return `${Math.abs(diffDays)}d overdue`;
  } else if (diffDays === 0) {
    return 'Due today';
  } else {
    return `${diffDays}d left`;
  }
}

export function InvoiceList({ 
  invoices, 
  clients, 
  onViewInvoice, 
  onSendReminder, 
  onMarkPaid,
  onOpenPublicPage,
}: InvoiceListProps) {
  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    return client?.name || 'Unknown Client';
  };

  const sortedInvoices = [...invoices].sort((a, b) => {
    // Prioritize overdue, then by due date
    if (a.status === 'overdue' && b.status !== 'overdue') return -1;
    if (b.status === 'overdue' && a.status !== 'overdue') return 1;
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invoices</CardTitle>
        <CardDescription>
          Manage and track all your invoices in one place
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedInvoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">
                  {invoice.invoiceNumber}
                </TableCell>
                <TableCell>{getClientName(invoice.clientId)}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-medium">{formatCurrency(invoice.total)}</span>
                    {invoice.amountPaid > 0 && invoice.amountPaid < invoice.total && (
                      <span className="text-xs text-muted-foreground">
                        Paid: {formatCurrency(invoice.amountPaid)}
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span>{formatDate(invoice.dueDate)}</span>
                    <span className={`text-xs ${
                      invoice.status === 'overdue' ? 'text-destructive' : 
                      invoice.status === 'paid' ? 'text-success' : 'text-muted-foreground'
                    }`}>
                      {invoice.status === 'paid' ? 'Completed' : getDaysLabel(invoice.dueDate)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(invoice.status)}</TableCell>
                <TableCell>{getRiskBadge(invoice.riskScore)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onViewInvoice(invoice)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onOpenPublicPage(invoice)}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        Open Invoice Link
                      </DropdownMenuItem>
                      {invoice.status !== 'paid' && (
                        <>
                          <DropdownMenuItem onClick={() => onSendReminder(invoice)}>
                            <Bell className="mr-2 h-4 w-4" />
                            Send Reminder
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onMarkPaid(invoice)}>
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Mark as Paid
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
