import { CreditCard, ShoppingBag, Utensils } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { mockCreditCards } from "@/data/mock-data";

export default function Cards() {
  const currentInvoices = [
    {
      id: "1",
      cardName: "Nubank Mastercard",
      period: "Fatura Nov/2024",
      amount: 1850.00,
      dueDate: "Vence em 3 dias",
      usagePercentage: 74,
      cardId: "1"
    },
    {
      id: "2",
      cardName: "Itaú Visa Platinum",
      period: "Fatura Nov/2024",
      amount: 1200.00,
      dueDate: "Vence em 13 dias",
      usagePercentage: 24,
      cardId: "2"
    }
  ];

  const recentCardTransactions = [
    {
      id: "1",
      description: "Amazon Brasil",
      amount: -89.90,
      date: "Hoje",
      card: "Nubank"
    },
    {
      id: "2",
      description: "iFood",
      amount: -45.90,
      date: "Ontem",
      card: "Itaú"
    }
  ];

  const getCardGradient = (bank: string) => {
    switch (bank) {
      case "Nubank":
        return "bg-gradient-to-br from-primary to-primary/80";
      case "Itaú":
        return "bg-gradient-to-br from-info to-info/80";
      case "Santander":
        return "bg-gradient-to-br from-danger to-danger/80";
      default:
        return "bg-gradient-to-br from-primary to-primary/80";
    }
  };

  const getTransactionIcon = (description: string) => {
    if (description.includes("Amazon") || description.includes("Magazine")) return ShoppingBag;
    if (description.includes("iFood") || description.includes("Restaurant")) return Utensils;
    return ShoppingBag;
  };

  return (
    <div className="page-content space-y-6">
      {/* Credit Cards */}
      <div className="space-y-4">
        {mockCreditCards.map((card) => (
          <div 
            key={card.id}
            className={`relative ${getCardGradient(card.bank)} rounded-2xl p-6 text-white overflow-hidden`}
            data-testid={`credit-card-${card.id}`}
          >
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-sm opacity-80">{card.bank}</p>
                <p className="text-lg font-bold">{card.name}</p>
              </div>
              <div className="w-12 h-8 bg-white/20 rounded flex items-center justify-center">
                <CreditCard className="w-6 h-6" />
              </div>
            </div>
            <div className="mb-4">
              <p className="text-xs opacity-60">Número do Cartão</p>
              <p className="text-lg font-mono tracking-wider">**** **** **** {card.lastFourDigits}</p>
            </div>
            <div className="flex justify-between">
              <div>
                <p className="text-xs opacity-60">Limite Disponível</p>
                <p className="font-bold" data-testid={`card-available-limit-${card.id}`}>
                  R$ {parseFloat(card.availableLimit).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-xs opacity-60">Vencimento</p>
                <p className="font-bold">Todo dia {card.dueDay}</p>
              </div>
            </div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
          </div>
        ))}
      </div>

      {/* Current Invoices */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Faturas Atuais</h3>
          <div className="space-y-4">
            {currentInvoices.map((invoice) => (
              <div key={invoice.id} className="p-4 bg-secondary rounded-lg" data-testid={`invoice-${invoice.id}`}>
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <p className="font-medium">{invoice.cardName}</p>
                    <p className="text-xs text-muted-foreground">{invoice.period}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg" data-testid={`invoice-amount-${invoice.id}`}>
                      R$ {invoice.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    <p className={`text-xs ${invoice.dueDate.includes('3 dias') ? 'text-danger' : 'text-warning'}`}>
                      {invoice.dueDate}
                    </p>
                  </div>
                </div>
                <Progress value={invoice.usagePercentage} className="mb-2" />
                <p className="text-xs text-muted-foreground">
                  {invoice.usagePercentage}% do limite utilizado
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Card Transactions */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Transações Recentes no Cartão</h3>
          <div className="space-y-3">
            {recentCardTransactions.map((transaction) => {
              const Icon = getTransactionIcon(transaction.description);
              return (
                <div 
                  key={transaction.id} 
                  className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                  data-testid={`card-transaction-${transaction.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-danger/20 rounded-full flex items-center justify-center">
                      <Icon className="w-5 h-5 text-danger" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.date} • {transaction.card}
                      </p>
                    </div>
                  </div>
                  <p className="font-semibold text-danger" data-testid={`card-transaction-amount-${transaction.id}`}>
                    R$ {Math.abs(transaction.amount).toFixed(2)}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
