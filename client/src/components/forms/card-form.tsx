import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreditCard, Shield, AlertTriangle, TrendingUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { cardFormSchema, type CardFormData } from '@/utils/form-validations';

interface CardFormProps {
  mode: 'create' | 'edit' | 'view';
  initialData?: Partial<CardFormData>;
  onSubmit: (data: CardFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function CardForm({ mode, initialData, onSubmit, onCancel, isLoading }: CardFormProps) {
  const { toast } = useToast();

  const form = useForm<CardFormData>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: {
      nome: initialData?.nome || '',
      banco: initialData?.banco || '',
      limite_total: initialData?.limite_total || 1000,
      dia_fechamento: initialData?.dia_fechamento || 5,
      dia_vencimento: initialData?.dia_vencimento || 15,
      tipo: initialData?.tipo || 'credito',
      limite_bloqueio: initialData?.limite_bloqueio || 95,
      alerta_limite: initialData?.alerta_limite || 80
    }
  });

  const bancos = [
    'Nubank', 'Inter', 'Itaú', 'Bradesco', 'Banco do Brasil',
    'Santander', 'Caixa', 'XP Investimentos', 'C6 Bank',
    'Original', 'Neon', 'Next', 'Outros'
  ];

  // Watch valores para validações em tempo real
  const limiteTotal = form.watch('limite_total');
  const limiteBloqueio = form.watch('limite_bloqueio');
  const alertaLimite = form.watch('alerta_limite');
  const diaFechamento = form.watch('dia_fechamento');
  const diaVencimento = form.watch('dia_vencimento');

  // Cálculos de limites
  const valorAlerta = (limiteTotal * alertaLimite) / 100;
  const valorBloqueio = (limiteTotal * limiteBloqueio) / 100;

  // Validação visual para dias
  const diasValidos = diaFechamento !== diaVencimento;
  const intervaloAdequado = Math.abs(diaVencimento - diaFechamento) >= 7;

  // Submissão com validações contextuais
  const handleSubmit = async (data: CardFormData) => {
    try {
      // Validação extra: limites muito baixos
      if (data.limite_total < 500) {
        toast({
          title: "⚠️ Atenção",
          description: "Limites muito baixos podem não ser aprovados pelos bancos",
          variant: "destructive"
        });
        return;
      }

      // Validação: configurações de segurança
      if (data.limite_bloqueio - data.alerta_limite < 10) {
        toast({
          title: "⚠️ Configuração de Segurança",
          description: "Recomendamos pelo menos 10% de diferença entre alerta e bloqueio",
          variant: "destructive"
        });
        return;
      }

      await onSubmit(data);
      
      if (mode === 'create') {
        toast({
          title: "✅ Cartão adicionado",
          description: `${data.nome} - Limite R$ ${data.limite_total.toLocaleString('pt-BR')}`
        });
        form.reset();
      } else {
        toast({
          title: "✅ Cartão atualizado",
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
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6" data-testid="card-form">
        {/* Nome do Cartão */}
        <FormField
          control={form.control}
          name="nome"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome do Cartão</FormLabel>
              <FormControl>
                <Input
                  placeholder="Ex: Nubank Roxinho"
                  {...field}
                  data-testid="input-card-name"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Banco */}
        <FormField
          control={form.control}
          name="banco"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Banco</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-card-bank">
                    <SelectValue placeholder="Selecione o banco" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {bancos.map(banco => (
                    <SelectItem key={banco} value={banco}>
                      {banco}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tipo */}
        <FormField
          control={form.control}
          name="tipo"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tipo</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-card-type">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="credito">💳 Cartão de Crédito</SelectItem>
                  <SelectItem value="debito">💳 Cartão de Débito</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Limite Total */}
        <FormField
          control={form.control}
          name="limite_total"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Limite Total</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="1000"
                  step="100"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  data-testid="input-card-limit"
                />
              </FormControl>
              <FormMessage />
              <div className="text-sm text-muted-foreground">
                R$ {limiteTotal.toLocaleString('pt-BR')}
              </div>
            </FormItem>
          )}
        />

        {/* Datas de Fechamento e Vencimento */}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="dia_fechamento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Fechamento</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                    data-testid="input-card-closure-day"
                  />
                </FormControl>
                <FormMessage />
                <div className="text-xs text-muted-foreground">
                  Dia {diaFechamento} do mês
                </div>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dia_vencimento"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vencimento</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min="1"
                    max="31"
                    {...field}
                    onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                    data-testid="input-card-due-day"
                  />
                </FormControl>
                <FormMessage />
                <div className="text-xs text-muted-foreground">
                  Dia {diaVencimento} do mês
                </div>
              </FormItem>
            )}
          />
        </div>

        {/* Validação visual das datas */}
        {!diasValidos && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-destructive" />
            <span className="text-sm text-destructive">
              Fechamento e vencimento devem ser em dias diferentes
            </span>
          </div>
        )}

