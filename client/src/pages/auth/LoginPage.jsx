import { useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getDefaultRouteByRole } from "../../utils/formatters";
import { fetchPublicCompanies } from "../../api/auth.api";
import { ROLES } from "../../utils/constants";

const initialRegisterForm = {
  role: ROLES.EMPLOYEE,
  fullName: "",
  email: "",
  password: "",
  companyName: "",
  companyEmail: "",
  address: "",
  contactNumber: "",
  gstNumber: "",
  companyId: "",
  employeeCode: "",
  phoneNumber: "",
  department: "",
  designation: "",
  joiningDate: "",
  salary: "",
};

function LoginPage() {
  const navigate = useNavigate();
  const { login, register, removeSavedAccount, savedAccounts, switchAccount } = useAuth();
  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [registerData, setRegisterData] = useState(initialRegisterForm);
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSavedAccounts, setShowSavedAccounts] = useState(false);

  const handleChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const response = await fetchPublicCompanies();
        setCompanies(response.data || []);
      } catch (requestError) {
        setCompanies([]);
      }
    };

    loadCompanies();
  }, []);

  const registerFields = useMemo(() => {
    if (registerData.role === ROLES.SUPER_ADMIN) {
      return "super-admin";
    }

    if (registerData.role === ROLES.COMPANY_ADMIN) {
      return "company-admin";
    }

    return "employee";
  }, [registerData.role]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const user = await login(formData);
      navigate(getDefaultRouteByRole(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterChange = (event) => {
    setRegisterData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const handleRegisterSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const user = await register(registerData);
      setSuccess("Account created successfully");
      navigate(getDefaultRouteByRole(user.role), { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSwitch = async (accountId) => {
    setError("");
    setSuccess("");

    try {
      await switchAccount(accountId);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not switch account");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-brand-900 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[32px] bg-white shadow-soft lg:grid-cols-[1.1fr_0.9fr]">
        <div className="hidden bg-slate-950 p-10 text-white lg:block">
          <p className="text-sm uppercase tracking-[0.3em] text-slate-400">Obzen Technolabs</p>
          <h1 className="mt-6 max-w-lg text-4xl font-bold leading-tight xl:text-5xl">
            Manage teams, operations, and daily business work in one ERP workspace.
          </h1>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
            Sign in as Super Admin, Company Admin, or Employee to handle companies, employees, attendance,
            payroll, tasks, leads, quotations, and invoices from one dashboard.
          </p>
        </div>

        <div className="p-6 sm:p-10">
          <div className="mx-auto max-w-md">
            <p className="text-sm uppercase tracking-[0.3em] text-brand-700">Welcome back</p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900">
              {mode === "login" ? "Sign in to Obzen ERP" : "Create your account"}
            </h2>
            <p className="mt-3 text-sm text-slate-500">
              {mode === "login"
                ? "Use your email and password to access your dashboard."
                : "Create a fresh account as Super Admin, Company Admin, or Employee."}
            </p>

            <div className="mt-6 grid grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setSuccess("");
                }}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${mode === "login" ? "bg-white text-slate-900 shadow-soft" : "text-slate-500"}`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setSuccess("");
                }}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${mode === "register" ? "bg-white text-slate-900 shadow-soft" : "text-slate-500"}`}
              >
                Register
              </button>
            </div>

            {mode === "login" && savedAccounts.length ? (
              <div className="mt-6 rounded-3xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Saved accounts</p>
                <p className="mt-1 text-xs text-slate-500">Open the list only if you want to switch to another saved account.</p>
                <button
                  type="button"
                  onClick={() => setShowSavedAccounts((currentValue) => !currentValue)}
                  className="mt-4 flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Show saved accounts</p>
                    <p className="text-xs text-slate-500">{savedAccounts.length} account{savedAccounts.length > 1 ? "s" : ""} available</p>
                  </div>
                  <ChevronDown
                    size={18}
                    className={`text-slate-500 transition ${showSavedAccounts ? "rotate-180" : ""}`}
                  />
                </button>

                {showSavedAccounts ? (
                  <div className="mt-4 space-y-3">
                    {savedAccounts.map((account) => (
                      <div key={account.accountId} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                        <button
                          type="button"
                          onClick={() => handleQuickSwitch(account.accountId)}
                          className="flex-1 text-left"
                        >
                          <p className="text-sm font-semibold text-slate-900">{account.user.fullName}</p>
                          <p className="text-xs text-slate-500">{account.user.email}</p>
                          <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{account.user.role.replaceAll("_", " ")}</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSavedAccount(account.accountId)}
                          className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {mode === "login" ? (
              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-brand-500"
                    placeholder="Enter email"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none transition focus:border-brand-500"
                    placeholder="Enter password"
                  />
                </label>

                {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
                {success ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div> : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl bg-brand-500 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {loading ? "Signing in..." : "Login"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="mt-8 space-y-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Role</span>
                  <select
                    name="role"
                    value={registerData.role}
                    onChange={handleRegisterChange}
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                  >
                    <option value={ROLES.SUPER_ADMIN}>Super Admin</option>
                    <option value={ROLES.COMPANY_ADMIN}>Company Admin</option>
                    <option value={ROLES.EMPLOYEE}>Employee</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Full Name</span>
                  <input
                    type="text"
                    name="fullName"
                    value={registerData.fullName}
                    onChange={handleRegisterChange}
                    required
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                    placeholder="Enter full name"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
                  <input
                    type="email"
                    name="email"
                    value={registerData.email}
                    onChange={handleRegisterChange}
                    required
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                    placeholder="Enter email"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
                  <input
                    type="password"
                    name="password"
                    value={registerData.password}
                    onChange={handleRegisterChange}
                    required
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                    placeholder="Create password"
                  />
                </label>

                {registerFields === "company-admin" ? (
                  <>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Company Name</span>
                      <input
                        type="text"
                        name="companyName"
                        value={registerData.companyName}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter company name"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Company Email</span>
                      <input
                        type="email"
                        name="companyEmail"
                        value={registerData.companyEmail}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter company email"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Address</span>
                      <textarea
                        name="address"
                        value={registerData.address}
                        onChange={handleRegisterChange}
                        required
                        className="min-h-24 w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter company address"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Contact Number</span>
                      <input
                        type="text"
                        name="contactNumber"
                        value={registerData.contactNumber}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter contact number"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">GST Number</span>
                      <input
                        type="text"
                        name="gstNumber"
                        value={registerData.gstNumber}
                        onChange={handleRegisterChange}
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Optional GST number"
                      />
                    </label>
                  </>
                ) : null}

                {registerFields === "employee" ? (
                  <>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Company</span>
                      <select
                        name="companyId"
                        value={registerData.companyId}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                      >
                        <option value="">Select company</option>
                        {companies.map((company) => (
                          <option key={company._id} value={company._id}>
                            {company.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Employee Code</span>
                      <input
                        type="text"
                        name="employeeCode"
                        value={registerData.employeeCode}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter employee code"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Phone Number</span>
                      <input
                        type="text"
                        name="phoneNumber"
                        value={registerData.phoneNumber}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter phone number"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Department</span>
                      <input
                        type="text"
                        name="department"
                        value={registerData.department}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter department"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Designation</span>
                      <input
                        type="text"
                        name="designation"
                        value={registerData.designation}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter designation"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Joining Date</span>
                      <input
                        type="date"
                        name="joiningDate"
                        value={registerData.joiningDate}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-slate-700">Salary</span>
                      <input
                        type="number"
                        name="salary"
                        value={registerData.salary}
                        onChange={handleRegisterChange}
                        required
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-brand-500"
                        placeholder="Enter salary"
                      />
                    </label>
                  </>
                ) : null}

                {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}
                {success ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</div> : null}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-2xl bg-brand-500 px-4 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Create Account"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
