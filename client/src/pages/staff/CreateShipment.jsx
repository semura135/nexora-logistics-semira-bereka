import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { createShipment } from "../../services/shipmentService";
import Button from "../../components/ui/Button";
import { InlineAlert, PageHeader } from "../../components/ui/Feedback";
import {
  FormField,
  inputClass,
  textareaClass,
} from "../../components/ui/FormField";
import useDocumentTitle from "../../hooks/useDocumentTitle";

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
  useDocumentTitle("Create Shipment");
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

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        to="/shipments"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
      >
        <ArrowLeft size={15} />
        Back to shipments
      </Link>

      <PageHeader
        title="Create shipment"
        description="Register sender, receiver, route, and optional cargo details."
      />

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6 rounded-lg border border-slate-200 bg-white p-6"
      >
        {error && <InlineAlert tone="error">{error}</InlineAlert>}

        <section>
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Sender &amp; receiver
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Sender name" required>
              {(id) => (
                <input
                  id={id}
                  name="sender_name"
                  type="text"
                  required
                  value={form.sender_name}
                  onChange={handleChange}
                  placeholder="Full name"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Sender phone" required>
              {(id) => (
                <input
                  id={id}
                  name="sender_phone"
                  type="tel"
                  required
                  value={form.sender_phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Receiver name" required>
              {(id) => (
                <input
                  id={id}
                  name="receiver_name"
                  type="text"
                  required
                  value={form.receiver_name}
                  onChange={handleChange}
                  placeholder="Full name"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Receiver phone" required>
              {(id) => (
                <input
                  id={id}
                  name="receiver_phone"
                  type="tel"
                  required
                  value={form.receiver_phone}
                  onChange={handleChange}
                  placeholder="Phone number"
                  className={inputClass}
                />
              )}
            </FormField>
          </div>
        </section>

        <section className="border-t border-slate-100 pt-6">
          <h2 className="mb-4 text-sm font-semibold text-slate-900">
            Route &amp; cargo
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Origin" required>
              {(id) => (
                <input
                  id={id}
                  name="origin"
                  type="text"
                  required
                  maxLength={150}
                  value={form.origin}
                  onChange={handleChange}
                  placeholder="Pickup location"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Destination" required>
              {(id) => (
                <input
                  id={id}
                  name="destination"
                  type="text"
                  required
                  maxLength={150}
                  value={form.destination}
                  onChange={handleChange}
                  placeholder="Delivery location"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Weight (kg)" hint="Optional. Used during dispatch checks.">
              {(id) => (
                <input
                  id={id}
                  name="weight_kg"
                  type="number"
                  min="0.01"
                  step="any"
                  value={form.weight_kg}
                  onChange={handleChange}
                  placeholder="e.g. 250"
                  className={inputClass}
                />
              )}
            </FormField>

            <FormField label="Package description" hint="Optional.">
              {(id) => (
                <textarea
                  id={id}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Brief summary of goods"
                  rows={3}
                  className={textareaClass}
                />
              )}
            </FormField>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
          <Button variant="secondary" to="/shipments">
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {loading ? "Creating..." : "Create shipment"}
          </Button>
        </div>
      </form>
    </div>
  );
}