        {diasValidos && !intervaloAdequado && (
          <div className="p-3 bg-warning/10 border border-warning/20 rounded-lg flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <span className="text-sm text-warning">
              Recomendamos pelo menos 7 dias entre fechamento e vencimento
            </span>
          </div>
        )}

        {/* Configurações de Segurança */}
        <div className="space-y-4 p-4 border rounded-lg">
          <h4 className="font-medium flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>Configurações de Segurança</span>
          </h4>
          
          {/* Alerta de Limite */}
          <FormField
            control={form.control}
            name="alerta_limite"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Alerta de Limite: {alertaLimite}% (R$ {valorAlerta.toFixed(2)})
                </FormLabel>
                <FormControl>
                  <Slider
                    min={50}
                    max={95}
                    step={5}
                    value={[field.value]}
                    onValueChange={(values) => field.onChange(values[0])}
                    className="w-full"
                    data-testid="slider-alert-limit"
                  />
                </FormControl>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>50%</span>
                  <span>95%</span>
                </div>
                <Progress value={alertaLimite} className="h-2" />
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Limite de Bloqueio */}
          <FormField
            control={form.control}
            name="limite_bloqueio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Bloqueio Automático: {limiteBloqueio}% (R$ {valorBloqueio.toFixed(2)})
                </FormLabel>
                <FormControl>
                  <Slider
                    min={85}
                    max={100}
                    step={1}
                    value={[field.value]}
                    onValueChange={(values) => field.onChange(values[0])}
                    className="w-full"
                    data-testid="slider-block-limit"
                  />
                </FormControl>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>85%</span>
                  <span>100%</span>
                </div>
                <Progress value={limiteBloqueio} className="h-2 bg-destructive/20" />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Preview dos Limites */}
        <div className="p-4 bg-muted/30 rounded-lg space-y-3">
          <h4 className="font-medium flex items-center space-x-2">
            <TrendingUp className="w-4 h-4" />
            <span>Preview dos Limites</span>
          </h4>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm">Limite Total:</span>
              <span className="font-medium">R$ {limiteTotal.toLocaleString('pt-BR')}</span>
            </div>
            
            <div className="flex justify-between items-center text-warning">
              <span className="text-sm">Alerta aos:</span>
              <span className="font-medium">R$ {valorAlerta.toFixed(2)} ({alertaLimite}%)</span>
            </div>
            
            <div className="flex justify-between items-center text-destructive">
              <span className="text-sm">Bloqueio aos:</span>
              <span className="font-medium">R$ {valorBloqueio.toFixed(2)} ({limiteBloqueio}%)</span>
            </div>

            <div className="flex justify-between items-center text-success">
              <span className="text-sm">Zona Segura:</span>
              <span className="font-medium">R$ {valorAlerta.toFixed(2)} disponível</span>
            </div>
          </div>

          {/* Barra visual dos limites */}
          <div className="relative w-full h-4 bg-gray-200 rounded-full overflow-hidden">
            <div 
              className="absolute left-0 top-0 h-full bg-success transition-all"
              style={{ width: `${alertaLimite}%` }}
            />
            <div 
              className="absolute top-0 h-full bg-warning transition-all"
              style={{ 
                left: `${alertaLimite}%`, 
                width: `${limiteBloqueio - alertaLimite}%` 
              }}
            />
            <div 
              className="absolute top-0 h-full bg-destructive transition-all"
              style={{ 
                left: `${limiteBloqueio}%`, 
                width: `${100 - limiteBloqueio}%` 
              }}
            />
          </div>
          
          <div className="flex justify-between text-xs">
            <span className="text-success">● Seguro</span>
            <span className="text-warning">● Alerta</span>
            <span className="text-destructive">● Crítico</span>
          </div>
        </div>

        {/* Estimativa de Aprovação */}
        {mode === 'create' && (
          <div className="p-3 bg-info/10 border border-info/20 rounded-lg">
            <h4 className="text-sm font-medium mb-2 flex items-center space-x-2">
              <CreditCard className="w-4 h-4" />
              <span>Estimativa de Aprovação</span>
            </h4>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Probabilidade:</span>
                <span className="font-medium text-success">
                  {limiteTotal <= 5000 ? '95%' : limiteTotal <= 15000 ? '75%' : '45%'}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm">Tempo de análise:</span>
                <span className="font-medium">1-3 dias úteis</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm">Score mínimo:</span>
                <span className="font-medium">
                  {limiteTotal <= 5000 ? '300+' : limiteTotal <= 15000 ? '600+' : '800+'}
                </span>
              </div>
            </div>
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
            disabled={isLoading || !form.formState.isValid || !diasValidos}
            data-testid="button-submit-card"
          >
            {isLoading ? 'Salvando...' : mode === 'create' ? 'Adicionar Cartão' : 'Salvar Alterações'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            data-testid="button-cancel-card"
          >
            Cancelar
          </Button>
        </div>
      </form>
    </Form>
  );
}