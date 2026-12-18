import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PackageCheck } from "lucide-react";
import { createShipment } from "../../services/shipmentService";

const initialForm = {
  sender_name: "",
  sender_phone: "",
  receiver_name: "",
  receiver_phone: "",
  origin: "",
  destination: "",
  description: "",
  weight_kg: "",
};

export default function CreateShipment() {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.weight_kg && Number(form.weight_kg) <= 0) {
      setError("Weight must be greater than zero.");
      return;
    }

    setLoading(true);

    try {
      await createShipment({
        ...form,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
      });

      navigate("/shipments");
    } catch (err) {
      setError(err.message || "Unable to create shipment.");
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, placeholder, type = "text", required = true) => (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        maxLength={
          name === "origin" || name === "destination" ? 150 : undefined
        }
        min={type === "number" ? "0.01" : undefined}
        step={type === "number" ? "any" : undefined}
        className="h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
      />
    </label>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/shipments"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-700"
      >
        <ArrowLeft size={17} />
        Back to shipments
      </Link>

      <div className="mt-5">
        <p className="text-sm font-medium text-slate-500">
          Shipment management
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">
          Create shipment
        </h1>
        <p className="mt-2 text-slate-500">
          Enter the shipment and delivery details below.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-7 space-y-7 rounded-xl border border-slate-200 bg-white p-6 md:p-8"
      >
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <section>
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
            <PackageCheck className="text-blue-700" />
            People
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {field("sender_name", "Sender name", "Full name")}
            {field("sender_phone", "Sender phone", "Phone number", "tel")}
            {field("receiver_name", "Receiver name", "Full name")}
            {field("receiver_phone", "Receiver phone", "Phone number", "tel")}
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-lg font-bold text-slate-900">
            Delivery details
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {field("origin", "Origin", "Pickup location")}
            {field("destination", "Destination", "Delivery location")}
            {field("weight_kg", "Weight (kg)", "e.g. 5", "number", false)}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Package description
              </span>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the package"
                rows={3}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
          </div>
        </section>

        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
          <Link
            to="/shipments"
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-700 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create shipment"}
          </button>
        </div>
      </form>
    </div>
  );
}
