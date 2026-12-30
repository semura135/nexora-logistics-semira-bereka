import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import { loginUser } from "../../services/authService";
import useAuth from "../../hooks/useAuth";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Button from "../../components/ui/Button";
import { InlineAlert } from "../../components/ui/Feedback";

export default function Login() {
  useDocumentTitle("Sign in");
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img
          src="/images/services/fleet-hero.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-slate-950/75"
        />

        <Link
          to="/"
          className="relative inline-flex w-fit items-center gap-3 text-xl font-bold tracking-tight text-white"
        >
          <img
            src="/Nexora-Logo.png"
            alt="Nexora Logistics"
            className="h-10 w-10 rounded-full object-contain"
          />
          Nexora Logistics
        </Link>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-white">
            Every delivery, coordinated from one workspace.
          </h1>
          <p className="mt-5 text-base leading-7 text-slate-300">
            Access shipment records, driver and vehicle availability, dispatch
            assignments, and delivery updates with your team account.
          </p>
        </div>

        <p className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} Nexora Logistics
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 lg:hidden"
          >
            <img
              src="/Nexora-Logo.png"
              alt="Nexora Logistics"
              className="h-9 w-9 rounded-full object-contain"
            />
            Nexora Logistics
          </Link>

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            Sign in
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Enter your Nexora account credentials to continue.
          </p>

          {error && (
            <InlineAlert tone="error" className="mt-6">
              {error}
            </InlineAlert>
          )}

          <div className="mt-7 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>
              <div className="flex h-11 items-center gap-2.5 rounded-md border border-slate-300 bg-white px-3 transition-colors focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <Mail size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@company.com"
                  className="h-full w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="flex h-11 items-center gap-2.5 rounded-md border border-slate-300 bg-white px-3 transition-colors focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-100">
                <LockKeyhole size={16} className="shrink-0 text-slate-400" aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Enter your password"
                  className="h-full w-full min-w-0 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="rounded p-1 text-slate-400 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            loading={loading}
            className="mt-6 w-full"
          >
            {loading ? "Signing in..." : "Sign in"}
            {!loading && <ArrowRight size={16} />}
          </Button>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 text-sm">
            <Link
              to="/"
              className="font-medium text-slate-600 hover:text-slate-900"
            >
              Public website
            </Link>
            <Link
              to="/track"
              className="font-semibold text-blue-700 hover:text-blue-900"
            >
              Track a shipment
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
