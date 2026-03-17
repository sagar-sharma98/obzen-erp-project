import { useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import FormInput from "../../components/common/FormInput";
import { createCompany } from "../../api/company.api";

const initialForm = {
  companyName: "",
  companyEmail: "",
  address: "",
  contactNumber: "",
  gstNumber: "",
  adminFullName: "",
  adminEmail: "",
};

function CompanyCreatePage() {
  const [formData, setFormData] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createdAdmin, setCreatedAdmin] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    setCreatedAdmin(null);

    try {
      const response = await createCompany(formData);
      setMessage(response.message);
      setCreatedAdmin(response.data.companyAdmin);
      setFormData(initialForm);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Company creation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout title="Create Company" subtitle="Add a company and assign its first company admin.">
      <div className="grid gap-6 xl:grid-cols-[1fr_0.4fr]">
        <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-6 shadow-soft">
          <div className="grid gap-4 md:grid-cols-2">
            <FormInput label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange} required />
            <FormInput label="Company Email" name="companyEmail" type="email" value={formData.companyEmail} onChange={handleChange} required />
            <FormInput label="Contact Number" name="contactNumber" value={formData.contactNumber} onChange={handleChange} required />
            <FormInput label="GST Number" name="gstNumber" value={formData.gstNumber} onChange={handleChange} />
            <div className="md:col-span-2">
              <FormInput label="Address" name="address" value={formData.address} onChange={handleChange} required textarea />
            </div>
            <FormInput label="Admin Full Name" name="adminFullName" value={formData.adminFullName} onChange={handleChange} required />
            <FormInput label="Admin Email" name="adminEmail" type="email" value={formData.adminEmail} onChange={handleChange} required />
          </div>

          {message ? <div className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}
          {error ? <div className="mt-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-2xl bg-brand-500 px-6 py-3 font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create Company"}
          </button>
        </form>

        <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-soft">
          <h3 className="text-xl font-semibold">Admin credentials</h3>
          <p className="mt-2 text-sm text-slate-300">
            When a company is created, the backend generates a temporary password for the company admin.
          </p>

          {createdAdmin ? (
            <div className="mt-6 rounded-3xl bg-white/10 p-5">
              <p className="text-sm text-slate-300">Name</p>
              <p className="font-semibold">{createdAdmin.fullName}</p>
              <p className="mt-4 text-sm text-slate-300">Email</p>
              <p className="font-semibold">{createdAdmin.email}</p>
              <p className="mt-4 text-sm text-slate-300">Temporary Password</p>
              <p className="font-semibold">{createdAdmin.tempPassword}</p>
            </div>
          ) : (
            <div className="mt-6 rounded-3xl bg-white/10 p-5 text-sm text-slate-300">
              Create a company to see the generated company admin login details here.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CompanyCreatePage;
