import { Check, MapPin, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { Address } from '../types';
import { normalizeIndianPhoneDigits, validateIndianMobile } from '../utils/format';

interface AddressSheetProps {
  open: boolean;
  addresses: Address[];
  selectedAddressId: string | null;
  onSelect: (id: string) => void;
  onSave: (address: Address) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const EMPTY_FORM: Omit<Address, 'id'> = {
  label: 'Home',
  recipientName: '',
  phone: '',
  line1: '',
  landmark: '',
  city: '',
  pincode: '',
};

export function AddressSheet({
  open,
  addresses,
  selectedAddressId,
  onSelect,
  onSave,
  onDelete,
  onClose,
}: AddressSheetProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<Address, 'id'>>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  const startNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setShowForm(true);
  };

  const startEdit = (addr: Address) => {
    setEditingId(addr.id);
    setForm({
      label: addr.label,
      recipientName: addr.recipientName,
      phone: addr.phone.replace(/\D/g, '').slice(-10),
      line1: addr.line1,
      landmark: addr.landmark ?? '',
      city: addr.city,
      pincode: addr.pincode,
    });
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.recipientName.trim()) {
      setFormError('Enter recipient name.');
      return;
    }
    const phoneCheck = validateIndianMobile(form.phone);
    if (!phoneCheck.valid) {
      setFormError(phoneCheck.error ?? 'Enter a valid 10-digit mobile number.');
      return;
    }
    if (form.line1.trim().length < 6) {
      setFormError('Enter a complete street address or flat number.');
      return;
    }
    if (!form.city.trim()) {
      setFormError('Enter city or locality.');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setFormError('Enter a valid 6-digit pincode.');
      return;
    }

    const id = editingId ?? `addr-${Date.now()}`;
    onSave({
      id,
      ...form,
      recipientName: form.recipientName.trim(),
      phone: `+91${form.phone}`,
      line1: form.line1.trim(),
      landmark: form.landmark?.trim() || undefined,
      city: form.city.trim(),
      pincode: form.pincode.trim(),
    });
    setShowForm(false);
    setEditingId(null);
    setFormError(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delivery addresses"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[85vh] flex flex-col bg-white dark:bg-[#141720] rounded-t-3xl sm:rounded-2xl border border-[#E8EAF0] dark:border-[#252A38] animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[#D1D5DB] dark:bg-[#374151] mx-auto mt-3 sm:hidden" />

        <div className="px-5 py-4 flex items-center justify-between border-b border-[#E8EAF0] dark:border-[#252A38]">
          <h2 className="font-display font-bold text-base text-[#111827] dark:text-[#F3F4F8]">
            {showForm ? (editingId ? 'Edit Address' : 'Add Delivery Address') : 'Select Delivery Address'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address selector"
            className="w-9 h-9 -mr-2 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F4F5F9] dark:hover:bg-[#181C26] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {showForm ? (
            <form id="address-form" onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <span className="block text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] mb-1.5">
                  Address Label
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Home', 'Work', 'Other'] as const).map((label) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, label }))}
                      className={`h-10 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        form.label === label
                          ? 'border-[#7C4DFF] bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] dark:text-[#C5B3FF]'
                          : 'border-[#E8EAF0] dark:border-[#252A38] text-[#6B7280] dark:text-[#9EA6B8]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                    Full Name
                  </span>
                  <input
                    type="text"
                    value={form.recipientName}
                    onChange={(e) => setForm((f) => ({ ...f, recipientName: e.target.value }))}
                    placeholder="e.g. Aarav Sharma"
                    className="mt-1 w-full h-11 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                    Mobile (+91)
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: normalizeIndianPhoneDigits(e.target.value) }))
                    }
                    placeholder="10-digit number"
                    className="mt-1 w-full h-11 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm tabular-nums text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                  Flat / House / Street Address
                </span>
                <textarea
                  rows={2}
                  value={form.line1}
                  onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))}
                  placeholder="House no., building, area"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none resize-none"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                  Landmark (optional)
                </span>
                <input
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
                  placeholder="Near metro gate, park, etc."
                  className="mt-1 w-full h-11 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                    City
                  </span>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="New Delhi"
                    className="mt-1 w-full h-11 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8]">
                    Pincode
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.pincode}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      }))
                    }
                    placeholder="110035"
                    className="mt-1 w-full h-11 px-3 rounded-xl bg-[#F4F5F9] dark:bg-[#181C26] text-sm tabular-nums text-[#111827] dark:text-[#F3F4F8] border border-transparent focus:border-[#7C4DFF] outline-none"
                  />
                </label>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#DC2626] dark:text-[#F87171]">
                  {formError}
                </p>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setFormError(null);
                  }}
                  className="flex-1 h-11 rounded-xl border border-[#E8EAF0] dark:border-[#252A38] text-sm font-semibold text-[#111827] dark:text-[#F3F4F8] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-11 rounded-xl bg-[#7C4DFF] hover:bg-[#6A3BF0] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Address
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {addresses.length === 0 ? (
                <div className="py-8 text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF] flex items-center justify-center mb-3">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <p className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8]">
                    No saved addresses yet
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-1">
                    Add a delivery address to continue with your order.
                  </p>
                </div>
              ) : (
                addresses.map((addr) => {
                  const selected = addr.id === selectedAddressId;
                  return (
                    <div
                      key={addr.id}
                      className={`rounded-2xl border p-3.5 transition-colors ${
                        selected
                          ? 'border-[#7C4DFF] bg-[#F7F4FF] dark:bg-[#1E1A33]'
                          : 'border-[#E8EAF0] dark:border-[#252A38] bg-white dark:bg-[#141720]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(addr.id);
                          onClose();
                        }}
                        className="w-full text-left flex items-start gap-3 cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-[#7C4DFF] text-white'
                              : 'bg-[#F2EDFF] dark:bg-[#271F45] text-[#7C4DFF]'
                          }`}
                        >
                          {selected ? <Check className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display font-semibold text-sm text-[#111827] dark:text-[#F3F4F8]">
                              {addr.label}
                            </span>
                            <span className="text-[11px] text-[#6B7280] dark:text-[#9EA6B8] tabular-nums">
                              {addr.pincode}
                            </span>
                          </div>
                          <p className="text-xs text-[#6B7280] dark:text-[#9EA6B8] mt-0.5 leading-relaxed">
                            {addr.line1}
                            {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city}
                          </p>
                          <p className="text-[11px] text-[#9CA3AF] dark:text-[#6C7489] mt-1 tabular-nums">
                            {addr.recipientName} · {addr.phone}
                          </p>
                        </div>
                      </button>

                      <div className="mt-2.5 pt-2.5 border-t border-[#E8EAF0] dark:border-[#252A38] flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(addr)}
                          className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#6B7280] dark:text-[#9EA6B8] hover:text-[#111827] dark:hover:text-[#F3F4F8] hover:bg-[#F4F5F9] dark:hover:bg-[#181C26] flex items-center gap-1 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(addr.id)}
                          className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:bg-[#FEF2F2] dark:hover:bg-[#2C1616] flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              <button
                type="button"
                onClick={startNew}
                className="w-full h-11 rounded-xl border border-dashed border-[#C7B8FF] dark:border-[#4D3E85] bg-[#F8F5FF] dark:bg-[#1A162B] text-[#7C4DFF] dark:text-[#C5B3FF] text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-[#F2EDFF] dark:hover:bg-[#231D3B] transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add New Address
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
