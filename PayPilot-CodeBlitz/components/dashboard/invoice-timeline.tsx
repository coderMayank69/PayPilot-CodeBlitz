'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { InvoiceEvent, EventType } from '@/lib/types';
import { 
  FileText, 
  Send, 
  Eye, 
  Bell, 
  CheckCircle, 
  IndianRupee,
  Calendar,
  SplitSquareHorizontal,
  AlertTriangle
} from 'lucide-react';

interface InvoiceTimelineProps {
  events: InvoiceEvent[];
}

function getEventIcon(type: EventType) {
  const icons: Record<EventType, React.ReactNode> = {
    created: <FileText className="h-4 w-4" />,
    sent: <Send className="h-4 w-4" />,
    viewed: <Eye className="h-4 w-4" />,
    reminder_sent: <Bell className="h-4 w-4" />,
    paid: <CheckCircle className="h-4 w-4" />,
    partial_payment: <IndianRupee className="h-4 w-4" />,
    extension_requested: <Calendar className="h-4 w-4" />,
    split_requested: <SplitSquareHorizontal className="h-4 w-4" />,
    overdue: <AlertTriangle className="h-4 w-4" />,
  };
  return icons[type];
}

function getEventColor(type: EventType) {
  const colors: Record<EventType, string> = {
    created: 'bg-muted text-muted-foreground',
    sent: 'bg-primary/10 text-primary',
    viewed: 'bg-primary/10 text-primary',
    reminder_sent: 'bg-warning/10 text-warning-foreground',
    paid: 'bg-success/10 text-success',
    partial_payment: 'bg-success/10 text-success',
    extension_requested: 'bg-muted text-muted-foreground',
    split_requested: 'bg-muted text-muted-foreground',
    overdue: 'bg-destructive/10 text-destructive',
  };
  return colors[type];
}

function getEventLabel(type: EventType) {
  const labels: Record<EventType, string> = {
    created: 'Invoice Created',
    sent: 'Invoice Sent',
    viewed: 'Invoice Viewed',
    reminder_sent: 'Reminder Sent',
    paid: 'Payment Received',
    partial_payment: 'Partial Payment',
    extension_requested: 'Extension Requested',
    split_requested: 'Split Payment Requested',
    overdue: 'Marked Overdue',
  };
  return labels[type];
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffMs = now.getTime() - then.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
  }).format(then);
}

export function InvoiceTimeline({ events }: InvoiceTimelineProps) {
  // Sort events by timestamp, newest first
  const sortedEvents = [...events].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Activity Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />

          <div className="space-y-4">
            {sortedEvents.map((event, index) => (
              <div key={event.id} className="relative flex items-start gap-4 pl-10">
                {/* Event icon */}
                <div className={`absolute left-0 h-8 w-8 rounded-full flex items-center justify-center ${getEventColor(event.type)}`}>
                  {getEventIcon(event.type)}
                </div>

                {/* Event content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm">{getEventLabel(event.type)}</p>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatTimeAgo(event.timestamp)}
                    </span>
                  </div>
                  {event.message && (
                    <p className="text-sm text-muted-foreground mt-0.5 truncate">
                      {event.message}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
