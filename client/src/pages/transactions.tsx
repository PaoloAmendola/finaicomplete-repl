import { useState, useEffect, useMemo, useCallback } from "react";
import { 
  Search, ShoppingCart, TrendingUp, Car, Coffee, ChevronLeft, Filter, 
  SlidersHorizontal, ArrowUpDown, Calendar, CreditCard, DollarSign,
  Edit2, Copy, Trash2, Archive, ChevronDown, ChevronUp, X, Check,
  Clock, MapPin, Tag, Hash, Loader2, RefreshCw, Download, Save, 
  Bookmark, AlertCircle, CheckCircle, Clock4
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface FilterState {
  period: string;
  categories: string[];
  minAmount: number;
  maxAmount: number;
  types: string[];
  status: string[];
  paymentMethods: string[];
}

export default function Transactions() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showFilters, setShowFilters] = useState(false);
  const [groupBy, setGroupBy] = useState<"date" | "category">("date");
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const ITEMS_PER_PAGE = 20;
  
  const [filters, setFilters] = useState<FilterState>({
    period: "all",
    categories: [],
    minAmount: 0,
    maxAmount: 10000,
    types: [],
    status: [],
    paymentMethods: []
  });

  const [savedFilters, setSavedFilters] = useState<Array<{name: string, filters: FilterState}>>([]);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const periodPresets = [
    { id: "today", label: "Hoje" },
    { id: "week", label: "Esta semana" },
    { id: "month", label: "Este mês" },
    { id: "quarter", label: "Trimestre" },
    { id: "all", label: "Todos" }
  ];

  const categories = [
    { id: "Alimentação", label: "Alimentação", icon: "🍽️" },
    { id: "Transporte", label: "Transporte", icon: "🚗" },
    { id: "Moradia", label: "Moradia", icon: "🏠" },
    { id: "Saúde", label: "Saúde", icon: "⚕️" },
    { id: "Entretenimento", label: "Entretenimento", icon: "🎬" },
    { id: "Compras", label: "Compras", icon: "🛍️" },
    { id: "Educação", label: "Educação", icon: "📚" },
    { id: "Salário", label: "Salário", icon: "💰" }
  ];

  const statusOptions = [
    { id: "paid", label: "Pago", icon: CheckCircle, color: "text-success" },
    { id: "pending", label: "Pendente", icon: Clock4, color: "text-warning" },
    { id: "overdue", label: "Vencido", icon: AlertCircle, color: "text-danger" },
    { id: "scheduled", label: "Agendado", icon: Calendar, color: "text-info" }
  ];

  const paymentMethods = [
    { id: "credit_card", label: "Cartão de Crédito", icon: "💳" },
    { id: "debit_card", label: "Cartão de Débito", icon: "💳" },
    { id: "pix", label: "PIX", icon: "📱" },
    { id: "bank_transfer", label: "Transferência", icon: "🏦" },
    { id: "cash", label: "Dinheiro", icon: "💵" },
    { id: "boleto", label: "Boleto", icon: "📄" }
  ];

  // Carregar transações da API
  const loadTransactions = async () => {
    try {
      setIsLoadingData(true);
      const data = await api.getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error("Erro ao carregar transações:", error);
      toast({
        title: "Erro ao carregar transações",
        description: "Não foi possível carregar as transações.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingData(false);
    }
  };

  // Carregar dados na inicialização
  useEffect(() => {
    loadTransactions();
  }, []);

  const amountPresets = [
    { label: "Até R$ 50", min: 0, max: 50 },
    { label: "R$ 50-200", min: 50, max: 200 },
    { label: "R$ 200+", min: 200, max: 10000 }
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

  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions.filter((transaction) => {
      // Search filter
      const matchesSearch = transaction.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           transaction.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           transaction.account?.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Period filter
      let matchesPeriod = true;
      if (filters.period !== "all") {
        const transactionDate = new Date(transaction.date);
        const now = new Date();
        
        switch (filters.period) {
          case "today":
            matchesPeriod = transactionDate.toDateString() === now.toDateString();
            break;
          case "week":
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            matchesPeriod = transactionDate >= weekAgo;
            break;
          case "month":
            matchesPeriod = transactionDate.getMonth() === now.getMonth() && 
                           transactionDate.getFullYear() === now.getFullYear();
            break;
          case "quarter":
            const quarterAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
            matchesPeriod = transactionDate >= quarterAgo;
            break;
        }
      }

      // Category filter
      const matchesCategory = filters.categories.length === 0 || 
                             filters.categories.includes(transaction.category);

      // Amount filter
      const amount = Math.abs(parseFloat(transaction.amount));
      const matchesAmount = amount >= filters.minAmount && amount <= filters.maxAmount;

      // Type filter
      const matchesType = filters.types.length === 0 || filters.types.includes(transaction.type);

      // Status filter
      const matchesStatus = filters.status.length === 0 || filters.status.includes(transaction.status || 'paid');

      // Payment method filter
      const matchesPaymentMethod = filters.paymentMethods.length === 0 || 
                                   filters.paymentMethods.includes(transaction.paymentMethod || 'credit_card');

      return matchesSearch && matchesPeriod && matchesCategory && matchesAmount && 
             matchesType && matchesStatus && matchesPaymentMethod;
    });

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case "date":
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
          break;
        case "amount":
          comparison = Math.abs(parseFloat(a.amount)) - Math.abs(parseFloat(b.amount));
          break;
        case "category":
          comparison = a.category.localeCompare(b.category);
          break;
        case "description":
          comparison = a.description.localeCompare(b.description);
          break;
      }
      
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  }, [transactions, searchTerm, filters, sortBy, sortOrder]);

  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: typeof transactions } = {};
    
    filteredAndSortedTransactions.forEach((transaction) => {
      let key;
      
      if (groupBy === "date") {
        const date = new Date(transaction.date);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        if (date.toDateString() === today.toDateString()) {
          key = "Hoje";
        } else if (date.toDateString() === yesterday.toDateString()) {
          key = "Ontem";
        } else {
          const daysDiff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
          if (daysDiff <= 7) {
            key = "Esta semana";
          } else if (daysDiff <= 30) {
            key = "Este mês";
          } else {
            key = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
          }
        }
      } else {
        key = transaction.category;
      }
      
      if (!groups[key]) groups[key] = [];
      groups[key].push(transaction);
    });
    
    return groups;
  }, [filteredAndSortedTransactions, groupBy]);

  const getGroupTotal = (groupTransactions: typeof transactions) => {
    return groupTransactions.reduce((sum, t) => {
      const amount = parseFloat(t.amount);
      return t.type === "income" ? sum + amount : sum - Math.abs(amount);
    }, 0);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (value && !searchHistory.includes(value)) {
      setSearchHistory(prev => [value, ...prev.slice(0, 4)]);
    }
  };

  const handleSwipeAction = async (transactionId: string, action: "edit" | "duplicate" | "delete" | "archive") => {
    const transaction = transactions.find(t => t.id === transactionId);
    
    if (action === "edit") {
      setEditingTransaction(transaction);
      setShowEditModal(true);
    } else if (action === "duplicate") {
      if (transaction) {
        try {
          const duplicated = {
            ...transaction,
            id: undefined,
            description: `${transaction.description} (Cópia)`,
            date: new Date().toISOString()
          };
          await api.createTransaction(duplicated);
          await loadTransactions();
          toast({
            title: "Transação duplicada",
            description: "Transação duplicada com sucesso"
          });
        } catch (error) {
          toast({
            title: "Erro ao duplicar",
            description: "Não foi possível duplicar a transação",
            variant: "destructive"
          });
        }
      }
    } else if (action === "delete") {
      if (confirm("Tem certeza que deseja excluir esta transação?")) {
        try {
          await api.deleteTransaction(transactionId);
          await loadTransactions();
          toast({
            title: "Transação excluída",
            description: "Transação excluída com sucesso"
          });
        } catch (error) {
          toast({
            title: "Erro ao excluir",
            description: "Não foi possível excluir a transação",
            variant: "destructive"
          });
        }
      }
    } else {
      toast({
        title: `${action} transação`,
        description: `Função ${action} em desenvolvimento`
      });
    }
  };

  const handleEditTransaction = async (formData: any) => {
    try {
      await api.updateTransaction(editingTransaction.id, formData);
      await loadTransactions();
      setShowEditModal(false);
      setEditingTransaction(null);
      toast({
        title: "Transação atualizada",
        description: "Transação atualizada com sucesso"
      });
    } catch (error) {
      toast({
        title: "Erro ao atualizar",
        description: "Não foi possível atualizar a transação",
        variant: "destructive"
      });
    }
  };

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    // Simular delay de refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setPage(1);
    setHasMore(true);
    setIsRefreshing(false);
    toast({
      title: "Transações atualizadas",
      description: "Lista de transações foi atualizada com sucesso"
    });
  }, [toast]);

  const handleLoadMore = useCallback(async () => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    // Simular delay de carregamento
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const newPage = page + 1;
    setPage(newPage);
    
    // Simular fim de dados após algumas páginas
    if (newPage >= 3) {
      setHasMore(false);
    }
    
    setIsLoading(false);
  }, [isLoading, hasMore, page]);

  // Skeleton Component
  const TransactionSkeleton = () => (
    <Card className="transaction-item">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1">
            <div className="w-12 h-12 bg-muted rounded-full animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
              <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
              <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
            </div>
          </div>
          <div className="text-right space-y-2">
            <div className="h-5 bg-muted rounded animate-pulse w-20" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const toggleGroup = (groupKey: string) => {
    const newCollapsed = new Set(collapsedGroups);
    if (newCollapsed.has(groupKey)) {
      newCollapsed.delete(groupKey);
    } else {
      newCollapsed.add(groupKey);
    }
    setCollapsedGroups(newCollapsed);
  };

  const activeFiltersCount = 
    (filters.categories.length > 0 ? 1 : 0) +
    (filters.types.length > 0 ? 1 : 0) +
    (filters.status.length > 0 ? 1 : 0) +
    (filters.paymentMethods.length > 0 ? 1 : 0) +
    (filters.period !== "all" ? 1 : 0) +
    (filters.minAmount > 0 || filters.maxAmount < 10000 ? 1 : 0);

  // Função para exportar dados
  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Data,Descrição,Categoria,Tipo,Valor,Status,Forma de Pagamento\n" +
      filteredAndSortedTransactions.map(t => 
        `${new Date(t.date).toLocaleDateString('pt-BR')},${t.description},${t.category},${t.type === 'income' ? 'Receita' : 'Despesa'},${t.amount},${t.status || 'Pago'},${t.paymentMethod || 'N/A'}`
      ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `transacoes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Exportação concluída",
      description: `${filteredAndSortedTransactions.length} transações exportadas para CSV`
    });
  };

  // Função para salvar filtros
  const handleSaveFilters = () => {
    const name = prompt("Nome para este conjunto de filtros:");
    if (name) {
      setSavedFilters(prev => [...prev, { name, filters }]);
      toast({
        title: "Filtros salvos",
        description: `Filtros salvos como "${name}"`
      });
    }
  };

  if (isLoadingData) {
    return (
      <div className="flex flex-col mobile-height">
        <div className="p-4 bg-background border-b">
          <div className="h-8 bg-muted rounded animate-pulse w-48 mb-4" />
          <div className="h-4 bg-muted rounded animate-pulse w-32" />
        </div>
        <div className="flex-1 p-4 space-y-4">
          {[...Array(8)].map((_, i) => (
            <TransactionSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col mobile-height">
      {/* Header moderno e profissional */}
      <div className="p-4 bg-background border-b space-y-4 safe-top">
        {/* Título e estatísticas */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight" data-testid="transactions-title">Transações</h2>
            <div className="flex items-center gap-3 mt-1">
              <Badge variant="outline" className="text-sm font-medium">
                {filteredAndSortedTransactions.length} movimentações
              </Badge>
              <span className="text-sm text-muted-foreground">
                {groupBy === "date" ? "Organizadas por data" : "Organizadas por categoria"}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setGroupBy(groupBy === "date" ? "category" : "date")}
              data-testid="toggle-grouping"
            >
              <ArrowUpDown className="w-4 h-4" />
              <span className="ml-2 hidden sm:inline">Organizar</span>
            </Button>
            <Dialog open={showFilters} onOpenChange={setShowFilters}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="relative">
                  <Filter className="w-4 h-4" />
                  <span className="ml-2 hidden sm:inline">Filtros</span>
                  {activeFiltersCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-2 -right-2 w-5 h-5 text-xs p-0 flex items-center justify-center">
                      {activeFiltersCount}
                    </Badge>
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle>Filtros Avançados</DialogTitle>
                  <DialogDescription>
                    Configure filtros detalhados para refinar sua busca de transações.
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh]">
                  <div className="space-y-6 p-1">
                    {/* Período */}
                    <div>
                      <h4 className="font-medium mb-3">Período</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {periodPresets.map((preset) => (
                          <Button
                            key={preset.id}
                            variant={filters.period === preset.id ? "default" : "outline"}
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, period: preset.id }))}
                            data-testid={`period-filter-${preset.id}`}
                          >
                            {preset.label}
                          </Button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Categorias */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Categorias</h4>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, categories: categories.map(c => c.id) }))}
                          >
                            Todas
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, categories: [] }))}
                          >
                            Limpar
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {categories.map((category) => (
                          <div key={category.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={category.id}
                              checked={filters.categories.includes(category.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    categories: [...prev.categories, category.id] 
                                  }));
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    categories: prev.categories.filter(c => c !== category.id) 
                                  }));
                                }
                              }}
                            />
                            <label htmlFor={category.id} className="text-sm flex items-center space-x-1">
                              <span>{category.icon}</span>
                              <span>{category.label}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                      {filters.categories.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-2">
                          {filters.categories.length} categoria(s) selecionada(s)
                        </p>
                      )}
                    </div>

                    <Separator />

                    {/* Valores */}
                    <div>
                      <h4 className="font-medium mb-3">Faixa de Valores</h4>
                      <div className="space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                          {amountPresets.map((preset, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              onClick={() => setFilters(prev => ({ 
                                ...prev, 
                                minAmount: preset.min, 
                                maxAmount: preset.max 
                              }))}
                            >
                              {preset.label}
                            </Button>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>R$ {filters.minAmount}</span>
                            <span>R$ {filters.maxAmount}</span>
                          </div>
                          <Slider
                            value={[filters.minAmount, filters.maxAmount]}
                            onValueChange={(values) => setFilters(prev => ({ 
                              ...prev, 
                              minAmount: values[0], 
                              maxAmount: values[1] 
                            }))}
                            min={0}
                            max={10000}
                            step={50}
                            className="w-full"
                          />
                        </div>
                      </div>
                    </div>

                    <Separator />

                    {/* Tipos */}
                    <div>
                      <h4 className="font-medium mb-3">Tipos de Transação</h4>
                      <div className="space-y-2">
                        {[
                          { id: "income", label: "Receitas", color: "text-success" },
                          { id: "expense", label: "Despesas", color: "text-danger" }
                        ].map((type) => (
                          <div key={type.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={type.id}
                              checked={filters.types.includes(type.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    types: [...prev.types, type.id] 
                                  }));
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    types: prev.types.filter(t => t !== type.id) 
                                  }));
                                }
                              }}
                            />
                            <label htmlFor={type.id} className={`text-sm ${type.color}`}>
                              {type.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Status */}
                    <div>
                      <h4 className="font-medium mb-3">Status da Transação</h4>
                      <div className="space-y-2">
                        {statusOptions.map((status) => {
                          const Icon = status.icon;
                          return (
                            <div key={status.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={status.id}
                                checked={filters.status.includes(status.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setFilters(prev => ({ 
                                      ...prev, 
                                      status: [...prev.status, status.id] 
                                    }));
                                  } else {
                                    setFilters(prev => ({ 
                                      ...prev, 
                                      status: prev.status.filter(s => s !== status.id) 
                                    }));
                                  }
                                }}
                              />
                              <label htmlFor={status.id} className={`text-sm flex items-center space-x-2 ${status.color}`}>
                                <Icon className="w-4 h-4" />
                                <span>{status.label}</span>
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <Separator />

                    {/* Formas de Pagamento */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium">Formas de Pagamento</h4>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, paymentMethods: paymentMethods.map(p => p.id) }))}
                          >
                            Todas
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, paymentMethods: [] }))}
                          >
                            Limpar
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {paymentMethods.map((method) => (
                          <div key={method.id} className="flex items-center space-x-2">
                            <Checkbox
                              id={method.id}
                              checked={filters.paymentMethods.includes(method.id)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    paymentMethods: [...prev.paymentMethods, method.id] 
                                  }));
                                } else {
                                  setFilters(prev => ({ 
                                    ...prev, 
                                    paymentMethods: prev.paymentMethods.filter(p => p !== method.id) 
                                  }));
                                }
                              }}
                            />
                            <label htmlFor={method.id} className="text-sm flex items-center space-x-1">
                              <span>{method.icon}</span>
                              <span>{method.label}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                      {filters.paymentMethods.length > 0 && (
                        <p className="text-xs text-muted-foreground mt-2">
                          {filters.paymentMethods.length} forma(s) selecionada(s)
                        </p>
                      )}
                    </div>
                  </div>
                </ScrollArea>
                <div className="flex justify-between pt-4 border-t">
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFilters({
                          period: "all",
                          categories: [],
                          minAmount: 0,
                          maxAmount: 10000,
                          types: [],
                          status: [],
                          paymentMethods: []
                        });
                      }}
                    >
                      Limpar Filtros
                    </Button>
                    {activeFiltersCount > 0 && (
                      <Button
                        variant="outline"
                        onClick={handleSaveFilters}
                      >
                        <Bookmark className="w-4 h-4 mr-1" />
                        Salvar
                      </Button>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="outline"
                      onClick={handleExport}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Exportar
                    </Button>
                    <Button onClick={() => setShowFilters(false)}>
                      Aplicar
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <ArrowUpDown className="w-4 h-4" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="date">Data</SelectItem>
                <SelectItem value="amount">Valor</SelectItem>
                <SelectItem value="category">Categoria</SelectItem>
                <SelectItem value="description">Descrição</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filtros Ativos (Chips) */}
        {activeFiltersCount > 0 && (
          <div className="flex flex-wrap gap-2">
            {filters.period !== "all" && (
              <Badge variant="secondary" className="flex items-center space-x-1">
                <Calendar className="w-3 h-3" />
                <span>{periodPresets.find(p => p.id === filters.period)?.label}</span>
                <X 
                  className="w-3 h-3 cursor-pointer" 
                  onClick={() => setFilters(prev => ({ ...prev, period: "all" }))}
                />
              </Badge>
            )}
            {filters.categories.map(category => (
              <Badge key={category} variant="secondary" className="flex items-center space-x-1">
                <Tag className="w-3 h-3" />
                <span>{category}</span>
                <X 
                  className="w-3 h-3 cursor-pointer" 
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    categories: prev.categories.filter(c => c !== category) 
                  }))}
                />
              </Badge>
            ))}
            {filters.types.map(type => (
              <Badge key={type} variant="secondary" className="flex items-center space-x-1">
                <DollarSign className="w-3 h-3" />
                <span>{type === "income" ? "Receitas" : "Despesas"}</span>
                <X 
                  className="w-3 h-3 cursor-pointer" 
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    types: prev.types.filter(t => t !== type) 
                  }))}
                />
              </Badge>
            ))}
            {filters.status.map(status => (
              <Badge key={status} variant="secondary" className="flex items-center space-x-1">
                <Clock4 className="w-3 h-3" />
                <span>{statusOptions.find(s => s.id === status)?.label}</span>
                <X 
                  className="w-3 h-3 cursor-pointer" 
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    status: prev.status.filter(s => s !== status) 
                  }))}
                />
              </Badge>
            ))}
            {filters.paymentMethods.map(method => (
              <Badge key={method} variant="secondary" className="flex items-center space-x-1">
                <CreditCard className="w-3 h-3" />
                <span>{paymentMethods.find(p => p.id === method)?.label}</span>
                <X 
                  className="w-3 h-3 cursor-pointer" 
                  onClick={() => setFilters(prev => ({ 
                    ...prev, 
                    paymentMethods: prev.paymentMethods.filter(p => p !== method) 
                  }))}
                />
              </Badge>
            ))}
          </div>
        )}

        {/* Busca Inteligente */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por descrição, categoria ou conta..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
            data-testid="input-search-transactions"
          />
          {searchHistory.length > 0 && searchTerm === "" && (
            <div className="absolute top-full left-0 right-0 bg-background border rounded-md mt-1 z-10">
              <div className="p-2 border-b">
                <p className="text-xs text-muted-foreground">Buscas recentes</p>
              </div>
              {searchHistory.map((term, index) => (
                <div
                  key={index}
                  className="p-2 hover:bg-muted cursor-pointer text-sm"
                  onClick={() => setSearchTerm(term)}
                >
                  <Clock className="w-3 h-3 inline mr-2" />
                  {term}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Controles de Agrupamento */}
        <div className="flex items-center justify-between">
          <Select value={groupBy} onValueChange={(value: "date" | "category") => setGroupBy(value)}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Agrupar por Data</SelectItem>
              <SelectItem value="category">Agrupar por Categoria</SelectItem>
            </SelectContent>
          </Select>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSortOrder(prev => prev === "asc" ? "desc" : "asc")}
            data-testid="toggle-sort-order"
          >
            {sortOrder === "asc" ? "↑" : "↓"} {sortOrder === "asc" ? "Crescente" : "Decrescente"}
          </Button>
        </div>
      </div>

      {/* Lista de Transações */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {/* Pull to Refresh */}
        <div className="flex justify-center mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center space-x-2"
            data-testid="refresh-transactions"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Atualizando...' : 'Atualizar transações'}</span>
          </Button>
        </div>
        {Object.entries(groupedTransactions).map(([groupKey, transactions]) => {
          const isCollapsed = collapsedGroups.has(groupKey);
          const groupTotal = getGroupTotal(transactions);
          
          return (
            <div key={groupKey} className="space-y-2">
              {/* Group Header */}
              <div 
                className="flex items-center justify-between p-3 bg-muted rounded-lg cursor-pointer"
                onClick={() => toggleGroup(groupKey)}
                data-testid={`group-header-${groupKey}`}
              >
                <div className="flex items-center space-x-2">
                  {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  <span className="font-medium">{groupKey}</span>
                  <Badge variant="outline">{transactions.length}</Badge>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${groupTotal >= 0 ? "text-success" : "text-danger"}`}>
                    {groupTotal >= 0 ? "+" : ""}R$ {groupTotal.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Group Transactions */}
              {!isCollapsed && (
                <div className="space-y-2 ml-4">
                  {transactions.map((transaction) => {
                    const Icon = getTransactionIcon(transaction.category);
                    const amount = parseFloat(transaction.amount);
                    
                    return (
                      <Card 
                        key={transaction.id} 
                        className="transaction-item relative group"
                        data-testid={`transaction-card-${transaction.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3 flex-1">
                              <div className={`w-12 h-12 ${getTransactionBgColor(transaction.type)} rounded-full flex items-center justify-center`}>
                                <Icon className={`w-6 h-6 ${getTransactionColor(transaction.type)}`} />
                              </div>
                              <div className="flex-1 min-w-0">
                                {/* Informações Hierárquicas */}
                                <p className="font-semibold text-lg truncate" data-testid={`transaction-description-${transaction.id}`}>
                                  {transaction.description}
                                </p>
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                  <Tag className="w-3 h-3" />
                                  <span>{transaction.category}</span>
                                  <span>•</span>
                                  <CreditCard className="w-3 h-3" />
                                  <span>{transaction.account}</span>
                                </div>
                                <div className="flex items-center space-x-2 text-xs text-muted-foreground mt-1">
                                  <Clock className="w-3 h-3" />
                                  <span>
                                    {new Date(transaction.date).toLocaleDateString('pt-BR', {
                                      day: '2-digit',
                                      month: '2-digit',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </span>
                                  <span>•</span>
                                  <span className="px-2 py-1 bg-success/10 text-success rounded-full text-xs">
                                    Confirmado
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="text-right">
                              <p className={`text-xl font-bold ${getTransactionColor(transaction.type)}`} data-testid={`transaction-amount-${transaction.id}`}>
                                {transaction.type === 'income' ? '+' : '-'}R$ {Math.abs(amount).toFixed(2)}
                              </p>
                            </div>
                          </div>

                          {/* Swipe Actions (visível no hover em desktop) */}
                          <div className="absolute inset-y-0 right-0 flex items-center space-x-1 pr-2 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-l from-background via-background to-transparent pl-8">
                            <Button
                              size="icon"
                              variant="ghost"
                              className="w-8 h-8"
                              onClick={() => handleSwipeAction(transaction.id, "edit")}
                              data-testid={`edit-transaction-${transaction.id}`}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="w-8 h-8"
                              onClick={() => handleSwipeAction(transaction.id, "duplicate")}
                              data-testid={`duplicate-transaction-${transaction.id}`}
                            >
                              <Copy className="w-4 h-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="w-8 h-8 text-danger"
                              onClick={() => handleSwipeAction(transaction.id, "delete")}
                              data-testid={`delete-transaction-${transaction.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        {/* Skeleton Loading */}
        {isLoading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-6 bg-muted rounded animate-pulse w-32 mb-2" />
                <div className="space-y-2 ml-4">
                  <TransactionSkeleton />
                  <TransactionSkeleton />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {!isLoading && hasMore && filteredAndSortedTransactions.length > 0 && (
          <div className="flex justify-center py-6">
            <Button
              variant="outline"
              onClick={handleLoadMore}
              className="flex items-center space-x-2"
              data-testid="load-more-transactions"
            >
              <Loader2 className="w-4 h-4" />
              <span>Carregar mais transações</span>
            </Button>
          </div>
        )}

        {/* No More Data */}
        {!hasMore && filteredAndSortedTransactions.length > 0 && (
          <div className="text-center py-6">
            <p className="text-sm text-muted-foreground">Todas as transações foram carregadas</p>
          </div>
        )}

        {filteredAndSortedTransactions.length === 0 && !isLoading && !isLoadingData && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium text-muted-foreground">Nenhuma transação encontrada</p>
            <p className="text-sm text-muted-foreground">Tente ajustar seus filtros ou termo de busca</p>
          </div>
        )}
      </div>

      {/* Modal de Edição de Transação */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>Editar Transação</DialogTitle>
            <DialogDescription>
              Altere os dados da transação conforme necessário.
            </DialogDescription>
          </DialogHeader>
          {editingTransaction && (
            <EditTransactionForm 
              transaction={editingTransaction}
              onSave={handleEditTransaction}
              onCancel={() => {
                setShowEditModal(false);
                setEditingTransaction(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Componente de Formulário de Edição
function EditTransactionForm({ transaction, onSave, onCancel }: any) {
  const form = useForm({
    defaultValues: {
      description: transaction.description || '',
      amount: Math.abs(parseFloat(transaction.amount)).toString(),
      category: transaction.category || '',
      type: transaction.type || 'expense',
      account: transaction.account || '',
      date: transaction.date ? new Date(transaction.date).toISOString().split('T')[0] : '',
      status: transaction.status || 'paid',
      paymentMethod: transaction.paymentMethod || 'credit_card'
    }
  });

  const categories = [
    "Alimentação", "Transporte", "Moradia", "Saúde", 
    "Entretenimento", "Compras", "Educação", "Salário"
  ];

  const accounts = [
    "Conta Corrente", "Poupança", "Cartão de Crédito", "Investimentos"
  ];

  const paymentMethods = [
    { value: "credit_card", label: "Cartão de Crédito" },
    { value: "debit_card", label: "Cartão de Débito" },
    { value: "pix", label: "PIX" },
    { value: "bank_transfer", label: "Transferência" },
    { value: "cash", label: "Dinheiro" },
    { value: "boleto", label: "Boleto" }
  ];

  const statusOptions = [
    { value: "paid", label: "Pago" },
    { value: "pending", label: "Pendente" },
    { value: "overdue", label: "Vencido" },
    { value: "scheduled", label: "Agendado" }
  ];

  const onSubmit = (data: any) => {
    const updatedData = {
      ...data,
      amount: data.type === 'income' ? data.amount : `-${data.amount}`
    };
    onSave(updatedData);
  };

  return (
    <ScrollArea className="max-h-[60vh]">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 p-1">
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Descrição da transação"
                    {...field}
                    data-testid="edit-description"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01"
                      placeholder="0,00"
                      {...field}
                      data-testid="edit-amount"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="edit-type">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="income">Receita</SelectItem>
                      <SelectItem value="expense">Despesa</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Categoria</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="edit-category">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="account"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Conta</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="edit-account">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {accounts.map((account) => (
                        <SelectItem key={account} value={account}>
                          {account}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data</FormLabel>
                  <FormControl>
                    <Input 
                      type="date"
                      {...field}
                      data-testid="edit-date"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="edit-status">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {statusOptions.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pagamento</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="edit-payment-method">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {paymentMethods.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          {method.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-between pt-4 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" data-testid="save-transaction">
              Salvar Alterações
            </Button>
          </div>
        </form>
      </Form>
    </ScrollArea>
  );
}
