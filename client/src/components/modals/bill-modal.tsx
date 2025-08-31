import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { BillForm } from '@/components/forms/bill-form';
import type { BillFormData } from '@/utils/form-validations';
import { useUI } from '@/contexts/ui-context';
import { useBills } from '@/contexts/bills-context';

export function BillModal() {
  const { modal, closeModal } = useUI();
  const { addBill, updateBill } = useBills();

  const isOpen = modal.isOpen && modal.type === 'bill';
  const mode = modal.mode || 'create';
  const initialData = modal.data;

  const handleSubmit = async (data: BillFormData) => {
    // Transformar dados do formulário para o formato do banco
    const billData = {
      name: data.nome,
      amount: data.valor.toString(),
      dueDate: new Date(data.vencimento),
      category: data.categoria,
      status: 'pending' as const,
      isRecurring: data.recorrente
    };

    if (mode === 'create') {
      await addBill(billData as any);
    } else {
      await updateBill(initialData?.id, billData as any);
    }
    closeModal();
  };

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Nova Conta' : 'Editar Conta'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create' ? 'Cadastre uma nova conta a pagar ou recorrente.' : 'Edite as informações desta conta.'}
          </DialogDescription>
        </DialogHeader>
        
        <BillForm
          mode={mode}
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </DialogContent>
    </Dialog>
  );
}