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
import { CreditCard, Loader2, Info } from "lucide-react";

const cardSchema = z.object({
  nome: z.string().min(1, "Nome do cartão é obrigatório"),
  bandeira: z.string().min(1, "Bandeira é obrigatória"),
  limite_total: z.number().min(0.01, "Limite deve ser maior que zero"),
  dia_fechamento: z.number().min(1).max(31),
  dia_vencimento: z.number().min(1).max(31)
});

type CardFormData = z.infer<typeof cardSchema>;

interface CardFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const bandeiras = [
  "Visa",
  "Mastercard", 
  "American Express",
  "Elo",
  "Hipercard",
  "Diners Club",
  "Outros"
];

export default function CardForm({ onSuccess, onCancel }: CardFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<CardFormData>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      dia_fechamento: 5,
      dia_vencimento: 10
    }
  });

  const watchDiaFechamento = form.watch("dia_fechamento");
  const watchDiaVencimento = form.watch("dia_vencimento");
  const watchLimite = form.watch("limite_total");

  const onSubmit = async (data: CardFormData) => {
    setIsLoading(true);
    try {
      // Simular salvamento
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast({
        title: "Cartão adicionado com sucesso",
        description: `"${data.nome}" foi adicionado aos seus cartões.`,
      });
      
      onSuccess();
    } catch (error) {
      toast({
        title: "Erro ao adicionar cartão",
        description: "Não foi possível salvar o cartão. Tente novamente.",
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
          <CreditCard className="w-5 h-5 text-warning" />
          Novo Cartão de Crédito
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="nome">Nome do Cartão *</Label>
            <Input
              id="nome"
              placeholder="Ex: Nubank, Inter, Itaú"
              {...form.register("nome")}
              data-testid="input-nome-cartao"
              autoFocus
            />
            {form.formState.errors.nome && (
              <p className="text-sm text-danger mt-1">{form.formState.errors.nome.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="bandeira">Bandeira *</Label>
              <Select onValueChange={(value) => form.setValue("bandeira", value)}>
                <SelectTrigger data-testid="select-bandeira">
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {bandeiras.map((bandeira) => (
                    <SelectItem key={bandeira} value={bandeira}>{bandeira}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.bandeira && (
                <p className="text-sm text-danger mt-1">{form.formState.errors.bandeira.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="limite_total">Limite Total * (R$)</Label>
              <Input
                id="limite_total"
                type="number"
                step="0.01"
                placeholder="0,00"
                {...form.register("limite_total", { valueAsNumber: true })}
                data-testid="input-limite"
              />
              {form.formState.errors.limite_total && (
                <p className="text-sm text-danger mt-1">{form.formState.errors.limite_total.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dia_fechamento">Dia Fechamento *</Label>
              <Input
                id="dia_fechamento"
                type="number"
                min="1"
                max="31"
                {...form.register("dia_fechamento", { valueAsNumber: true })}
                data-testid="input-dia-fechamento"
              />
              {form.formState.errors.dia_fechamento && (
                <p className="text-sm text-danger mt-1">{form.formState.errors.dia_fechamento.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="dia_vencimento">Dia Vencimento *</Label>
              <Input
                id="dia_vencimento"
                type="number"
                min="1"
                max="31"
                {...form.register("dia_vencimento", { valueAsNumber: true })}
                data-testid="input-dia-vencimento"
              />
              {form.formState.errors.dia_vencimento && (
                <p className="text-sm text-danger mt-1">{form.formState.errors.dia_vencimento.message}</p>
              )}
            </div>
          </div>

          {/* Preview do Cartão */}
          {watchLimite > 0 && (
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4" />
                <span className="font-medium">Preview do Cartão</span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Limite Total:</span>
                  <span className="font-medium text-warning">R$ {watchLimite.toLocaleString('pt-BR')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dia Fechamento:</span>
                  <span className="font-medium">Dia {watchDiaFechamento}</span>
                </div>
                <div className="flex justify-between">
                  <span>Dia Vencimento:</span>
                  <span className="font-medium">Dia {watchDiaVencimento}</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  💡 As compras feitas até o dia {watchDiaFechamento} vencem no dia {watchDiaVencimento} do mês seguinte
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-warning hover:bg-warning/90 text-black"
              data-testid="btn-salvar-cartao"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Adicionar Cartão"
              )}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              data-testid="btn-cancelar-cartao"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}