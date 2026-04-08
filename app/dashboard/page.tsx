"use client";

import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearSession, getToken, getUser } from '@/lib/auth';
import {
  createInvoice,
  deleteInvoice,
  getInvoiceSummary,
  getInvoices,
  type Invoice,
  type InvoiceInput,
  type InvoiceStatus,
  type InvoiceSummary,
  updateInvoice,
} from '@/lib/api';
import { InvoiceAssistantWidget } from './invoice-assistant-widget';

type StatusFilter = 'ALL' | InvoiceStatus;

const initialForm: InvoiceInput = {
  invoiceNumber: '',
  customerName: '',
  amount: 0,
  status: 'DRAFT',
  invoiceDate: '',
  dueDate: '',
  notes: '',
};

export default function DashboardPage() {
  const router = useRouter();
  const currentUser = getUser();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState<InvoiceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');

  const [form, setForm] = useState<InvoiceInput>(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const tabs: StatusFilter[] = useMemo(() => ['ALL', 'DRAFT', 'OPEN', 'PAID', 'OVERDUE'], []);

  const getApiErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error)) {
      const message = error.response?.data?.message;

      if (Array.isArray(message) && message.length > 0) {
        return message.join(', ');
      }

      if (typeof message === 'string' && message.trim().length > 0) {
        return message;
      }
    }

    return fallback;
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [invoiceList, invoiceSummary] = await Promise.all([
        getInvoices({
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          search: search || undefined,
        }),
        getInvoiceSummary(),
      ]);

      setInvoices(invoiceList);
      setSummary(invoiceSummary);
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Failed to load dashboard data. Please login again.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }

    loadData();
  }, [router]);

  useEffect(() => {
    if (!getToken()) {
      return;
    }

    loadData();
  }, [search, statusFilter]);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleFormChange = (key: keyof InvoiceInput, value: string) => {
    if (key === 'amount') {
      const normalized = value.replace(/,/g, '').trim();
      const parsedAmount = Number(normalized);

      setForm((prev) => ({
        ...prev,
        amount: Number.isFinite(parsedAmount) ? parsedAmount : 0,
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (editingId) {
        await updateInvoice(editingId, form);
      } else {
        await createInvoice(form);
      }

      resetForm();
      await loadData();
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Could not save invoice. Check fields and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingId(invoice.id);
    setForm({
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      amount: Number(invoice.amount),
      status: invoice.status,
      invoiceDate: invoice.invoiceDate,
      dueDate: invoice.dueDate,
      notes: invoice.notes ?? '',
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteInvoice(id);
      await loadData();
    } catch (error: unknown) {
      setError(getApiErrorMessage(error, 'Could not delete invoice.'));
    }
  };

  const handleLogout = () => {
    clearSession();
    router.push('/login');
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 flex-col bg-indigo-600 p-6 text-white md:flex">
          <h2 className="mb-8 text-xl font-bold">Skill Tech</h2>
          <nav className="space-y-3 text-sm">
            <p className="rounded bg-indigo-500 px-3 py-2">Invoices</p>
            <Link href="/profile" className="block rounded px-3 py-2 text-indigo-100 hover:bg-indigo-500">
              Profile
            </Link>
          </nav>
        </aside>

        <section className="flex-1 p-4 md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Invoices</h1>
              <p className="text-sm text-slate-600">
                Logged in as {currentUser?.name ?? 'User'} ({currentUser?.email ?? ''})
              </p>
            </div>
            <button
              className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          {summary && (
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-white p-4 shadow-sm">
                <p className="text-2xl font-semibold text-slate-900">Rs {summary.totalAmount.toFixed(2)}</p>
                <p className="text-sm text-slate-500">Total</p>
              </div>
              <div className="rounded-lg bg-white p-4 shadow-sm">
                <p className="text-2xl font-semibold text-slate-900">Rs {summary.openAmount.toFixed(2)}</p>
                <p className="text-sm text-slate-500">Open</p>
              </div>
              <div className="rounded-lg bg-white p-4 shadow-sm">
                <p className="text-2xl font-semibold text-slate-900">Rs {summary.draftAmount.toFixed(2)}</p>
                <p className="text-sm text-slate-500">Draft</p>
              </div>
            </div>
          )}

          <div className="mb-6 rounded-lg bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-slate-900">
              {editingId ? 'Edit Invoice' : 'New Invoice'}
            </h2>
            <form className="grid grid-cols-1 gap-3 md:grid-cols-3" onSubmit={handleSubmit}>
              <input
                className="rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                placeholder="Invoice Number"
                value={form.invoiceNumber}
                onChange={(e) => handleFormChange('invoiceNumber', e.target.value)}
                required
              />
              <input
                className="rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                placeholder="Customer Name"
                value={form.customerName}
                onChange={(e) => handleFormChange('customerName', e.target.value)}
                required
              />
              <input
                className="rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                placeholder="Amount"
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => handleFormChange('amount', e.target.value)}
                required
              />
              <input
                className="rounded border border-slate-300 p-2 font-bold text-black"
                type="date"
                value={form.invoiceDate}
                onChange={(e) => handleFormChange('invoiceDate', e.target.value)}
                required
              />
              <input
                className="rounded border border-slate-300 p-2 font-bold text-black"
                type="date"
                value={form.dueDate}
                onChange={(e) => handleFormChange('dueDate', e.target.value)}
                required
              />
              <select
                className="rounded border border-slate-300 p-2 font-bold text-black"
                value={form.status}
                onChange={(e) => handleFormChange('status', e.target.value)}
              >
                <option value="DRAFT">DRAFT</option>
                <option value="OPEN">OPEN</option>
                <option value="PAID">PAID</option>
                <option value="OVERDUE">OVERDUE</option>
              </select>
              <textarea
                className="md:col-span-3 rounded border border-slate-300 p-2 font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                placeholder="Notes"
                value={form.notes ?? ''}
                onChange={(e) => handleFormChange('notes', e.target.value)}
              />
              <div className="md:col-span-3 flex gap-2">
                <button
                  className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-60"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editingId ? 'Update Invoice' : 'Create Invoice'}
                </button>
                {editingId && (
                  <button
                    className="rounded border border-slate-300 px-4 py-2 text-slate-700"
                    type="button"
                    onClick={resetForm}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="rounded-lg bg-white p-4 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  className={`rounded px-3 py-1 text-sm font-bold ${
                    statusFilter === tab
                      ? 'bg-indigo-100 text-black'
                      : 'bg-slate-100 text-black hover:bg-slate-200'
                  }`}
                  onClick={() => setStatusFilter(tab)}
                >
                  {tab}
                </button>
              ))}

              <input
                className="ml-auto rounded border border-slate-300 p-2 text-sm font-bold text-black placeholder:font-semibold placeholder:text-slate-500"
                placeholder="Search customer or invoice number"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {loading && <p className="text-slate-600">Loading invoices...</p>}
            {error && <p className="mb-2 rounded bg-red-100 p-2 text-sm text-red-700">{error}</p>}

            {!loading && (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-black">
                      <th className="py-2 font-bold">Invoice #</th>
                      <th className="py-2 font-bold">Customer</th>
                      <th className="py-2 font-bold">Amount</th>
                      <th className="py-2 font-bold">Status</th>
                      <th className="py-2 font-bold">Invoice Date</th>
                      <th className="py-2 font-bold">Due Date</th>
                      <th className="py-2 font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b border-slate-100">
                        <td className="py-2 font-bold text-black">{invoice.invoiceNumber}</td>
                        <td className="py-2 font-bold text-black">{invoice.customerName}</td>
                        <td className="py-2 font-bold text-black">Rs {Number(invoice.amount).toFixed(2)}</td>
                        <td className="py-2 font-bold text-black">{invoice.status}</td>
                        <td className="py-2 font-bold text-black">{invoice.invoiceDate}</td>
                        <td className="py-2 font-bold text-black">{invoice.dueDate}</td>
                        <td className="py-2">
                          <div className="flex gap-2">
                            <button
                              className="rounded bg-amber-100 px-2 py-1 font-bold text-amber-700"
                              onClick={() => handleEdit(invoice)}
                            >
                              Edit
                            </button>
                            <button
                              className="rounded bg-red-100 px-2 py-1 font-bold text-red-700"
                              onClick={() => handleDelete(invoice.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {invoices.length === 0 && (
                      <tr>
                        <td className="py-4 font-bold text-black" colSpan={7}>
                          No invoices found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
      <InvoiceAssistantWidget />
    </main>
  );
}
