import { useState } from "react";
import { Search, ShoppingCart, TrendingUp, Car, Coffee, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { mockTransactions } from "@/data/mock-data";

export default function Transactions() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filters = [
    { id: "all", label: "Todos" },
    { id: "income", label: "Receitas" },
    { id: "expense", label: "Despesas" },
    { id: "month", label: "Este mês" },
  ];

  const getTransactionIcon = (category: string) => {
    if (category.includes("Alimentação")) return ShoppingCart;
    if (category.includes("Transporte")) return Car;
    if (category.includes("Salário")) return TrendingUp;
    return Coffee;
  };

  const getTransactionColor = (type: string) => {
    return type === "income" ? "text-success" : "text-danger";
  };

  const getTransactionBgColor = (type: string) => {
    return type === "income" ? "bg-success/20" : "bg-danger/20";
  };

  const filteredTransactions = mockTransactions.filter((transaction) => {
    const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = selectedFilter === "all" || 
                         (selectedFilter === "income" && transaction.type === "income") ||
                         (selectedFilter === "expense" && transaction.type === "expense") ||
                         (selectedFilter === "month" && new Date(transaction.date).getMonth() === new Date().getMonth());
    return matchesSearch && matchesFilter;
  });

  const groupTransactionsByDate = (transactions: typeof mockTransactions) => {
    const groups: { [key: string]: typeof mockTransactions } = {};
    
    transactions.forEach((transaction) => {
      const date = new Date(transaction.date);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      let key;
      if (date.toDateString() === today.toDateString()) {
        key = "Hoje";
      } else if (date.toDateString() === yesterday.toDateString()) {
        key = "Ontem";
      } else {
        key = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      }
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(transaction);
    });
    
    return groups;
  };

  const groupedTransactions = groupTransactionsByDate(filteredTransactions);

  return (
    <div className="p-4 space-y-4">
      {/* Filters */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        {filters.map((filter) => (
          <Button
            key={filter.id}
            variant={selectedFilter === filter.id ? "default" : "secondary"}
            size="sm"
            onClick={() => setSelectedFilter(filter.id)}
            className="flex-shrink-0"
            data-testid={`filter-${filter.id}`}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Buscar transações..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          data-testid="input-search-transactions"
        />
      </div>

      {/* Transactions List */}
      <div className="space-y-4">
        {Object.entries(groupedTransactions).map(([date, transactions]) => (
          <div key={date}>
            <h4 className="text-sm font-semibold text-muted-foreground mb-2" data-testid={`date-group-${date}`}>
              {date}
            </h4>
            <div className="space-y-2">
              {transactions.map((transaction) => {
                const Icon = getTransactionIcon(transaction.category);
                return (
                  <Card key={transaction.id} className="transaction-item">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <div className={`w-12 h-12 ${getTransactionBgColor(transaction.type)} rounded-full flex items-center justify-center`}>
                            <Icon className={`w-6 h-6 ${getTransactionColor(transaction.type)}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate" data-testid={`transaction-description-${transaction.id}`}>
                              {transaction.description}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {transaction.category} • {new Date(transaction.date).toLocaleTimeString('pt-BR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${getTransactionColor(transaction.type)}`} data-testid={`transaction-amount-${transaction.id}`}>
                            {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(parseFloat(transaction.amount)).toFixed(2)}
                          </p>
                          <p className="text-xs text-muted-foreground">{transaction.account}</p>
                        </div>
                        <div className="ml-2">
                          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {filteredTransactions.length === 0 && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">Nenhuma transação encontrada</p>
        </div>
      )}
    </div>
  );
}
