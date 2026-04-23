'use client';

import { Button } from '@/components/ui/button';
import { Plus, FileText, Users, LayoutDashboard } from 'lucide-react';

interface HeaderProps {
  onCreateInvoice: () => void;
  activeTab: 'dashboard' | 'invoices' | 'clients';
  onTabChange: (tab: 'dashboard' | 'invoices' | 'clients') => void;
}

export function Header({ onCreateInvoice, activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">PayPilot</span>
            </div>
            
            <nav className="hidden md:flex items-center gap-1">
              <Button
                variant={activeTab === 'dashboard' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => onTabChange('dashboard')}
              >
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant={activeTab === 'invoices' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => onTabChange('invoices')}
              >
                <FileText className="h-4 w-4 mr-2" />
                Invoices
              </Button>
              <Button
                variant={activeTab === 'clients' ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => onTabChange('clients')}
              >
                <Users className="h-4 w-4 mr-2" />
                Clients
              </Button>
            </nav>
          </div>

          <Button onClick={onCreateInvoice}>
            <Plus className="h-4 w-4 mr-2" />
            New Invoice
          </Button>
        </div>
      </div>
    </header>
  );
}
