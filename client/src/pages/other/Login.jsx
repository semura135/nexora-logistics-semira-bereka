import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Package, LockKeyhole, Mail, ArrowRight } from "lucide-react";
import { loginUser } from "../../services/authService";
import useAuth from "../../hooks/useAuth";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser(form);

      if (!response.success || !response.token || !response.user) {
        throw new Error(response.message || "Unable to sign in.");
      }

      login(response.token, response.user);
      navigate(response.user.role === "driver" ? "/driver" : "/dashboard");
    } catch (err) {
      setError(
        err.status === 429
          ? "Too many attempts. Try again later."
          : err.message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <Link
          to="/"
          className="relative flex items-center gap-3 text-2xl font-extrabold"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
            <Package size={24} />
          </span>
          Nexora<span className="text-blue-400">.</span>
        </Link>
        <div className="relative max-w-lg">
          <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-blue-300">
            Logistics management
          </p>
          <h1 className="text-5xl font-extrabold leading-tight">
            Every delivery. Every detail. Under control.
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Manage shipments, coordinate deliveries, and follow every step from
            one workspace.
          </p>
        </div>
        <p className="relative text-sm text-slate-400">
          © {new Date().getFullYear()} Nexora Logistics
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-md">
          <Link
            to="/"
            className="mb-12 flex items-center gap-2 text-xl font-extrabold text-slate-900 lg:hidden"
          >
            <Package className="text-blue-700" /> Nexora.
          </Link>

          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Welcome back
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
            Sign in to your account
          </h2>
          <p className="mt-2 text-slate-500">
            Enter your work credentials to continue.
          </p>

          {error && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <label className="mb-2 mt-8 block text-sm font-semibold text-slate-700">
            Email address
          </label>
          <div className="flex items-center gap-3 rounded-lg border border-slate-300 px-4 focus-within:border-blue-600">
            <Mail size={18} className="text-slate-400" />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@company.com"
              className="h-12 w-full bg-transparent text-sm outline-none"
            />
          </div>

          <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
            Password
          </label>
          <div className="flex items-center gap-3 rounded-lg border border-slate-300 px-4 focus-within:border-blue-600">
            <LockKeyhole size={18} className="text-slate-400" />
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Enter your password"
              className="h-12 w-full bg-transparent text-sm outline-none"
            />
          </div>

          <button
            disabled={loading}
            className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 font-bold text-white transition hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <p className="mt-8 text-center text-sm text-slate-500">
            <Link
              to="/"
              className="font-semibold text-blue-700 hover:underline"
            >
              Back to public website
            </Link>
          </p>
          <p className="mt-3 text-center text-sm text-slate-500">
            <Link
              to="/track"
              className="font-semibold text-blue-700 hover:underline"
            >
              Track a shipment (public page) →
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
