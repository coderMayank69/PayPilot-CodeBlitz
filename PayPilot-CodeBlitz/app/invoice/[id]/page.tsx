'use client';

import { useState, useEffect, use } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Invoice, Client, InvoiceStatus } from '@/lib/types';
import { getInvoice, getClient, addInvoiceEvent, addPromise, updateInvoice } from '@/lib/store';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  Calendar, 
  CreditCard,
  MessageSquare,
  AlertTriangle,
  IndianRupee,
  SplitSquareHorizontal,
  CalendarPlus
} from 'lucide-react';
import { Toaster, toast } from 'sonner';
import Script from 'next/script';

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  close: () => void;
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

function getStatusInfo(status: InvoiceStatus) {
  const info: Record<InvoiceStatus, { label: string; color: string; icon: React.ReactNode }> = {
    draft: { label: 'Draft', color: 'bg-secondary text-secondary-foreground', icon: <FileText className="h-4 w-4" /> },
    sent: { label: 'Awaiting Payment', color: 'bg-primary/10 text-primary', icon: <Clock className="h-4 w-4" /> },
    viewed: { label: 'Viewed', color: 'bg-primary/10 text-primary', icon: <Clock className="h-4 w-4" /> },
    paid: { label: 'Paid', color: 'bg-success text-success-foreground', icon: <CheckCircle className="h-4 w-4" /> },
    overdue: { label: 'Overdue', color: 'bg-destructive text-destructive-foreground', icon: <AlertTriangle className="h-4 w-4" /> },
    partial: { label: 'Partially Paid', color: 'bg-warning text-warning-foreground', icon: <IndianRupee className="h-4 w-4" /> },
  };
  return info[status];
}

