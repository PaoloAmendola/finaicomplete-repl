import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { TransactionForm } from '@/components/forms/transaction-form';
import type { TransactionFormData } from '@/utils/form-validations';
import { useUI } from '@/contexts/ui-context';
import { useTransactions } from '@/contexts/transactions-context';

export function TransactionModal() {
  const { modal, closeModal } = useUI();
  const { addTransaction, updateTransaction } = useTransactions();

  const isOpen = modal.isOpen && modal.type === 'transaction';
  const mode = modal.mode || 'create';
  const initialData = modal.data;

  const handleSubmit = async (data: TransactionFormData) => {
    if (mode === 'create') {
      await addTransaction(data);
    } else {
      await updateTransaction(initialData?.id, data);
    }
    closeModal();
  };

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Nova Transação' : 'Editar Transação'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'create' ? 'Adicione uma nova receita ou despesa ao seu histórico financeiro.' : 'Edite os detalhes desta transação.'}
          </DialogDescription>
        </DialogHeader>
        
        <TransactionForm
          mode={mode}
          initialData={initialData}
          onSubmit={handleSubmit}
          onCancel={closeModal}
        />
      </DialogContent>
    </Dialog>
  );
}