import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import ExpenseChart from "@/components/charts/expense-chart";
import ProjectionChart from "@/components/charts/projection-chart";
import { mockFinancialGoals } from "@/data/mock-data";

export default function Planning() {
  const { toast } = useToast();
  const [monthlyIncome, setMonthlyIncome] = useState(8500);
  const [savingsRate, setSavingsRate] = useState([30]);

  const handleAddNewGoal = () => {
    toast({
      title: "Nova Meta",
      description: "Funcionalidade em desenvolvimento",
    });
  };

  const budgetForExpenses = monthlyIncome * (1 - savingsRate[0] / 100);
  const savingsAmount = monthlyIncome * (savingsRate[0] / 100);

  return (
    <div className="p-4 space-y-6">
      {/* Financial Overview */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Resumo Financeiro</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-secondary rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-success">R$ 8.500</p>
              <p className="text-xs text-muted-foreground">Receita Mensal</p>
            </div>
            <div className="bg-secondary rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-danger">R$ 5.653</p>
              <p className="text-xs text-muted-foreground">Gastos Mensais</p>
            </div>
            <div className="bg-secondary rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-primary">R$ 2.847</p>
              <p className="text-xs text-muted-foreground">Sobra Mensal</p>
            </div>
            <div className="bg-secondary rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-info">33%</p>
              <p className="text-xs text-muted-foreground">Taxa de Poupança</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Expense Categories Chart */}
      <ExpenseChart />

      {/* Financial Goals */}
      <Card>
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Metas Financeiras</h3>
            <Button 
              variant="link" 
              className="text-primary text-sm font-medium"
              onClick={handleAddNewGoal}
              data-testid="button-add-new-goal"
            >
              + Nova Meta
            </Button>
          </div>
          <div className="space-y-4">
            {mockFinancialGoals.slice(0, 2).map((goal) => {
              const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
              const remaining = parseFloat(goal.targetAmount) - parseFloat(goal.currentAmount);
              const monthsLeft = goal.deadline ? 
                Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)) : 0;
              const recommendedMonthly = monthsLeft > 0 ? remaining / monthsLeft : 0;

              return (
                <div key={goal.id} className="p-4 bg-secondary rounded-lg" data-testid={`goal-${goal.id}`}>
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <p className="font-medium">{goal.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Meta: {goal.deadline ? new Date(goal.deadline).toLocaleDateString('pt-BR') : 'Sem prazo'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{Math.round(progress)}%</p>
                      <p className="text-xs text-muted-foreground">
                        {monthsLeft > 0 ? `${monthsLeft} meses restantes` : 'Prazo indefinido'}
                      </p>
                    </div>
                  </div>
                  <Progress value={progress} className="mb-3" />
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">
                      Atual: <span className="text-foreground font-medium">
                        R$ {parseFloat(goal.currentAmount).toLocaleString('pt-BR')}
                      </span>
                    </span>
                    <span className="text-muted-foreground">
                      Meta: <span className="text-foreground font-medium">
                        R$ {parseFloat(goal.targetAmount).toLocaleString('pt-BR')}
                      </span>
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Faltam: R$ {remaining.toLocaleString('pt-BR')}</span>
                    <span>R$ {recommendedMonthly.toFixed(0)}/mês recomendado</span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 12-Month Projection */}
      <ProjectionChart />

      {/* Budget Simulator */}
      <Card>
        <CardContent className="p-4">
          <h3 className="text-lg font-semibold mb-4">Simulador de Orçamento</h3>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">
                Receita Mensal
              </label>
              <Input
                type="number"
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                className="w-full"
                data-testid="input-monthly-income"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">
                Meta de Economia (%)
              </label>
              <Slider
                value={savingsRate}
                onValueChange={setSavingsRate}
                min={10}
                max={50}
                step={1}
                className="w-full"
                data-testid="slider-savings-rate"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>10%</span>
                <span className="font-medium text-primary">
                  {savingsRate[0]}% (R$ {savingsAmount.toLocaleString('pt-BR')})
                </span>
                <span>50%</span>
              </div>
            </div>
            <div className="bg-secondary rounded-lg p-3">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm">Orçamento para Gastos</span>
                <span className="font-bold text-lg" data-testid="budget-for-expenses">
                  R$ {budgetForExpenses.toLocaleString('pt-BR')}
                </span>
              </div>
              <Progress value={70} className="mb-1" />
              <p className="text-xs text-muted-foreground">
                70% dentro do orçamento recomendado
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
