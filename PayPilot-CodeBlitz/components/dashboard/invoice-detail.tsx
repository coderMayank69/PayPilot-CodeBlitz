'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { 
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Invoice, Client, NextAction } from '@/lib/types';
import { getNextAction, generateReminderMessage } from '@/lib/risk-engine';
import { InvoiceTimeline } from './invoice-timeline';
import { 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Bell, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight,
  MessageSquare,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface InvoiceDetailProps {
  invoice: Invoice | null;
  client: Client | null;
  open: boolean;
  onClose: () => void;
  onSendReminder: (invoice: Invoice, message: string) => void;
  onMarkPaid: (invoice: Invoice) => void;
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
    month: 'long',
    year: 'numeric',
  }).format(new Date(date));
}

function getActionIcon(type: NextAction['type']) {
  switch (type) {
    case 'wait': return <Clock className="h-5 w-5" />;
    case 'remind': return <Bell className="h-5 w-5" />;
    case 'escalate': return <AlertTriangle className="h-5 w-5" />;
    case 'follow_up': return <MessageSquare className="h-5 w-5" />;
  }
}

function getActionColor(priority: NextAction['priority']) {
  switch (priority) {
    case 'low': return 'bg-muted text-muted-foreground';
    case 'medium': return 'bg-warning/10 text-warning-foreground border-warning/20';
    case 'high': return 'bg-destructive/10 text-destructive border-destructive/20';
  }
}

export function InvoiceDetail({ 
  invoice, 
  client, 
  open, 
  onClose,
  onSendReminder,
  onMarkPaid,
}: InvoiceDetailProps) {
  const [showReminderPreview, setShowReminderPreview] = useState(false);
  
  if (!invoice || !client) return null;
  
  const nextAction = getNextAction(invoice, client);
  const reminderMessage = generateReminderMessage(invoice, client);
  const invoiceLink = `${typeof window !== 'undefined' ? window.location.origin : ''}/invoice/${invoice.id}`;
  
  const copyLink = () => {
    navigator.clipboard.writeText(invoiceLink);
    toast.success('Invoice link copied to clipboard');
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            Invoice {invoice.invoiceNumber}
            <Badge variant={invoice.status === 'paid' ? 'default' : invoice.status === 'overdue' ? 'destructive' : 'secondary'}
              className={invoice.status === 'paid' ? 'bg-success text-success-foreground' : ''}>
              {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
            </Badge>
          </SheetTitle>
          <SheetDescription>
            Created on {formatDate(invoice.createdAt)}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Client Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Client Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span>{client.name}</span>
                {client.businessName && (
                  <span className="text-muted-foreground">({client.businessName})</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span>{client.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{client.phone}</span>
              </div>
              <div className="pt-2 flex items-center gap-2">
                <Badge variant="outline" className={
                  client.overdueRatio > 0.3 ? 'border-destructive/50 text-destructive' :
                  client.overdueRatio > 0.1 ? 'border-warning/50 text-warning-foreground' :
                  'border-success/50 text-success'
                }>
                  {((1 - client.overdueRatio) * 100).toFixed(0)}% on-time
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {client.paidOnTime}/{client.totalInvoices} paid on time
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Invoice Items */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Invoice Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {invoice.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.description} x{item.quantity}
                    </span>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (18% GST)</span>
                  <span>{formatCurrency(invoice.tax)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
                {invoice.amountPaid > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-success">
                      <span>Paid</span>
                      <span>-{formatCurrency(invoice.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Balance Due</span>
                      <span className="text-destructive">{formatCurrency(invoice.total - invoice.amountPaid)}</span>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Next Best Action */}
          {invoice.status !== 'paid' && (
            <Card className={getActionColor(nextAction.priority)}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  {getActionIcon(nextAction.type)}
                  Suggested Action
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{nextAction.message}</p>
                {(nextAction.type === 'remind' || nextAction.type === 'escalate' || nextAction.type === 'follow_up') && (
                  <Button 
                    className="mt-3 w-full" 
                    size="sm"
                    onClick={() => setShowReminderPreview(true)}
                  >
                    <Bell className="mr-2 h-4 w-4" />
                    Preview & Send Reminder
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Reminder Preview */}
          {showReminderPreview && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Reminder Message
                </CardTitle>
                <CardDescription>
                  Adaptive message based on payment status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted p-3 rounded-lg text-sm whitespace-pre-wrap">
                  {reminderMessage}
                </div>
                <div className="flex gap-2 mt-3">
                  <Button 
                    className="flex-1" 
                    onClick={() => {
                      onSendReminder(invoice, reminderMessage);
                      setShowReminderPreview(false);
                    }}
                  >
                    Send via WhatsApp
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(reminderMessage);
                      toast.success('Message copied to clipboard');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Activity Timeline */}
          <InvoiceTimeline events={invoice.events} />

          {/* Invoice Link */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Share Invoice</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <code className="flex-1 p-2 bg-muted rounded text-xs truncate">
                  {invoiceLink}
                </code>
                <Button variant="outline" size="icon" onClick={copyLink}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" asChild>
                  <a href={`/invoice/${invoice.id}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {invoice.status !== 'paid' && (
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => onSendReminder(invoice, reminderMessage)}
              >
                <Bell className="mr-2 h-4 w-4" />
                Send Reminder
              </Button>
              <Button 
                className="flex-1 bg-success hover:bg-success/90 text-success-foreground"
                onClick={() => onMarkPaid(invoice)}
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Mark as Paid
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
