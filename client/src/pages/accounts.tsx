import { Building, PiggyBank, Zap, Wifi, CheckCircle, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockAccounts, mockBills, mockRecurringExpenses } from "@/data/mock-data";
import { useLocation } from "wouter";

export default function Accounts() {
  const [, setLocation] = useLocation();
  const getAccountIcon = (type: string) => {
    if (type === "savings") return PiggyBank;
    return Building;
  };

  const getBillIcon = (category: string) => {
    if (category === "Utilities") return Zap;
    if (category.includes("Internet")) return Wifi;
    return CheckCircle;
  };

  const getBillStatusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-success/20 text-success";
      case "overdue": return "bg-danger/20 text-danger";
      default: return "bg-warning/20 text-warning";
    }
  };

  const getBillStatusText = (bill: any) => {
    if (bill.status === "paid") return "Pago";
    if (bill.status === "overdue") return "Vencido";
    
    const daysUntilDue = Math.ceil((new Date(bill.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilDue <= 3) return `Vence em ${daysUntilDue} dias`;
    return `Vence em ${daysUntilDue} dias`;
  };

  const pendingBills = mockBills.filter(bill => bill.status === "pending").length;

  return (
    <div className="page-content space-y-6">
      {/* Accounts Overview */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Minhas Contas</h3>
          <div className="space-y-3">
            {mockAccounts.map((account) => {
              const Icon = getAccountIcon(account.type);
              return (
                <div 
                  key={account.id} 
                  className="flex items-center justify-between p-4 bg-secondary rounded-lg touch-target"
                  data-testid={`account-${account.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-success/20 rounded-full flex items-center justify-center">
                      <Icon className="w-5 h-5 text-success" />
                    </div>
                    <div>
                      <p className="font-medium">{account.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {account.accountNumber && `${account.bank} • ${account.accountNumber}`}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-success" data-testid={`account-balance-${account.id}`}>
                      R$ {parseFloat(account.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {account.type === "savings" ? "Rendimento: +0,5%" : "Disponível"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Bills to Pay */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Contas a Pagar</h3>
            <div className="flex items-center space-x-2">
              <Badge variant="destructive" data-testid="pending-bills-count">
                {pendingBills} vencendo
              </Badge>
              <Button 
                variant="link" 
                className="text-primary text-sm font-medium"
                onClick={() => setLocation('/bills')}
                data-testid="button-view-all-bills"
              >
                Ver todas
              </Button>
            </div>
          </div>
          <div className="space-y-3">
            {mockBills.map((bill) => {
              const Icon = getBillIcon(bill.category);
              return (
                <div 
                  key={bill.id} 
                  className="flex items-center justify-between p-4 bg-secondary rounded-lg touch-target"
                  data-testid={`bill-${bill.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-warning/20 rounded-full flex items-center justify-center">
                      <Icon className="w-5 h-5 text-warning" />
                    </div>
                    <div>
                      <p className="font-medium">{bill.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {bill.status === "paid" 
                          ? `Pago em: ${new Date(bill.dueDate).toLocaleDateString('pt-BR')}`
                          : `Vencimento: ${new Date(bill.dueDate).toLocaleDateString('pt-BR')}`
                        }
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-warning" data-testid={`bill-amount-${bill.id}`}>
                      R$ {parseFloat(bill.amount).toFixed(2)}
                    </p>
                    <Badge 
                      className={getBillStatusColor(bill.status)}
                      data-testid={`bill-status-${bill.id}`}
                    >
                      {getBillStatusText(bill)}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recurring Expenses */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Gastos Recorrentes</h3>
          <div className="space-y-3">
            {mockRecurringExpenses.map((expense) => (
              <div 
                key={expense.id} 
                className="flex items-center justify-between p-3 bg-secondary rounded-lg"
                data-testid={`recurring-expense-${expense.id}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <Repeat className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{expense.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {expense.frequency === "monthly" ? "Mensal" : expense.frequency} • {new Date(expense.nextDueDate).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-sm" data-testid={`recurring-expense-amount-${expense.id}`}>
                  R$ {parseFloat(expense.amount).toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