export default function PublicInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNegotiateDialog, setShowNegotiateDialog] = useState(false);
  const [negotiateType, setNegotiateType] = useState<'extension' | 'split'>('extension');
  const [extensionDate, setExtensionDate] = useState('');
  const [splitInstallments, setSplitInstallments] = useState(2);
  const [negotiateMessage, setNegotiateMessage] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  useEffect(() => {
    const inv = getInvoice(resolvedParams.id);
    if (inv) {
      setInvoice(inv);
      setClient(getClient(inv.clientId) || null);
      
      // Mark as viewed if not already
      if (inv.status === 'sent') {
        addInvoiceEvent(inv.id, { type: 'viewed' });
        updateInvoice(inv.id, { status: 'viewed' });
      }
    }
    setLoading(false);
  }, [resolvedParams.id]);

  const handlePayNow = async () => {
    if (!invoice || paymentLoading) return;
    
    setPaymentLoading(true);
    
    try {
      // Create order
      const response = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: invoice.total - invoice.amountPaid,
          currency: 'INR',
          invoiceId: invoice.id,
          notes: {
            invoiceNumber: invoice.invoiceNumber,
            clientName: client?.name || 'Unknown',
          },
        }),
      });

      const orderData = await response.json();

      if (!response.ok) {
        throw new Error(orderData.error || 'Failed to create order');
      }

      // Open Razorpay checkout
      const options: RazorpayOptions = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'PayPilot',
        description: `Invoice ${invoice.invoiceNumber}`,
        order_id: orderData.orderId,
        handler: async (response: RazorpayResponse) => {
          // Verify payment
          const verifyResponse = await fetch('/api/razorpay/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              invoiceId: invoice.id,
            }),
          });

          const verifyData = await verifyResponse.json();

          if (verifyData.verified) {
            // Update local state
            updateInvoice(invoice.id, {
              status: 'paid',
              amountPaid: invoice.total,
              paidAt: new Date(),
              riskScore: 'low',
            });
            
            addInvoiceEvent(invoice.id, {
              type: 'paid',
              message: 'Payment received via Razorpay',
              metadata: { 
                paymentId: response.razorpay_payment_id,
                amount: invoice.total - invoice.amountPaid,
              },
            });

            // Refresh invoice data
            const refreshedInvoice = getInvoice(resolvedParams.id);
            if (refreshedInvoice) {
              setInvoice(refreshedInvoice);
            }

            toast.success('Payment successful!', {
              description: 'Thank you for your payment.',
            });
          } else {
            toast.error('Payment verification failed', {
              description: 'Please contact support.',
            });
          }
        },
        prefill: {
          name: client?.name || '',
          email: client?.email || '',
          contact: client?.phone || '',
        },
        theme: {
          color: '#6366f1',
        },
        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed', {
        description: error instanceof Error ? error.message : 'Please try again.',
      });
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleSubmitNegotiation = () => {
    if (!invoice) return;

    if (negotiateType === 'extension') {
      addPromise({
        invoiceId: invoice.id,
        type: 'extension',
        newDueDate: new Date(extensionDate),
        message: negotiateMessage,
      });
      
      addInvoiceEvent(invoice.id, {
        type: 'extension_requested',
        message: `Extension requested to ${formatDate(new Date(extensionDate))}`,
        metadata: { newDate: extensionDate, message: negotiateMessage },
      });
    } else {
      const amountPerInstallment = Math.ceil((invoice.total - invoice.amountPaid) / splitInstallments);
      
      addPromise({
        invoiceId: invoice.id,
        type: 'split',
        splitPlan: {
          installments: splitInstallments,
          amountPerInstallment,
        },
        message: negotiateMessage,
      });
      
      addInvoiceEvent(invoice.id, {
        type: 'split_requested',
        message: `Split payment requested: ${splitInstallments} installments of ${formatCurrency(amountPerInstallment)}`,
        metadata: { installments: splitInstallments, amountPerInstallment, message: negotiateMessage },
      });
    }

    setShowNegotiateDialog(false);
    toast.success('Request submitted!', {
      description: 'The seller will review your request and get back to you.',
    });
    
    // Refresh invoice data
    const refreshedInvoice = getInvoice(resolvedParams.id);
    if (refreshedInvoice) {
      setInvoice(refreshedInvoice);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground">Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle>Invoice Not Found</CardTitle>
            <CardDescription>
              This invoice link may be invalid or has expired.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const statusInfo = getStatusInfo(invoice.status);
  const balanceDue = invoice.total - invoice.amountPaid;
  const isOverdue = invoice.status === 'overdue';
  const isPaid = invoice.status === 'paid';

  return (
    <div className="min-h-screen bg-background">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Toaster richColors position="top-center" />
      
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">PayPilot</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Status Banner */}
          {isOverdue && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
              <div>
                <p className="font-medium text-destructive">This invoice is overdue</p>
                <p className="text-sm text-muted-foreground">
                  Please process the payment as soon as possible to avoid any issues.
                </p>
              </div>
            </div>
          )}

          {isPaid && (
            <div className="bg-success/10 border border-success/20 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-success flex-shrink-0" />
              <div>
                <p className="font-medium text-success">Payment Received</p>
                <p className="text-sm text-muted-foreground">
                  Thank you for your payment on {invoice.paidAt ? formatDate(invoice.paidAt) : 'recently'}.
                </p>
              </div>
            </div>
          )}

          {/* Invoice Card */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl">Invoice {invoice.invoiceNumber}</CardTitle>
                  <CardDescription className="mt-1">
                    Issued on {formatDate(invoice.createdAt)}
                  </CardDescription>
                </div>
                <Badge className={statusInfo.color}>
                  {statusInfo.icon}
                  <span className="ml-1">{statusInfo.label}</span>
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Due Date */}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Due Date:</span>
                <span className={`font-medium ${isOverdue ? 'text-destructive' : ''}`}>
                  {formatDate(invoice.dueDate)}
                </span>
              </div>

              <Separator />

              {/* Items */}
              <div className="space-y-3">
                <h3 className="font-medium">Items</h3>
                {invoice.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div>
                      <span>{item.description}</span>
                      <span className="text-muted-foreground"> x{item.quantity}</span>
                    </div>
                    <span>{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>

              <Separator />

              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (18% GST)</span>
                  <span>{formatCurrency(invoice.tax)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span>{formatCurrency(invoice.total)}</span>
                </div>
                {invoice.amountPaid > 0 && (
                  <>
                    <div className="flex justify-between text-sm text-success">
                      <span>Amount Paid</span>
                      <span>-{formatCurrency(invoice.amountPaid)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-xl pt-2">
                      <span>Balance Due</span>
                      <span className={isOverdue ? 'text-destructive' : ''}>
                        {formatCurrency(balanceDue)}
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Notes */}
              {invoice.notes && (
                <>
                  <Separator />
                  <div>
                    <h3 className="font-medium mb-2">Notes</h3>
                    <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                  </div>
                </>
              )}
            </CardContent>

            {!isPaid && (
              <CardFooter className="flex flex-col gap-3">
                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={handlePayNow}
                  disabled={paymentLoading}
                >
                  {paymentLoading ? (
                    <>
                      <div className="mr-2 h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay {formatCurrency(balanceDue)} Now
                    </>
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setShowNegotiateDialog(true)}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Request Extension or Split Payment
                </Button>
              </CardFooter>
            )}
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Questions?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                If you have any questions about this invoice, please contact the seller directly.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Negotiate Dialog */}
      <Dialog open={showNegotiateDialog} onOpenChange={setShowNegotiateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Payment Flexibility</DialogTitle>
            <DialogDescription>
              Choose an option below. The seller will review your request.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <RadioGroup value={negotiateType} onValueChange={(v) => setNegotiateType(v as 'extension' | 'split')}>
              <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="extension" id="extension" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="extension" className="cursor-pointer flex items-center gap-2">
                    <CalendarPlus className="h-4 w-4" />
                    Request Extension
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Request more time to make the full payment
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3 p-3 rounded-lg border hover:bg-muted/50 cursor-pointer">
                <RadioGroupItem value="split" id="split" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="split" className="cursor-pointer flex items-center gap-2">
                    <SplitSquareHorizontal className="h-4 w-4" />
                    Split Payment
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    Pay in multiple installments
                  </p>
                </div>
              </div>
            </RadioGroup>

            {negotiateType === 'extension' && (
              <div className="space-y-2">
                <Label htmlFor="extensionDate">Requested New Due Date</Label>
                <Input
                  id="extensionDate"
                  type="date"
                  value={extensionDate}
                  onChange={(e) => setExtensionDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
            )}

            {negotiateType === 'split' && (
              <div className="space-y-2">
                <Label htmlFor="installments">Number of Installments</Label>
                <div className="flex items-center gap-4">
                  <Input
                    id="installments"
                    type="number"
                    min={2}
                    max={6}
                    value={splitInstallments}
                    onChange={(e) => setSplitInstallments(parseInt(e.target.value) || 2)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">
                    = {formatCurrency(Math.ceil(balanceDue / splitInstallments))} each
                  </span>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="message">Message (Optional)</Label>
              <Textarea
                id="message"
                placeholder="Add any additional context or explanation..."
                value={negotiateMessage}
                onChange={(e) => setNegotiateMessage(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNegotiateDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitNegotiation}
              disabled={negotiateType === 'extension' && !extensionDate}
            >
              Submit Request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
