import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  ChevronDown, 
  ChevronUp, 
  Calculator, 
  Calendar, 
  Repeat, 
  CreditCard,
  Info,
  DollarSign,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formAPI } from "@/lib/api";

// Schema de validação
const transactionSchema = z.object({
  descricao: z.string().min(1, "Descrição é obrigatória"),
  categoria: z.string().min(1, "Categoria é obrigatória"),
  subcategoria: z.string().optional(),
  competencia_data: z.string().min(1, "Data de competência é obrigatória"),
  caixa_data: z.string().min(1, "Data de efetivação é obrigatória"),
  valor_total: z.number().min(0.01, "Valor deve ser maior que zero"),
  juros_multa_valor: z.number().optional(),
  forma_pagamento: z.enum(["pix", "boleto", "dinheiro", "cartao_credito", "cartao_debito", "transferencia", "outro"]),
  status: z.enum(["a_pagar", "pago", "agendado"]).default("a_pagar"),
  
  // Recorrência
  assinatura_servico_fixo: z.boolean().default(false),
  categoria_especial: z.enum(["Assinatura", "Serviço", "Essencial"]).optional(),
  recorrente: z.boolean().default(false),
  recorrencia_tipo: z.enum(["mensal", "semanal", "anual"]).optional(),
  dia_fixo: z.number().optional(),
  recorrencia_fim: z.string().optional(),
  
  // Parcelas (condicional)
  cartao_id: z.string().optional(),
  parcelas_qtd: z.number().optional(),
  juros_ao_mes_percent: z.number().optional(),
  
  // Extras
  tags: z.array(z.string()).default([]),
  observacao_recorrencia: z.string().optional()
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  type: "receita" | "despesa";
  onSuccess: () => void;
  onCancel: () => void;
}

// Mock data
const categorias = {
  receita: ["Salário", "Freelance", "Investimentos", "Vendas", "Outros"],
  despesa: ["Alimentação", "Transporte", "Moradia", "Saúde", "Entretenimento", "Educação", "Outros"]
};

const mockCartoes = [
  { id: "1", nome: "Nubank", limite: 5000 },
  { id: "2", nome: "Inter", limite: 3000 },
  { id: "3", nome: "Itaú", limite: 8000 }
];

export default function TransactionForm({ type, onSuccess, onCancel }: TransactionFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState({
    basico: true,
    pagamento: false,
    recorrencia: false,
    parcelas: false
  });

  const form = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      competencia_data: new Date().toISOString().split('T')[0],
      caixa_data: new Date().toISOString().split('T')[0],
      status: "a_pagar",
      valor_total: 0,
      juros_multa_valor: 0,
      assinatura_servico_fixo: false,
      recorrente: false,
      parcelas_qtd: 1,
      juros_ao_mes_percent: 0,
      tags: []
    }
  });

  const watchFormaPagamento = form.watch("forma_pagamento");
  const watchParcelasQtd = form.watch("parcelas_qtd");
  const watchJurosPercent = form.watch("juros_ao_mes_percent");
  const watchValorTotal = form.watch("valor_total");
  const watchJurosMulta = form.watch("juros_multa_valor");
  const watchRecorrente = form.watch("recorrente");
  const watchAssinatura = form.watch("assinatura_servico_fixo");

  // Cálculo de parcelas
  const calcularParcelas = () => {
    const base = (watchValorTotal || 0) + (watchJurosMulta || 0);
    const qtd = watchParcelasQtd || 1;
    const juros = watchJurosPercent || 0;

    if (qtd <= 1) return { valorParcela: base, total: base };

    if (juros > 0) {
      const i = juros / 100;
      const valorParcela = (base * i) / (1 - Math.pow(1 + i, -qtd));
      const total = valorParcela * qtd;
      return { valorParcela, total };
    } else {
      const valorParcela = base / qtd;
      return { valorParcela, total: base };
    }
  };

  const { valorParcela, total } = calcularParcelas();

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const onSubmit = async (data: TransactionFormData) => {
    setIsLoading(true);
    try {
      // Calcular valor da parcela se necessário
      const { valorParcela } = calcularParcelas();
      
      // Preparar dados para API
      const transactionData = {
        ...data,
        tipo: type,
        valor_parcela: watchFormaPagamento === "cartao_credito" ? valorParcela : undefined
      };
      
      // Salvar usando API unificada
      const result = await formAPI.saveTransaction(transactionData);
      
      let description = `${data.descricao} foi registrada e sincronizada.`;
      
      // Mostrar sugestões da IA se disponíveis
      if (result.aiSuggestions) {
        if (result.aiSuggestions.isRecurring) {
          description += " A IA detectou que pode ser uma despesa recorrente.";
        }
        if (result.aiSuggestions.isSubscription) {
          description += " Parece ser uma assinatura.";
        }
      }
      
      toast({
        title: `${type === 'receita' ? 'Receita' : 'Despesa'} criada com sucesso`,
        description,
      });
      
      // Pequeno delay para garantir que a transação foi salva
      setTimeout(() => {
        onSuccess();
      }, 100);
    } catch (error) {
      console.error("Erro ao salvar transação:", error);
      toast({
        title: "Erro ao salvar",
        description: "Não foi possível salvar a transação. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Seção Básica */}
      <Collapsible 
        open={expandedSections.basico} 
        onOpenChange={() => toggleSection('basico')}
      >
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Informações Básicas</span>
                {expandedSections.basico ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="descricao">Descrição *</Label>
                  <Input
                    id="descricao"
                    placeholder="Ex: Almoço no restaurante"
                    {...form.register("descricao")}
                    data-testid="input-descricao"
                    autoFocus
                  />
                  {form.formState.errors.descricao && (
                    <p className="text-sm text-danger mt-1">{form.formState.errors.descricao.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="categoria">Categoria *</Label>
                    <Select onValueChange={(value) => form.setValue("categoria", value)}>
                      <SelectTrigger data-testid="select-categoria">
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        {categorias[type].map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="subcategoria">Subcategoria</Label>
                    <Input
                      id="subcategoria"
                      placeholder="Opcional"
                      {...form.register("subcategoria")}
                      data-testid="input-subcategoria"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="competencia_data">Data Competência *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="competencia_data"
                        type="date"
                        {...form.register("competencia_data")}
                        data-testid="input-competencia"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => form.setValue("competencia_data", new Date().toISOString().split('T')[0])}
                        data-testid="btn-hoje-competencia"
                      >
                        Hoje
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="caixa_data">Data Efetivação *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="caixa_data"
                        type="date"
                        {...form.register("caixa_data")}
                        data-testid="input-caixa"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => form.setValue("caixa_data", new Date().toISOString().split('T')[0])}
                        data-testid="btn-hoje-caixa"
                      >
                        Hoje
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="valor_total">Valor Total * (R$)</Label>
                    <Input
                      id="valor_total"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      {...form.register("valor_total", { valueAsNumber: true })}
                      data-testid="input-valor"
                    />
                  </div>

                  <div>
                    <Label htmlFor="juros_multa_valor">Juros/Multa (R$)</Label>
                    <Input
                      id="juros_multa_valor"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      {...form.register("juros_multa_valor", { valueAsNumber: true })}
                      data-testid="input-juros-multa"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select onValueChange={(value) => form.setValue("status", value as any)}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder="A pagar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="a_pagar">A Pagar</SelectItem>
                      <SelectItem value="pago">Pago</SelectItem>
                      <SelectItem value="agendado">Agendado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Seção Pagamento */}
      <Collapsible 
        open={expandedSections.pagamento} 
        onOpenChange={() => toggleSection('pagamento')}
      >
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Forma de Pagamento</span>
                {expandedSections.pagamento ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="forma_pagamento">Forma de Pagamento *</Label>
                <Select onValueChange={(value) => form.setValue("forma_pagamento", value as any)}>
                  <SelectTrigger data-testid="select-forma-pagamento">
                    <SelectValue placeholder="Selecione" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pix">PIX</SelectItem>
                    <SelectItem value="boleto">Boleto</SelectItem>
                    <SelectItem value="dinheiro">Dinheiro</SelectItem>
                    <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                    <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                    <SelectItem value="transferencia">Transferência</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Seção Parcelas (só se cartão de crédito) */}
      {watchFormaPagamento === "cartao_credito" && (
        <Collapsible 
          open={expandedSections.parcelas} 
          onOpenChange={() => toggleSection('parcelas')}
        >
          <Card>
            <CollapsibleTrigger asChild>
              <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
                <CardTitle className="flex items-center justify-between text-lg">
                  <span className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Parcelamento
                  </span>
                  {expandedSections.parcelas ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </CardTitle>
              </CardHeader>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="cartao_id">Cartão</Label>
                  <Select onValueChange={(value) => form.setValue("cartao_id", value)}>
                    <SelectTrigger data-testid="select-cartao">
                      <SelectValue placeholder="Selecione o cartão" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockCartoes.map((cartao) => (
                        <SelectItem key={cartao.id} value={cartao.id}>
                          {cartao.nome} - Limite R$ {cartao.limite.toLocaleString('pt-BR')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="parcelas_qtd">Parcelas</Label>
                    <Input
                      id="parcelas_qtd"
                      type="number"
                      min="1"
                      max="24"
                      {...form.register("parcelas_qtd", { valueAsNumber: true })}
                      data-testid="input-parcelas"
                    />
                  </div>

                  <div>
                    <Label htmlFor="juros_ao_mes_percent">Juros ao Mês (%)</Label>
                    <Input
                      id="juros_ao_mes_percent"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...form.register("juros_ao_mes_percent", { valueAsNumber: true })}
                      data-testid="input-juros-mes"
                    />
                  </div>
                </div>

                {/* Preview das Parcelas */}
                {(watchParcelasQtd || 1) > 1 && (
                  <div className="p-4 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Calculator className="w-4 h-4" />
                      <span className="font-medium">Preview das Parcelas</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <p>
                        <span className="font-semibold">{watchParcelasQtd}x</span> de{" "}
                        <span className="font-semibold text-success">
                          R$ {valorParcela.toFixed(2)}
                        </span>
                      </p>
                      <p>
                        Total: <span className="font-semibold">R$ {total.toFixed(2)}</span>
                      </p>
                      {(watchJurosPercent || 0) > 0 && (
                        <p className="text-warning">
                          Juros: R$ {(total - ((watchValorTotal || 0) + (watchJurosMulta || 0))).toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      )}

      {/* Seção Recorrência */}
      <Collapsible 
        open={expandedSections.recorrencia} 
        onOpenChange={() => toggleSection('recorrencia')}
      >
        <Card>
          <CollapsibleTrigger asChild>
            <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardTitle className="flex items-center justify-between text-lg">
                <span className="flex items-center gap-2">
                  <Repeat className="w-5 h-5" />
                  Recorrência e Assinatura
                </span>
                {expandedSections.recorrencia ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </CardTitle>
            </CardHeader>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Assinatura/Serviço Fixo</Label>
                  <p className="text-xs text-muted-foreground">Ex.: Spotify, Internet, Celular</p>
                </div>
                <Switch
                  checked={watchAssinatura}
                  onCheckedChange={(checked) => form.setValue("assinatura_servico_fixo", checked)}
                  data-testid="switch-assinatura"
                />
              </div>

              {watchAssinatura && (
                <div>
                  <Label htmlFor="categoria_especial">Tipo de Serviço</Label>
                  <Select onValueChange={(value) => form.setValue("categoria_especial", value as any)}>
                    <SelectTrigger data-testid="select-categoria-especial">
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Assinatura">Assinatura</SelectItem>
                      <SelectItem value="Serviço">Serviço</SelectItem>
                      <SelectItem value="Essencial">Essencial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label>Recorrente</Label>
                  <p className="text-xs text-muted-foreground">Repetir automaticamente</p>
                </div>
                <Switch
                  checked={watchRecorrente}
                  onCheckedChange={(checked) => form.setValue("recorrente", checked)}
                  data-testid="switch-recorrente"
                />
              </div>

              {watchRecorrente && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="recorrencia_tipo">Frequência</Label>
                      <Select onValueChange={(value) => form.setValue("recorrencia_tipo", value as any)}>
                        <SelectTrigger data-testid="select-recorrencia-tipo">
                          <SelectValue placeholder="Selecione" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mensal">Mensal</SelectItem>
                          <SelectItem value="semanal">Semanal</SelectItem>
                          <SelectItem value="anual">Anual</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="dia_fixo">Dia Fixo</Label>
                      <Input
                        id="dia_fixo"
                        type="number"
                        min="1"
                        max="31"
                        placeholder="Ex: 10"
                        {...form.register("dia_fixo", { valueAsNumber: true })}
                        data-testid="input-dia-fixo"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="recorrencia_fim">Data Fim (opcional)</Label>
                    <Input
                      id="recorrencia_fim"
                      type="date"
                      {...form.register("recorrencia_fim")}
                      data-testid="input-recorrencia-fim"
                    />
                  </div>

                  <div>
                    <Label htmlFor="observacao_recorrencia">Observações</Label>
                    <Textarea
                      id="observacao_recorrencia"
                      placeholder="Observações sobre a recorrência..."
                      {...form.register("observacao_recorrencia")}
                      data-testid="textarea-observacao"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Botões de Ação */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Button
          type="submit"
          disabled={isLoading}
          className={cn(
            "flex-1",
            type === "receita" ? "bg-success hover:bg-success/90 text-black" : "bg-danger hover:bg-danger/90 text-white"
          )}
          data-testid="btn-salvar-lancar"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            "Salvar e Lançar"
          )}
        </Button>
        
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          data-testid="btn-cancelar"
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}