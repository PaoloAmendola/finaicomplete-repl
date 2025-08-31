import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { CardForm } from '@/components/forms/card-form';
import type { CardFormData } from '@/utils/form-validations';
import { useUI } from '@/contexts/ui-context';
import { useCreditCards } from '@/contexts/credit-cards-context';

export function CardModal() {
  const { modal, closeModal } = useUI();
  const { addCard, updateCard } = useCreditCards();

  const isOpen = modal.isOpen && modal.type === 'card';
  const mode = modal.mode || 'create';
  const initialData = modal.data;

  const handleSubmit = async (data: any) => {
    if (mode === 'create') {
      await addCard(data);
    } else {
      await updateCard(initialData?.id, data);
    }
    closeModal();
  };

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Novo Cartão' : 'Editar Cartão'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create' ? 'Cadastre um novo cartão de crédito para monitoramento.' : 'Edite as informações deste cartão.'}
          </DialogDescription>
        </DialogHeader>
        
        <CardForm
          mode={mode}
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </DialogContent>
    </Dialog>
  );
}