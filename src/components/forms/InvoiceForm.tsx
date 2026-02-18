import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';

import { formatCurrency, generateId } from '@/utils';
import { Plus, Trash2, AlertCircle, Receipt } from 'lucide-react';

const lineItemSchema = z.object({
  description: z.string().min(1, 'Description required'),
  quantity: z.coerce.number().min(1, 'Min 1'),
  unitPrice: z.coerce.number().min(0.01, 'Min $0.01'),
});

const invoiceFormSchema = z.object({
  vendorId: z.string().min(1, 'Please select a vendor'),
  description: z.string().min(1, 'Description is required'),
  issueDate: z.string().min(1, 'Issue date is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  currency: z.string().default('USD'),
  lineItems: z.array(lineItemSchema).min(1, 'Add at least one line item'),
  tags: z.string().optional(),
}).refine((data) => data.dueDate >= data.issueDate, {
  message: 'Due date must be on or after issue date',
  path: ['dueDate'],
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

interface InvoiceFormProps {
  onSubmit: (data: InvoiceFormValues & { total: number }) => void;
  onCancel: () => void;
  vendors?: { id: string; name: string }[];
  isSubmitting?: boolean;
}

export function InvoiceForm({ onSubmit, onCancel, vendors = [], isSubmitting }: InvoiceFormProps) {
  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      vendorId: '',
      description: '',
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      currency: 'USD',
      lineItems: [{ description: '', quantity: 1, unitPrice: 0 }],
      tags: '',
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'lineItems' });
  const watchedItems = watch('lineItems');

  const lineTotal = (idx: number) => {
    const item = watchedItems?.[idx];
    if (!item) return 0;
    return (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
  };

  const grandTotal = watchedItems?.reduce(
    (sum, _, idx) => sum + lineTotal(idx),
    0
  ) ?? 0;

  const handleFormSubmit = (data: InvoiceFormValues) => {
    onSubmit({ ...data, total: grandTotal });
  };

  const inputClass = (hasError?: boolean) =>
    `w-full px-3 py-2 text-sm border rounded-lg transition-all focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red placeholder:text-content-muted ${
      hasError ? 'border-red-300 bg-red-50/30' : 'border-gray-300'
    }`;

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5" noValidate>
      {/* Top fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Vendor */}
        <div>
          <label className="block text-sm font-medium text-content-primary mb-1.5">
            Vendor <span className="text-red-500">*</span>
          </label>
          <select
            {...register('vendorId')}
            className={inputClass(!!errors.vendorId)}
          >
            <option value="">Select a vendor...</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>{v.name}</option>
            ))}
          </select>
          {errors.vendorId && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.vendorId.message}
            </p>
          )}
        </div>

        {/* Currency */}
        <div>
          <label className="block text-sm font-medium text-content-primary mb-1.5">Currency</label>
          <select {...register('currency')} className={inputClass()}>
            <option value="USD">USD — US Dollar</option>
            <option value="EUR">EUR — Euro</option>
            <option value="GBP">GBP — British Pound</option>
          </select>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-content-primary mb-1.5">
          Description <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          placeholder="e.g. Q1 Consulting Services"
          {...register('description')}
          className={inputClass(!!errors.description)}
        />
        {errors.description && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {errors.description.message}
          </p>
        )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-content-primary mb-1.5">
            Issue Date <span className="text-red-500">*</span>
          </label>
          <input type="date" {...register('issueDate')} className={inputClass(!!errors.issueDate)} />
          {errors.issueDate && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.issueDate.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-content-primary mb-1.5">
            Due Date <span className="text-red-500">*</span>
          </label>
          <input type="date" {...register('dueDate')} className={inputClass(!!errors.dueDate)} />
          {errors.dueDate && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" /> {errors.dueDate.message}
            </p>
          )}
        </div>
      </div>

      {/* Line Items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-content-primary">
            Line Items <span className="text-red-500">*</span>
          </label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
          >
            Add Item
          </Button>
        </div>

        {errors.lineItems?.root && (
          <p className="mb-2 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> {errors.lineItems.root.message}
          </p>
        )}

        <div className="border border-gray-200 rounded-lg overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-12 gap-2 px-3 py-2 bg-gray-50 border-b border-gray-200">
            <div className="col-span-5 text-xs font-semibold text-content-tertiary uppercase">Description</div>
            <div className="col-span-2 text-xs font-semibold text-content-tertiary uppercase">Qty</div>
            <div className="col-span-2 text-xs font-semibold text-content-tertiary uppercase">Unit Price</div>
            <div className="col-span-2 text-xs font-semibold text-content-tertiary uppercase text-right">Total</div>
            <div className="col-span-1"></div>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {fields.map((field, idx) => (
              <div key={field.id} className="grid grid-cols-12 gap-2 px-3 py-2.5 items-start">
                <div className="col-span-5">
                  <input
                    type="text"
                    placeholder="Item description"
                    {...register(`lineItems.${idx}.description`)}
                    className={`w-full px-2 py-1.5 text-sm border rounded-md focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red ${
                      errors.lineItems?.[idx]?.description ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    min={1}
                    step={1}
                    {...register(`lineItems.${idx}.quantity`)}
                    className={`w-full px-2 py-1.5 text-sm border rounded-md font-mono text-right focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red ${
                      errors.lineItems?.[idx]?.quantity ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    {...register(`lineItems.${idx}.unitPrice`)}
                    className={`w-full px-2 py-1.5 text-sm border rounded-md font-mono text-right focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red ${
                      errors.lineItems?.[idx]?.unitPrice ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                </div>
                <div className="col-span-2 flex items-center justify-end h-[34px]">
                  <span className="text-sm font-semibold text-content-primary font-mono">
                    {formatCurrency(lineTotal(idx))}
                  </span>
                </div>
                <div className="col-span-1 flex items-center justify-center h-[34px]">
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(idx)}
                      className="p-1 rounded text-content-muted hover:text-red-500 hover:bg-red-50 transition-colors"
                      aria-label="Remove line item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Total */}
          <div className="grid grid-cols-12 gap-2 px-3 py-3 bg-gray-50 border-t border-gray-200">
            <div className="col-span-9 text-sm font-semibold text-content-primary text-right">
              Total
            </div>
            <div className="col-span-2 text-right">
              <span className="text-lg font-bold text-content-primary font-mono">
                {formatCurrency(grandTotal)}
              </span>
            </div>
            <div className="col-span-1"></div>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-content-primary mb-1.5">
          Tags <span className="text-xs text-content-muted font-normal">(comma-separated, optional)</span>
        </label>
        <input
          type="text"
          placeholder="e.g. consulting, q1, urgent"
          {...register('tags')}
          className={inputClass()}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <p className="text-xs text-content-muted flex items-center gap-1">
          <Receipt className="w-3.5 h-3.5" />
          Invoice will be created as <span className="font-medium text-content-secondary">Draft</span>
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            Create Invoice
          </Button>
        </div>
      </div>
    </form>
  );
}
