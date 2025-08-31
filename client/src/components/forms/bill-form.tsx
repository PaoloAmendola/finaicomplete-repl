import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarIcon, AlertTriangle, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import { billFormSchema, type BillFormData } from '@/utils/form-validations';

interface BillFormProps {
  mode: 'create' | 'edit' | 'view';
  initialData?: Partial<BillFormData>;
  onSubmit: (data: BillFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function BillForm({ mode, initialData, onSubmit, onCancel, isLoading }: BillFormProps) {
  const { toast } = useToast();

  const form = useForm<BillFormData>({
    resolver: zodResolver(billFormSchema),
    defaultValues: {
      nome: initialData?.nome || '',
      valor: initialData?.valor || 0,
      categoria: initialData?.categoria || '',
      vencimento: initialData?.vencimento || '',
      recorrente: initialData?.recorrente || false,
      frequencia: initialData?.frequencia || 'mensal',
      metodo_pagamento: initialData?.metodo_pagamento || 'boleto',
      lembretes: {
        antecedencia: 5,
        ativo: true,
        ...initialData?.lembretes
      },
      auto_pay: initialData?.auto_pay || false,
      send_reminders: initialData?.send_reminders !== false, // default true
      alert_on_increase: initialData?.alert_on_increase !== false // default true
    }
  });

  const categorias = [
    'Utilidades', 'Telecomunicações', 'Moradia', 'Transporte',
    'Saúde', 'Educação', 'Seguros', 'Impostos', 'Outros'
  ];

  const metodosPagamento = [
    { value: 'boleto', label: '📄 Boleto Bancário' },
    { value: 'debito_automatico', label: '🔄 Débito Automático' },
    { value: 'cartao_credito', label: '💳 Cartão de Crédito' },
    { value: 'pix', label: '📱 PIX' }
  ];

  const frequencias = [
    { value: 'mensal', label: 'Mensal' },
    { value: 'bimestral', label: 'Bimestral' },
    { value: 'trimestral', label: 'Trimestral' },
    { value: 'anual', label: 'Anual' }
  ];

  // Watch para campos condicionais
  const isRecorrente = form.watch('recorrente');
  const metodoSelecionado = form.watch('metodo_pagamento');
  const antecedencia = form.watch('lembretes.antecedencia');

  // Calcular próximos vencimentos para recorrentes
  const calculateNextDates = (vencimento: string, frequencia: string) => {
    if (!vencimento) return [];
    
    const baseDate = new Date(vencimento);
    const dates = [];
    
    for (let i = 1; i <= 3; i++) {
      const nextDate = new Date(baseDate);
      
      switch (frequencia) {
        case 'mensal':
          nextDate.setMonth(nextDate.getMonth() + i);
          break;
        case 'bimestral':
          nextDate.setMonth(nextDate.getMonth() + (i * 2));
          break;
        case 'trimestral':
          nextDate.setMonth(nextDate.getMonth() + (i * 3));
          break;
        case 'anual':
          nextDate.setFullYear(nextDate.getFullYear() + i);
          break;
      }
      
      dates.push(nextDate);
    }
    
    return dates;
  };

  const proximosVencimentos = isRecorrente ? 
    calculateNextDates(form.watch('vencimento'), form.watch('frequencia') || 'mensal') : 
    [];

  // Submissão com validações contextuais
  const handleSubmit = async (data: BillFormData) => {
    try {
      // Validação extra: verificar se valor não é muito baixo para débito automático
      if (data.metodo_pagamento === 'debito_automatico' && data.valor < 10) {
        toast({
          title: "⚠️ Atenção",
          description: "Valores muito baixos podem ter taxa para débito automático",
          variant: "destructive"
        });
        return;
      }

      // Validação: data não pode ser muito próxima para débito automático
      const vencimento = new Date(data.vencimento);
      const hoje = new Date();
      const diasAteVencimento = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
      
      if (data.metodo_pagamento === 'debito_automatico' && diasAteVencimento < 3) {
        toast({
          title: "⚠️ Atenção",
          description: "Débito automático precisa de pelo menos 3 dias para ativação",
          variant: "destructive"
        });
        return;
      }

      await onSubmit(data);
      
      if (mode === 'create') {
        toast({
          title: "✅ Conta adicionada",
          description: `${data.nome} - R$ ${data.valor.toFixed(2)} (${data.recorrente ? data.frequencia : 'única'})`
        });
        form.reset();
      } else {
        toast({
          title: "✅ Conta atualizada",
          description: "Alterações salvas com sucesso"
        });
      }
    } catch (error) {
      toast({
        title: "❌ Erro no formulário",
        description: "Verifique os dados e tente novamente",
        variant: "destructive"
      });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6" data-testid="bill-form">
        {/* Nome da Conta */}
        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome da Conta</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: Conta de Energia..."
                  {...field}
                  data-testid="input-bill-name"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Valor */}
        <FormField
          control={form.control}
          name="valor"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  data-testid="input-bill-amount"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Categoria */}
        <FormField
          control={form.control}
          name="categoria"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Categoria</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-bill-category">
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categorias.map(categoria => (
                    <SelectItem key={categoria} value={categoria}>
                      {categoria}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Data de Vencimento */}
        <FormField
          control={form.control}
          name="vencimento"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Vencimento</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className="justify-start text-left font-normal"
                      data-testid="button-select-due-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(new Date(field.value), 'PPP', { locale: ptBR })
                      ) : (
                        <span>Selecione a data</span>
                      )}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value ? new Date(field.value) : undefined}
                    onSelect={(date) => field.onChange(date?.toISOString().split('T')[0])}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Recorrência */}
        <FormField
          control={form.control}
          name="recorrente"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between p-3 border rounded-lg">
              <div>
                <FormLabel>Conta Recorrente</FormLabel>
                <p className="text-xs text-muted-foreground">
                  Se repete automaticamente
                </p>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  data-testid="switch-bill-recurring"
                />
              </FormControl>
            </FormItem>
          )}
        />

        {/* Frequência (só se recorrente) */}
        {isRecorrente && (
          <FormField
            control={form.control}
            name="frequencia"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Frequência</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-bill-frequency">
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {frequencias.map(freq => (
                      <SelectItem key={freq.value} value={freq.value}>
                        {freq.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Próximos vencimentos preview */}
        {proximosVencimentos.length > 0 && (
          <div className="p-3 bg-info/10 border border-info/20 rounded-lg">
            <h4 className="text-sm font-medium mb-2">📅 Próximos Vencimentos:</h4>
            <div className="space-y-1">
              {proximosVencimentos.map((date, index) => (
                <p key={index} className="text-xs text-muted-foreground">
                  {format(date, 'dd/MM/yyyy', { locale: ptBR })}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Método de Pagamento */}
        <FormField
          control={form.control}
          name="metodo_pagamento"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Método de Pagamento</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-bill-payment-method">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {metodosPagamento.map(metodo => (
                    <SelectItem key={metodo.value} value={metodo.value}>
                      {metodo.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Configurações de Lembrete */}
        <div className="space-y-4 p-4 border rounded-lg">
          <h4 className="font-medium flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Lembretes</span>
          </h4>
          
          <FormField
            control={form.control}
            name="lembretes.ativo"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <FormLabel>Ativar Lembretes</FormLabel>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-bill-reminders"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {form.watch('lembretes.ativo') && (
            <FormField
              control={form.control}
              name="lembretes.antecedencia"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Lembrar com {antecedencia} dia{antecedencia !== 1 ? 's' : ''} de antecedência
                  </FormLabel>
                  <FormControl>
                    <Slider
                      min={1}
                      max={30}
                      step={1}
                      value={[field.value]}
                      onValueChange={(values) => field.onChange(values[0])}
                      className="w-full"
                      data-testid="slider-reminder-days"
                    />
                  </FormControl>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>1 dia</span>
                    <span>30 dias</span>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </div>

        {/* Configurações de Automação */}
        {(metodoSelecionado === 'debito_automatico' || metodoSelecionado === 'cartao_credito') && (
          <div className="space-y-4 p-4 border rounded-lg bg-success/5 border-success/20">
            <h4 className="font-medium flex items-center space-x-2 text-success">
              <Zap className="w-4 h-4" />
              <span>Automação</span>
            </h4>
            
            <FormField
              control={form.control}
              name="auto_pay"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div>
                    <FormLabel>Pagamento Automático</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Pagar automaticamente no vencimento
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-auto-pay"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="alert_on_increase"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between">
                  <div>
                    <FormLabel>Alertar Aumentos</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Notificar se valor aumentar
                    </p>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-alert-increase"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Configurações de Notificação */}
        <div className="space-y-4 p-4 border rounded-lg">
          <h4 className="font-medium">🔔 Notificações</h4>
          
          <FormField
            control={form.control}
            name="send_reminders"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div>
                  <FormLabel>Enviar Lembretes</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Push notifications antes do vencimento
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-send-reminders"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Preview de custos anuais para recorrentes */}
        {isRecorrente && form.watch('valor') > 0 && (
          <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
            <h4 className="text-sm font-medium mb-2">💰 Impacto Anual:</h4>
            <p className="text-lg font-bold">
              {new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(form.watch('valor') * (
                form.watch('frequencia') === 'mensal' ? 12 :
                form.watch('frequencia') === 'bimestral' ? 6 :
                form.watch('frequencia') === 'trimestral' ? 4 : 1
              ))}
            </p>
            <p className="text-xs text-muted-foreground">
              Total anual estimado
            </p>
          </div>
        )}

        {/* Debug de erros */}
        {Object.keys(form.formState.errors).length > 0 && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm font-medium text-destructive mb-2">Erros no formulário:</p>
            <ul className="text-xs text-destructive space-y-1">
              {Object.entries(form.formState.errors).map(([field, error]) => (
                <li key={field}>• {field}: {error?.message}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Ações */}
        <div className="flex space-x-3 pt-4">
          <Button
            type="submit"
            className="flex-1"
            disabled={isLoading || !form.formState.isValid}
            data-testid="button-submit-bill"
          >
            {isLoading ? 'Salvando...' : mode === 'create' ? 'Adicionar Conta' : 'Salvar Alterações'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-testid="button-cancel-bill"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}