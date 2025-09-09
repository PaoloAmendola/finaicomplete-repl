import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { X, DollarSign, Minus, Target, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";
import TransactionForm from "./forms/transaction-form";

interface QuickActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: "receita" | "despesa" | "meta" | "cartao";
}

export default function QuickActionsModal({ 
  isOpen, 
  onClose, 
  defaultTab = "despesa" 
}: QuickActionsModalProps) {
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Reset tab when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  const tabs = [
    {
      id: "receita",
      label: "Receita",
      icon: DollarSign,
      color: "bg-success text-black hover:bg-success/90",
      borderColor: "border-success"
    },
    {
      id: "despesa", 
      label: "Despesa",
      icon: Minus,
      color: "bg-danger text-white hover:bg-danger/90",
      borderColor: "border-danger"
    },
    {
      id: "meta",
      label: "Meta",
      icon: Target,
      color: "bg-info text-white hover:bg-info/90", 
      borderColor: "border-info"
    },
    {
      id: "cartao",
      label: "Cartão",
      icon: CreditCard,
      color: "bg-warning text-black hover:bg-warning/90",
      borderColor: "border-warning"
    }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="w-full h-full sm:max-w-2xl sm:max-h-[90vh] p-0 gap-0 bg-background border-0 rounded-none sm:rounded-lg overflow-hidden"
        data-testid="quick-actions-modal"
        aria-describedby="quick-actions-description"
      >
        {/* Header */}
        <DialogHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-xl font-bold">Ações Rápidas</DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
            data-testid="close-modal"
          >
            <X className="w-5 h-5" />
          </Button>
        </DialogHeader>
        
        {/* Hidden description for accessibility */}
        <p id="quick-actions-description" className="sr-only">
          Modal para criar rapidamente receitas, despesas, metas ou cartões de crédito
        </p>

        {/* Tabs Navigation */}
        <div className="px-4 pb-4">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "receita" | "despesa" | "meta" | "cartao")} className="w-full">
            <TabsList className="grid w-full grid-cols-4 gap-2 bg-transparent p-0 h-auto">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 min-h-[64px] rounded-lg border-2 transition-all duration-200",
                      "data-[state=active]:scale-105 data-[state=active]:shadow-lg",
                      isActive ? `${tab.color} ${tab.borderColor}` : "bg-muted border-muted-foreground/20 hover:bg-muted/80"
                    )}
                    data-testid={`tab-${tab.id}`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs font-medium">{tab.label}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {/* Tab Content */}
            <div className="mt-4 max-h-[calc(100vh-200px)] sm:max-h-[60vh] overflow-y-auto">
              <TabsContent value="receita" className="mt-0">
                <TransactionForm 
                  type="receita" 
                  onSuccess={onClose}
                  onCancel={onClose}
                />
              </TabsContent>

              <TabsContent value="despesa" className="mt-0">
                <TransactionForm 
                  type="despesa" 
                  onSuccess={onClose}
                  onCancel={onClose}
                />
              </TabsContent>

              <TabsContent value="meta" className="mt-0">
                <div className="p-4 text-center">
                  <Target className="w-12 h-12 text-info mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Formulário de Meta</h3>
                  <p className="text-muted-foreground mb-4">Em breve você poderá criar metas financeiras aqui</p>
                  <Button onClick={onClose} className="bg-info hover:bg-info/90 text-white">
                    Voltar
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="cartao" className="mt-0">
                <div className="p-4 text-center">
                  <CreditCard className="w-12 h-12 text-warning mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Formulário de Cartão</h3>
                  <p className="text-muted-foreground mb-4">Em breve você poderá adicionar cartões aqui</p>
                  <Button onClick={onClose} className="bg-warning hover:bg-warning/90 text-black">
                    Voltar
                  </Button>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}