// PayPilot Risk Engine
// Rule-based AI engine for calculating invoice risk and suggesting next actions

import { Invoice, Client, RiskLevel, NextAction } from './types';

interface RiskFactors {
  daysPastDue: number;
  daysUntilDue: number;
  clientOverdueRatio: number;
  invoiceAmount: number;
  daysSinceLastActivity: number;
  hasPartialPayment: boolean;
}

// Calculate risk score based on multiple factors
export function calculateRiskScore(invoice: Invoice, client: Client): RiskLevel {
  const now = new Date();
  const dueDate = new Date(invoice.dueDate);
  const daysPastDue = Math.max(0, Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24)));
  const daysUntilDue = Math.max(0, Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  
  // Get last activity
  const lastEvent = invoice.events[invoice.events.length - 1];
  const daysSinceLastActivity = lastEvent 
    ? Math.floor((now.getTime() - new Date(lastEvent.timestamp).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const factors: RiskFactors = {
    daysPastDue,
    daysUntilDue,
    clientOverdueRatio: client.overdueRatio,
    invoiceAmount: invoice.total,
    daysSinceLastActivity,
    hasPartialPayment: invoice.amountPaid > 0 && invoice.amountPaid < invoice.total,
  };

  // Calculate risk score (0-100)
  let riskScore = 0;

  // Factor 1: Days past due (max 40 points)
  if (factors.daysPastDue > 0) {
    riskScore += Math.min(40, factors.daysPastDue * 4);
  }

  // Factor 2: Client history (max 25 points)
  riskScore += factors.clientOverdueRatio * 25;

  // Factor 3: Invoice amount (max 15 points) - larger amounts = higher risk
  if (factors.invoiceAmount > 100000) riskScore += 15;
  else if (factors.invoiceAmount > 50000) riskScore += 10;
  else if (factors.invoiceAmount > 20000) riskScore += 5;

  // Factor 4: Days of silence (max 20 points)
  if (factors.daysSinceLastActivity > 7) {
    riskScore += Math.min(20, (factors.daysSinceLastActivity - 7) * 2);
  }

  // Reduce risk if partial payment made
  if (factors.hasPartialPayment) {
    riskScore = Math.max(0, riskScore - 15);
  }

  // Map to risk level
  if (riskScore >= 50) return 'high';
  if (riskScore >= 25) return 'medium';
  return 'low';
}

// Get next best action based on invoice state and risk
export function getNextAction(invoice: Invoice, client: Client): NextAction {
  const now = new Date();
  const dueDate = new Date(invoice.dueDate);
  const daysPastDue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysUntilDue = Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  // Get last reminder
  const lastReminder = invoice.events.filter(e => e.type === 'reminder_sent').pop();
  const daysSinceLastReminder = lastReminder 
    ? Math.floor((now.getTime() - new Date(lastReminder.timestamp).getTime()) / (1000 * 60 * 60 * 24))
    : Infinity;

  // Already paid
  if (invoice.status === 'paid') {
    return {
      type: 'wait',
      message: 'Invoice is paid. No action needed.',
      priority: 'low',
    };
  }

  // High risk - escalate
  if (invoice.riskScore === 'high' && daysPastDue > 7) {
    return {
      type: 'escalate',
      message: `Overdue by ${daysPastDue} days. Consider calling ${client.name} directly or offering a payment plan.`,
      priority: 'high',
    };
  }

  // Past due - remind urgently
  if (daysPastDue > 0) {
    if (daysSinceLastReminder >= 3) {
      return {
        type: 'remind',
        message: `Payment is ${daysPastDue} days overdue. Send an urgent reminder now.`,
        priority: 'high',
      };
    }
    return {
      type: 'wait',
      message: `Wait 1-2 more days before sending another reminder. Last reminder was ${daysSinceLastReminder} days ago.`,
      priority: 'medium',
    };
  }

  // Due soon - gentle reminder
  if (daysUntilDue <= 3 && daysUntilDue > 0) {
    if (daysSinceLastReminder >= 2) {
      return {
        type: 'remind',
        message: `Payment is due in ${daysUntilDue} days. Send a friendly reminder.`,
        priority: 'medium',
      };
    }
    return {
      type: 'wait',
      message: 'A reminder was recently sent. Wait for the due date to approach.',
      priority: 'low',
    };
  }

  // Follow up on partial payment
  if (invoice.status === 'partial') {
    const remaining = invoice.total - invoice.amountPaid;
    return {
      type: 'follow_up',
      message: `Thank ${client.name} for the partial payment and remind about the remaining ${formatCurrency(remaining)}.`,
      priority: 'medium',
    };
  }

  // Not viewed yet
  if (invoice.status === 'sent' && !invoice.events.some(e => e.type === 'viewed')) {
    const daysSinceSent = invoice.sentAt 
      ? Math.floor((now.getTime() - new Date(invoice.sentAt).getTime()) / (1000 * 60 * 60 * 24))
      : 0;
    
    if (daysSinceSent >= 2) {
      return {
        type: 'remind',
        message: `Invoice was sent ${daysSinceSent} days ago but hasn&apos;t been viewed. Send a gentle nudge.`,
        priority: 'low',
      };
    }
  }

  // Default - wait
  return {
    type: 'wait',
    message: `Invoice is on track. Due in ${daysUntilDue} days.`,
    priority: 'low',
  };
}

// Generate adaptive reminder message based on risk and context
export function generateReminderMessage(invoice: Invoice, client: Client): string {
  const now = new Date();
  const dueDate = new Date(invoice.dueDate);
  const daysPastDue = Math.floor((now.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
  const daysUntilDue = Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const reminderCount = invoice.events.filter(e => e.type === 'reminder_sent').length;
  
  const amount = formatCurrency(invoice.total - invoice.amountPaid);
  const invoiceNum = invoice.invoiceNumber;

  // Escalating tone based on situation
  if (daysPastDue > 14) {
    return `Hi ${client.name}, this is an urgent follow-up regarding invoice ${invoiceNum} for ${amount}, which is now ${daysPastDue} days overdue. We need to resolve this immediately. Please contact us to discuss payment options.`;
  }
  
  if (daysPastDue > 7) {
    return `Hi ${client.name}, invoice ${invoiceNum} for ${amount} is ${daysPastDue} days past due. We kindly request immediate payment. If you're facing any difficulties, please let us know so we can work out a solution.`;
  }
  
  if (daysPastDue > 0) {
    return `Hi ${client.name}, this is a friendly reminder that invoice ${invoiceNum} for ${amount} was due ${daysPastDue} days ago. Please process the payment at your earliest convenience.`;
  }
  
  if (daysUntilDue <= 3) {
    return `Hi ${client.name}, just a quick reminder that invoice ${invoiceNum} for ${amount} is due in ${daysUntilDue} days. Thank you for your prompt attention!`;
  }
  
  if (invoice.status === 'partial') {
    return `Hi ${client.name}, thank you for your partial payment on invoice ${invoiceNum}! The remaining balance is ${amount}. Please complete the payment by the due date.`;
  }
  
  // First reminder
  if (reminderCount === 0) {
    return `Hi ${client.name}, this is a gentle reminder about invoice ${invoiceNum} for ${amount}, due on ${formatDate(dueDate)}. Please let us know if you have any questions!`;
  }
  
  return `Hi ${client.name}, following up on invoice ${invoiceNum} for ${amount}. Please process the payment when convenient. Thank you!`;
}

// Helper functions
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
    year: 'numeric',
  }).format(date);
}
