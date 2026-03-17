import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import DataTable from "../../components/common/DataTable";
import Modal from "../../components/common/Modal";
import FormInput from "../../components/common/FormInput";
import StatusBadge from "../../components/common/StatusBadge";
import { createLead, deleteLead, fetchLeads, updateLead } from "../../api/lead.api";
import { leadStatusOptions } from "../../utils/constants";

const initialForm = {
  customerName: "",
  companyName: "",
  phoneNumber: "",
  email: "",
  leadSource: "",
  leadStatus: "New",
  notes: "",
};

function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [editingLead, setEditingLead] = useState(null);
  const [message, setMessage] = useState("");

  const loadLeads = async () => {
    const response = await fetchLeads({ page: 1, limit: 50 });
    setLeads(response.data.items || []);
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const closeModal = () => {
    setOpen(false);
    setEditingLead(null);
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
    if (editingLead) {
      await updateLead(editingLead._id, formData);
      setMessage("Lead updated successfully");
    } else {
      await createLead(formData);
      setMessage("Lead created successfully");
    }
    closeModal();
    loadLeads();
  };

  const handleEdit = (lead) => {
    setEditingLead(lead);
    setFormData({
      customerName: lead.customerName,
      companyName: lead.companyName,
      phoneNumber: lead.phoneNumber,
      email: lead.email,
      leadSource: lead.leadSource,
      leadStatus: lead.leadStatus,
      notes: lead.notes,
    });
    setOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this lead?")) return;
    await deleteLead(id);
    setMessage("Lead deleted successfully");
    loadLeads();
  };

  const columns = [
    { key: "customerName", label: "Customer Name" },
    { key: "companyName", label: "Company Name" },
    { key: "phoneNumber", label: "Phone Number" },
    { key: "email", label: "Email" },
    { key: "leadSource", label: "Lead Source" },
    {
      key: "leadStatus",
      label: "Status",
      render: (row) => <StatusBadge value={row.leadStatus} />,
    },
  ];

  return (
    <DashboardLayout title="Leads" subtitle="Track new customers and move them through the sales pipeline.">
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-3xl bg-white p-5 shadow-soft">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Lead management</h3>
            <p className="text-sm text-slate-500">Create, update, and monitor lead status.</p>
          </div>
          <button type="button" onClick={() => setOpen(true)} className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white">
            Add Lead
          </button>
        </div>

        {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

        <DataTable
          columns={columns}
          rows={leads}
          actions={(row) => (
            <div className="flex gap-2">
              <button type="button" onClick={() => handleEdit(row)} className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700">
                Edit
              </button>
              <button type="button" onClick={() => handleDelete(row._id)} className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700">
                Delete
              </button>
            </div>
          )}
        />

        <Modal title={editingLead ? "Edit Lead" : "Add Lead"} open={open} onClose={closeModal}>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <FormInput label="Customer Name" name="customerName" value={formData.customerName} onChange={handleChange} required />
            <FormInput label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} required />
            <FormInput label="Phone Number" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required />
            <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            <FormInput label="Lead Source" name="leadSource" value={formData.leadSource} onChange={handleChange} required />
            <FormInput label="Lead Status" name="leadStatus" value={formData.leadStatus} onChange={handleChange} options={leadStatusOptions} required />
            <div className="md:col-span-2">
              <FormInput label="Notes" name="notes" value={formData.notes} onChange={handleChange} textarea />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="rounded-2xl bg-brand-500 px-6 py-3 font-semibold text-white">
                {editingLead ? "Update Lead" : "Create Lead"}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  );
}

export default LeadsPage;
