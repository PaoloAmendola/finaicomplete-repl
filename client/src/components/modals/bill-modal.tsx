import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
    if (mode === 'create') {
      await addBill(data);
    } else {
      await updateBill(initialData?.id, data);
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