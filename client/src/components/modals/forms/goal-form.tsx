import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Target, Loader2, DollarSign, Calendar } from "lucide-react";

const goalSchema = z.object({
  titulo: z.string().min(1, "Título é obrigatório"),
  valor_objetivo: z.number().min(0.01, "Valor deve ser maior que zero"),
  valor_inicial: z.number().optional(),
  data_meta: z.string().min(1, "Data da meta é obrigatória"),
  categoria_meta: z.string().min(1, "Categoria é obrigatória")
});

type GoalFormData = z.infer<typeof goalSchema>;

interface GoalFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const categoriasMeta = [
  "Reserva de Emergência",
  "Viagem",
  "Casa Própria",
  "Veículo",
  "Educação",
  "Aposentadoria",
  "Investimento",
  "Quitação de Dívida",
  "Outros"
];

export default function GoalForm({ onSuccess, onCancel }: GoalFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      valor_inicial: 0
    }
  });

  const watchValorObjetivo = form.watch("valor_objetivo");
  const watchValorInicial = form.watch("valor_inicial");

  const progressoAtual = watchValorObjetivo > 0 ? ((watchValorInicial || 0) / watchValorObjetivo) * 100 : 0;

  const onSubmit = async (data: GoalFormData) => {
    setIsLoading(true);
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast({
        title: "Meta criada com sucesso",
        description: `"${data.titulo}" foi adicionada às suas metas.`,
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao criar meta",
        description: "Não foi possível salvar a meta. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Target className="w-5 h-5 text-info" />
          Nova Meta Financeira
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="titulo">Título da Meta *</Label>
            <Input
              id="titulo"
              placeholder="Ex: Viagem para Europa"
              {...form.register("titulo")}
              data-testid="input-titulo-meta"
              autoFocus
            />
            {form.formState.errors.titulo && (
              <p className="text-sm text-danger mt-1">{form.formState.errors.titulo.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="categoria_meta">Categoria *</Label>
            <Select onValueChange={(value) => form.setValue("categoria_meta", value)}>
              <SelectTrigger data-testid="select-categoria-meta">
                <SelectValue placeholder="Selecione a categoria" />
              </SelectTrigger>
              <SelectContent>
                {categoriasMeta.map((categoria) => (
                  <SelectItem key={categoria} value={categoria}>{categoria}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.categoria_meta && (
              <p className="text-sm text-danger mt-1">{form.formState.errors.categoria_meta.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="valor_objetivo">Valor Objetivo * (R$)</Label>
              <Input
                id="valor_objetivo"
                type="number"
                step="0.01"
                placeholder="0,00"
                {...form.register("valor_objetivo", { valueAsNumber: true })}
                data-testid="input-valor-objetivo"
              />
              {form.formState.errors.valor_objetivo && (
                <p className="text-sm text-danger mt-1">{form.formState.errors.valor_objetivo.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="valor_inicial">Valor Inicial (R$)</Label>
              <Input
                id="valor_inicial"
                type="number"
                step="0.01"
                placeholder="0,00"
                {...form.register("valor_inicial", { valueAsNumber: true })}
                data-testid="input-valor-inicial"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="data_meta">Data da Meta *</Label>
            <Input
              id="data_meta"
              type="date"
              {...form.register("data_meta")}
              data-testid="input-data-meta"
            />
            {form.formState.errors.data_meta && (
              <p className="text-sm text-danger mt-1">{form.formState.errors.data_meta.message}</p>
            )}
          </div>

          {/* Preview da Meta */}
          {watchValorObjetivo > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-4 h-4" />
                <span className="font-medium">Preview da Meta</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Valor Inicial:</span>
                  <span className="font-medium">R$ {(watchValorInicial || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Valor Objetivo:</span>
                  <span className="font-medium text-info">R$ {watchValorObjetivo.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Falta:</span>
                  <span className="font-medium text-warning">
                    R$ {(watchValorObjetivo - (watchValorInicial || 0)).toFixed(2)}
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Progresso:</span>
                    <span>{progressoAtual.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-muted-foreground/20 rounded-full h-2">
                    <div 
                      className="bg-info h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(progressoAtual, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-info hover:bg-info/90 text-white"
              data-testid="btn-salvar-meta"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Criar Meta"
              )}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              data-testid="btn-cancelar-meta"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}