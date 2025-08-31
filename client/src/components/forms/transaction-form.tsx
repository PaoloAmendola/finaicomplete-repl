import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarIcon, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { transactionFormSchema, type TransactionFormData, formatCurrency } from '@/utils/form-validations';

interface TransactionFormProps {
  mode: 'create' | 'edit' | 'view';
  initialData?: Partial<TransactionFormData>;
  onSubmit: (data: TransactionFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TransactionForm({ mode, initialData, onSubmit, onCancel, isLoading }: TransactionFormProps) {
  const { toast } = useToast();
  const [tags, setTags] = useState<string[]>(initialData?.tags || []);
  const [newTag, setNewTag] = useState('');

  const form = useForm<TransactionFormData>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: {
      description: initialData?.description || '',
      amount: initialData?.amount || '',
      category: initialData?.category || '',
      type: initialData?.type || 'expense',
      date: initialData?.date || new Date().toISOString().split('T')[0],
      account: initialData?.account || '',
      tags: initialData?.tags || [],
      recurring: initialData?.recurring || false,
      payment_method: initialData?.payment_method || '',
      save_as_template: false,
      notify_on_similar: false,
      apply_budget_rules: true
    }
  });

  const categorias = [
    'Alimentação', 'Transporte', 'Moradia', 'Entretenimento', 
    'Saúde', 'Educação', 'Vestuário', 'Beleza', 'Tecnologia',
    'Investimentos', 'Outros'
  ];

  const metodosPagamento = [
    { value: 'dinheiro', label: '💵 Dinheiro' },
    { value: 'debito', label: '💳 Cartão Débito' },
    { value: 'credito', label: '💳 Cartão Crédito' },
    { value: 'pix', label: '📱 PIX' },
    { value: 'boleto', label: '📄 Boleto' },
    { value: 'transferencia', label: '🏦 Transferência' },
    { value: 'carteira_digital', label: '📲 Carteira Digital' }
  ];

  const contas = [
    'Nubank Conta',
    'Inter Conta',
    'Itaú Conta Corrente',
    'Bradesco Poupança',
    'Carteira'
  ];

  // Formatação automática de valores
  const handleAmountChange = (value: string) => {
    const formatted = formatCurrency(value);
    form.setValue('amount', formatted);
  };

  // Gerenciar tags
  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()];
      setTags(updatedTags);
      form.setValue('tags', updatedTags);
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    const updatedTags = tags.filter(tag => tag !== tagToRemove);
    setTags(updatedTags);
    form.setValue('tags', updatedTags);
  };

  // Submissão do formulário
  const handleSubmit = async (data: TransactionFormData) => {
    try {
      await onSubmit(data);
      
      if (mode === 'create') {
        toast({
          title: "✅ Transação adicionada",
          description: `${data.description} - ${data.amount}`
        });

        // Reset form after create
        form.reset();
        setTags([]);
      } else {
        toast({
          title: "✅ Transação atualizada",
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

  // Validação em tempo real para categoria vs tipo
  const selectedType = form.watch('type');
  const selectedCategory = form.watch('category');

  // Lógica para sugerir categorias baseadas no tipo
  const categoriasRecomendadas = selectedType === 'income' 
    ? ['Salário', 'Freelance', 'Investimentos', 'Outros']
    : categorias;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6" data-testid="transaction-form">
        {/* Tipo da Transação */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-transaction-type">
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="income">📈 Receita</SelectItem>
                  <SelectItem value="expense">📉 Despesa</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Descrição */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: Almoço no restaurante..."
                  {...field}
                  data-testid="input-transaction-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Valor */}
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Valor</FormLabel>
              <FormControl>
                <Input
                  placeholder="R$ 0,00"
                  {...field}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  data-testid="input-transaction-amount"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Categoria */}
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Categoria
                {selectedType === 'income' && (
                  <span className="text-xs text-muted-foreground ml-2">(Receitas)</span>
                )}
              </FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-transaction-category">
                    <SelectValue placeholder="Selecione a categoria" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {categoriasRecomendadas.map(categoria => (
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

        {/* Data */}
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Data</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant="outline"
                      className="justify-start text-left font-normal"
                      data-testid="button-select-date"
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
                    disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Conta/Origem */}
        <FormField
          control={form.control}
          name="account"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Conta</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-transaction-account">
                    <SelectValue placeholder="Selecione a conta" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {contas.map(conta => (
                    <SelectItem key={conta} value={conta}>
                      {conta}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Método de Pagamento */}
        {selectedType === 'expense' && (
          <FormField
            control={form.control}
            name="payment_method"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Método de Pagamento</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-payment-method">
                      <SelectValue placeholder="Como foi pago?" />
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
        )}

        {/* Tags */}
        <div className="space-y-3">
          <Label>Tags (Opcional)</Label>
          <div className="flex space-x-2">
            <Input
              placeholder="Adicionar tag..."
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
              data-testid="input-new-tag"
            />
            <Button type="button" variant="outline" size="icon" onClick={addTag}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <Badge key={tag} variant="secondary" className="flex items-center space-x-1">
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Configurações Avançadas */}
        <div className="space-y-4 p-4 border rounded-lg bg-muted/10">
          <h4 className="font-medium">Configurações</h4>
          
          <FormField
            control={form.control}
            name="recurring"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div>
                  <FormLabel>Transação Recorrente</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Será repetida automaticamente
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-recurring"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="save_as_template"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div>
                  <FormLabel>Salvar como Modelo</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Facilita futuras transações similares
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-save-template"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notify_on_similar"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div>
                  <FormLabel>Notificar Gastos Similares</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Alerta para transações parecidas
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-notify-similar"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="apply_budget_rules"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between">
                <div>
                  <FormLabel>Aplicar Regras de Orçamento</FormLabel>
                  <p className="text-xs text-muted-foreground">
                    Verificar limites da categoria
                  </p>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-budget-rules"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Debug de erros (apenas em desenvolvimento) */}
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
            data-testid="button-submit-transaction"
          >
            {isLoading ? 'Salvando...' : mode === 'create' ? 'Adicionar Transação' : 'Salvar Alterações'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-testid="button-cancel-transaction"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}