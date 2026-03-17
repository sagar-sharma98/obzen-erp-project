import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import LineItemsEditor from "../../components/common/LineItemsEditor";
import StatusBadge from "../../components/common/StatusBadge";
import {
  createInvoice,
  deleteInvoice,
  downloadInvoicePdf,
  fetchInvoices,
  sendInvoiceEmail,
  updateInvoice,
} from "../../api/invoice.api";
import { paymentStatusOptions } from "../../utils/constants";
import { downloadBlobFile } from "../../utils/files";
import { formatCurrency, formatDate, toInputDate } from "../../utils/formatters";

const initialForm = {
  invoiceNumber: "",
  customerName: "",
  paymentStatus: "Pending",
  issuedDate: "",
  dueDate: "",
  items: [{ name: "", quantity: 1, unitPrice: 0, taxPercent: 0 }],
};

function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [open, setOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState("");
  const [sendingId, setSendingId] = useState("");
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");

  const totalPreview = useMemo(() => {
    return formData.items.reduce((sum, item) => {
      const quantity = Number(item.quantity || 0);
      const unitPrice = Number(item.unitPrice || 0);
      const taxPercent = Number(item.taxPercent || 0);
      const subTotal = quantity * unitPrice;
      return sum + subTotal + (subTotal * taxPercent) / 100;
    }, 0);
  }, [formData.items]);

  const loadInvoices = async () => {
    const response = await fetchInvoices();
    setInvoices(response.data.items || []);
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const closeModal = () => {
    setOpen(false);
    setEditingInvoice(null);
    setFormData(initialForm);
  };

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (editingInvoice) {
      await updateInvoice(editingInvoice._id, formData);
      setMessage("Invoice updated successfully");
    } else {
      await createInvoice(formData);
      setMessage("Invoice created successfully");
    }
    closeModal();
    loadInvoices();
  };

  const handleEdit = (invoice) => {
    setEditingInvoice(invoice);
    setFormData({
      invoiceNumber: invoice.invoiceNumber,
      customerName: invoice.customerName,
      paymentStatus: invoice.paymentStatus,
      issuedDate: toInputDate(invoice.issuedDate),
      dueDate: toInputDate(invoice.dueDate),
      items: invoice.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxPercent: item.taxPercent,
      })),
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this invoice?")) return;
    await deleteInvoice(id);
    setMessage("Invoice deleted successfully");
    loadInvoices();
  };

  const handleDownload = async (id, invoiceNumber) => {
    const blob = await downloadInvoicePdf(id);
    downloadBlobFile(blob, `invoice-${invoiceNumber}.pdf`);
  };

  const handleSendEmail = async (invoiceId) => {
    if (!emailTarget) {
      setMessage("Enter email in the email box before sending");
      return;
    }

    setSendingId(invoiceId);
    try {
      await sendInvoiceEmail(invoiceId, { email: emailTarget });
      setMessage("Invoice email sent successfully");
    } catch (error) {
      setMessage(error.response?.data?.message || "Invoice email failed");
    } finally {
      setSendingId("");
    }
  };

  const columns = [
    { key: "invoiceNumber", label: "Invoice Number" },
    { key: "customerName", label: "Customer Name" },
    {
      key: "issuedDate",
      label: "Issued Date",
      render: (row) => formatDate(row.issuedDate),
    },
    {
      key: "dueDate",
      label: "Due Date",
      render: (row) => formatDate(row.dueDate),
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      render: (row) => formatCurrency(row.totalAmount),
    },
    {
      key: "paymentStatus",
      label: "Payment Status",
      render: (row) => <StatusBadge value={row.paymentStatus} />,
    },
  ];

  return (
    <DashboardLayout title="Invoices" subtitle="Generate invoices, download PDFs, and send invoices by email.">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Invoice list</h3>
            <p className="text-sm text-slate-500">Manage billing details and track payment status.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="email"
              value={emailTarget}
              onChange={(event) => setEmailTarget(event.target.value)}
              placeholder="Recipient email"
              className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
            />
            <button type="button" onClick={() => setOpen(true)} className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white">
              Create Invoice
            </button>
          </div>
        </div>

        {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

        <DataTable
          columns={columns}
          rows={invoices}
          actions={(row) => (
            <div className="space-y-2">
              <div className="flex gap-2">
                <button type="button" onClick={() => handleEdit(row)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(row._id)} className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700">
                  Delete
                </button>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => handleDownload(row._id, row.invoiceNumber)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleSendEmail(row._id)}
                  className="rounded-xl bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-700"
                >
                  {sendingId === row._id ? "Sending..." : "Email"}
                </button>
              </div>
            </div>
          )}
        />

        <Modal title={editingInvoice ? "Edit Invoice" : "Create Invoice"} open={open} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormInput label="Invoice Number" name="invoiceNumber" value={formData.invoiceNumber} onChange={handleChange} required />
              <FormInput label="Customer Name" name="customerName" value={formData.customerName} onChange={handleChange} required />
              <FormInput label="Payment Status" name="paymentStatus" value={formData.paymentStatus} onChange={handleChange} options={paymentStatusOptions} required />
              <FormInput label="Issued Date" name="issuedDate" type="date" value={formData.issuedDate} onChange={handleChange} required />
              <FormInput label="Due Date" name="dueDate" type="date" value={formData.dueDate} onChange={handleChange} required />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium text-slate-700">Items</p>
              <LineItemsEditor
                items={formData.items}
                onChange={(items) => setFormData((prev) => ({ ...prev, items }))}
              />
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 text-sm font-medium text-slate-700">
              Total preview: {formatCurrency(totalPreview)}
            </div>

            <button type="submit" className="rounded-2xl bg-brand-500 px-6 py-3 font-semibold text-white">
              {editingInvoice ? "Update Invoice" : "Create Invoice"}
            </button>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

export default InvoicesPage;
