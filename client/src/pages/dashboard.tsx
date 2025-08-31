import { ArrowUpDown, CreditCard, TrendingUp, Target, ShoppingCart, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import MonthlyChart from "@/components/charts/monthly-chart";
import { mockTransactions, mockFinancialGoals } from "@/data/mock-data";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleQuickAction = (action: string) => {
    toast({
      title: `${action} selecionado`,
      description: "Funcionalidade em desenvolvimento",
    });
  };

  const recentTransactions = mockTransactions.slice(0, 3);

  const getTransactionIcon = (category: string) => {
    if (category.includes("Alimentação")) return ShoppingCart;
    if (category.includes("Transporte")) return Car;
    return TrendingUp;
  };

  const getTransactionColor = (type: string) => {
    return type === "income" ? "text-success" : "text-danger";
  };

  const getTransactionBgColor = (type: string) => {
    return type === "income" ? "bg-success/20" : "bg-danger/20";
  };

  return (
    <div className="p-4 space-y-6">
      {/* Balance Overview */}
      <Card className="balance-card">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Receitas (Novembro)</p>
              <p className="text-2xl font-bold text-success">R$ 8.500,00</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Gastos (Novembro)</p>
              <p className="text-2xl font-bold text-danger">R$ 5.652,68</p>
            </div>
          </div>
          <Progress value={66} className="mb-2" />
          <p className="text-xs text-muted-foreground">66% do orçamento utilizado</p>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3">
        <Button
          variant="ghost"
          className="flex flex-col items-center p-4 bg-card rounded-xl hover:bg-muted h-auto"
          onClick={() => handleQuickAction('transfer')}
          data-testid="quick-action-transfer"
        >
          <ArrowUpDown className="w-6 h-6 text-info mb-2" />
          <span className="text-xs text-center">Transferir</span>
        </Button>
        <Button
          variant="ghost"
          className="flex flex-col items-center p-4 bg-card rounded-xl hover:bg-muted h-auto"
          onClick={() => handleQuickAction('pay')}
          data-testid="quick-action-pay"
        >
          <CreditCard className="w-6 h-6 text-warning mb-2" />
          <span className="text-xs text-center">Pagar</span>
        </Button>
        <Button
          variant="ghost"
          className="flex flex-col items-center p-4 bg-card rounded-xl hover:bg-muted h-auto"
          onClick={() => handleQuickAction('invest')}
          data-testid="quick-action-invest"
        >
          <TrendingUp className="w-6 h-6 text-success mb-2" />
          <span className="text-xs text-center">Investir</span>
        </Button>
        <Button
          variant="ghost"
          className="flex flex-col items-center p-4 bg-card rounded-xl hover:bg-muted h-auto"
          onClick={() => handleQuickAction('goals')}
          data-testid="quick-action-goals"
        >
          <Target className="w-6 h-6 text-primary mb-2" />
          <span className="text-xs text-center">Metas</span>
        </Button>
      </div>

      {/* Monthly Chart */}
      <MonthlyChart />

      {/* Recent Transactions */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Transações Recentes</h3>
            <Button 
              variant="link" 
              className="text-primary text-sm font-medium"
              onClick={() => setLocation('/transactions')}
              data-testid="button-view-all-transactions"
            >
              Ver todas
            </Button>
          </div>
          <div className="space-y-3">
            {recentTransactions.map((transaction) => {
              const Icon = getTransactionIcon(transaction.category);
              return (
                <div 
                  key={transaction.id}
                  className="transaction-item flex items-center justify-between p-3 rounded-lg hover:bg-muted cursor-pointer"
                  data-testid={`transaction-item-${transaction.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${getTransactionBgColor(transaction.type)} rounded-full flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${getTransactionColor(transaction.type)}`} />
                    </div>
                    <div>
                      <p className="font-medium">{transaction.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(transaction.date).toLocaleString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${getTransactionColor(transaction.type)}`}>
                      {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                    </p>
                    <span className={`category-pill ${getTransactionBgColor(transaction.type)} ${getTransactionColor(transaction.type)}`}>
                      {transaction.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Goals Progress */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Metas Financeiras</h3>
          <div className="space-y-4">
            {mockFinancialGoals.slice(0, 2).map((goal) => {
              const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
              return (
                <div key={goal.id} className="p-3 bg-secondary rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <p className="font-medium">{goal.name}</p>
                    <p className="text-sm text-muted-foreground">{Math.round(progress)}%</p>
                  </div>
                  <Progress value={progress} className="mb-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>R$ {parseFloat(goal.currentAmount).toLocaleString('pt-BR')}</span>
                    <span>R$ {parseFloat(goal.targetAmount).toLocaleString('pt-BR')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
