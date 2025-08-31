import { Plus, CreditCard, Receipt, PiggyBank, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useUI } from "@/contexts/ui-context";
import { useState } from 'react';

export default function FloatingActionButton() {
  const { toast } = useToast();
  const { openModal } = useUI();
  const [isExpanded, setIsExpanded] = useState(false);

  const quickActions = [
    {
      id: 'transaction',
      icon: Plus,
      label: 'Transação',
      color: 'bg-primary',
      action: () => openModal('transaction', null, 'create')
    },
    {
      id: 'bill',
      icon: Receipt,
      label: 'Conta',
      color: 'bg-warning',
      action: () => openModal('bill', null, 'create')
    },
    {
      id: 'card',
      icon: CreditCard,
      label: 'Cartão',
      color: 'bg-info',
      action: () => openModal('card', null, 'create')
    },
    {
      id: 'goal',
      icon: Target,
      label: 'Meta',
      color: 'bg-success',
      action: () => {
        toast({
          title: "Metas",
          description: "Funcionalidade em desenvolvimento",
        });
      }
    }
  ];

  const handleMainAction = () => {
    setIsExpanded(!isExpanded);
  };

  const handleQuickAction = (action: () => void) => {
    action();
    setIsExpanded(false);
  };

  return (
    <div className="fixed bottom-24 right-4 flex flex-col-reverse items-end space-y-reverse space-y-3 z-50">
      {/* Ações rápidas */}
      {isExpanded && (
        <div className="flex flex-col-reverse space-y-reverse space-y-3 animate-in slide-in-from-bottom-2 fade-in duration-200">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <div key={action.id} className="flex items-center space-x-3" style={{ animationDelay: `${index * 50}ms` }}>
                <span className="text-sm font-medium bg-background/95 backdrop-blur-sm px-3 py-1 rounded-full border shadow-sm">
                  {action.label}
                </span>
                <Button
                  size="sm"
                  className={`w-12 h-12 rounded-full shadow-lg ${action.color} hover:scale-105 transition-all`}
                  onClick={() => handleQuickAction(action.action)}
                  data-testid={`fab-${action.id}`}
                >
                  <Icon className="w-5 h-5" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Botão principal */}
      <Button
        className={`floating-action-button w-14 h-14 rounded-full shadow-xl transition-all duration-200 ${
          isExpanded ? 'rotate-45 scale-110' : 'hover:scale-105'
        }`}
        onClick={handleMainAction}
        data-testid="fab-main"
      >
        <Plus className="w-6 h-6 text-primary-foreground" />
      </Button>
    </div>
  );
}
