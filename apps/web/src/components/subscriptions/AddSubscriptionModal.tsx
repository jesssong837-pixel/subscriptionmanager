import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Subscription, POPULAR_SERVICES } from '../../types';
import Modal from '../ui/Modal';
import ServicePicker from './ServicePicker';
import SubscriptionForm from './SubscriptionForm';

type FormData = Omit<Subscription, 'id' | 'createdAt' | 'updatedAt'>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: FormData) => void;
}

export default function AddSubscriptionModal({ isOpen, onClose, onAdd }: Props) {
  const [step, setStep] = useState<'pick' | 'form'>('pick');
  const [selected, setSelected] = useState<typeof POPULAR_SERVICES[0] | null>(null);

  function handleSelect(service: typeof POPULAR_SERVICES[0]) {
    setSelected(service);
    setStep('form');
  }

  function handleClose() {
    setStep('pick');
    setSelected(null);
    onClose();
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={step === 'pick' ? 'Add subscription' : (selected?.name ?? 'Custom subscription')}
      maxWidth={step === 'pick' ? 'max-w-xl' : 'max-w-lg'}
    >
      {step === 'pick' ? (
        <ServicePicker
          onSelect={handleSelect}
          onCustom={() => { setSelected(null); setStep('form'); }}
        />
      ) : (
        <>
          <button
            onClick={() => setStep('pick')}
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-4 -mt-1"
          >
            <ArrowLeft size={14} /> Back to services
          </button>

          <SubscriptionForm
            initial={selected ? {
              name:     selected.name,
              color:    selected.color,
              category: selected.category,
              website:  selected.website,
            } : undefined}
            onSubmit={(data) => { onAdd(data); handleClose(); }}
            onCancel={handleClose}
            submitLabel="Add subscription"
          />
        </>
      )}
    </Modal>
  );
}
