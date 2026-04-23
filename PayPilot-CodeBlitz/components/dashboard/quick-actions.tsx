'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Invoice, Client } from '@/lib/types';
import { getNextAction } from '@/lib/risk-engine';
import { Bell, AlertTriangle, Clock, ArrowRight } from 'lucide-react';

interface QuickActionsProps {
  invoices: Invoice[];
  clients: Client[];
  onViewInvoice: (invoice: Invoice) => void;
  onSendReminder: (invoice: Invoice) => void;
}

export function QuickActions({ invoices, clients, onViewInvoice, onSendReminder }: QuickActionsProps) {
  // Get invoices that need action
  const actionableInvoices = invoices
    .filter(inv => inv.status !== 'paid' && inv.status !== 'draft')
    .map(inv => {
      const client = clients.find(c => c.id === inv.clientId);
      if (!client) return null;
      const action = getNextAction(inv, client);
      return { invoice: inv, client, action };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .filter(item => item.action.type !== 'wait')
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.action.priority] - priorityOrder[b.action.priority];
    })
    .slice(0, 3);

  if (actionableInvoices.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Actions Needed
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {actionableInvoices.map(({ invoice, client, action }) => (
            <div 
              key={invoice.id}
              className={`p-4 rounded-lg border flex items-center justify-between gap-4 ${
                action.priority === 'high' ? 'bg-destructive/5 border-destructive/20' :
                action.priority === 'medium' ? 'bg-warning/5 border-warning/20' :
                'bg-muted'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className={`p-2 rounded-full flex-shrink-0 ${
                  action.priority === 'high' ? 'bg-destructive/10 text-destructive' :
                  action.priority === 'medium' ? 'bg-warning/10 text-warning-foreground' :
                  'bg-muted text-muted-foreground'
                }`}>
                  {action.type === 'escalate' ? <AlertTriangle className="h-4 w-4" /> :
                   action.type === 'remind' ? <Bell className="h-4 w-4" /> :
                   <Clock className="h-4 w-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium">{invoice.invoiceNumber}</span>
                    <span className="text-sm text-muted-foreground">•</span>
                    <span className="text-sm text-muted-foreground truncate">{client.name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                    {action.message}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant={action.priority === 'high' ? 'destructive' : 'secondary'}>
                  {action.priority}
                </Badge>
                <Button 
                  size="sm" 
                  variant={action.priority === 'high' ? 'default' : 'outline'}
                  onClick={() => {
                    if (action.type === 'remind' || action.type === 'escalate' || action.type === 'follow_up') {
                      onSendReminder(invoice);
                    } else {
                      onViewInvoice(invoice);
                    }
                  }}
                >
                  {action.type === 'remind' || action.type === 'escalate' ? 'Send' : 'View'}
                  <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
