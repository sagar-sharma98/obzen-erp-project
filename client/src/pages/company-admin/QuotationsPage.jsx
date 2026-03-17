import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import LineItemsEditor from "../../components/common/LineItemsEditor";
import StatusBadge from "../../components/common/StatusBadge";
import {
  createQuotation,
  deleteQuotation,
  downloadQuotationPdf,
  fetchQuotations,
  sendQuotationEmail,
  updateQuotation,
} from "../../api/quotation.api";
import { quotationStatusOptions } from "../../utils/constants";
import { downloadBlobFile } from "../../utils/files";
import { formatCurrency, formatDate, toInputDate } from "../../utils/formatters";

const initialForm = {
  customerName: "",
  validityDate: "",
  status: "Draft",
  items: [{ name: "", quantity: 1, unitPrice: 0, taxPercent: 0 }],
};

function QuotationsPage() {
  const [quotations, setQuotations] = useState([]);
  const [open, setOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState("");
  const [sendingId, setSendingId] = useState("");
  const [editingQuotation, setEditingQuotation] = useState(null);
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

  const loadQuotations = async () => {
    const response = await fetchQuotations();
    setQuotations(response.data.items || []);
  };

  useEffect(() => {
    loadQuotations();
  }, []);

  const closeModal = () => {
    setOpen(false);
    setEditingQuotation(null);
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
    if (editingQuotation) {
      await updateQuotation(editingQuotation._id, formData);
      setMessage("Quotation updated successfully");
    } else {
      await createQuotation(formData);
      setMessage("Quotation created successfully");
    }
    closeModal();
    loadQuotations();
  };

  const handleEdit = (quotation) => {
    setEditingQuotation(quotation);
    setFormData({
      customerName: quotation.customerName,
      validityDate: toInputDate(quotation.validityDate),
      status: quotation.status,
      items: quotation.items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxPercent: item.taxPercent,
      })),
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this quotation?")) return;
    await deleteQuotation(id);
    setMessage("Quotation deleted successfully");
    loadQuotations();
  };

  const handleDownload = async (id) => {
    const blob = await downloadQuotationPdf(id);
    downloadBlobFile(blob, `quotation-${id}.pdf`);
  };

  const handleSendEmail = async (quotationId) => {
    if (!emailTarget) {
      setMessage("Enter email in the email box before sending");
      return;
    }

    setSendingId(quotationId);
    try {
      await sendQuotationEmail(quotationId, { email: emailTarget });
      setMessage("Quotation email sent successfully");
    } catch (error) {
      setMessage(error.response?.data?.message || "Quotation email failed");
    } finally {
      setSendingId("");
    }
  };

  const columns = [
    { key: "customerName", label: "Customer Name" },
    {
      key: "validityDate",
      label: "Validity Date",
      render: (row) => formatDate(row.validityDate),
    },
    {
      key: "totalAmount",
      label: "Total Amount",
      render: (row) => formatCurrency(row.totalAmount),
    },
    {
      key: "status",
      label: "Status",
      render: (row) => <StatusBadge value={row.status} />,
    },
  ];

  return (
    <DashboardLayout title="Quotations" subtitle="Create quotations, export them to PDF, and send them by email.">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-soft md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Quotation list</h3>
            <p className="text-sm text-slate-500">Use item rows to calculate totals automatically on the backend.</p>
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
              Create Quotation
            </button>
          </div>
        </div>

        {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

        <DataTable
          columns={columns}
          rows={quotations}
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
                <button type="button" onClick={() => handleDownload(row._id)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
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

        <Modal title={editingQuotation ? "Edit Quotation" : "Create Quotation"} open={open} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormInput label="Customer Name" name="customerName" value={formData.customerName} onChange={handleChange} required />
              <FormInput label="Validity Date" name="validityDate" type="date" value={formData.validityDate} onChange={handleChange} required />
              <FormInput label="Status" name="status" value={formData.status} onChange={handleChange} options={quotationStatusOptions} required />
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
              {editingQuotation ? "Update Quotation" : "Create Quotation"}
            </button>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

export default QuotationsPage;
