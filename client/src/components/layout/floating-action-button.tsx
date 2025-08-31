import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function FloatingActionButton() {
  const { toast } = useToast();

  const handleAddTransaction = () => {
    toast({
      title: "Adicionar Transação",
      description: "Funcionalidade em desenvolvimento",
    });
  };

  return (
    <Button
      className="floating-action-button"
      onClick={handleAddTransaction}
      data-testid="fab-add-transaction"
    >
      <Plus className="w-6 h-6 text-primary-foreground" />
    </Button>
  );
}
