import { Link } from "react-router-dom";
import { ArrowRight, PackageX } from "lucide-react";
import PublicNavbar from "../../components/common/PublicNavbar";
import PublicFooter from "../../components/common/PublicFooter";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Button from "../../components/ui/Button";

export default function NotFound() {
  useDocumentTitle("Page Not Found");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <div className="relative bg-slate-950">
        <PublicNavbar />
        <div className="h-24" />
      </div>

      <main className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <PackageX size={24} aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
          The address you requested does not match any page on Nexora Logistics.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button to="/" variant="primary">
            Back to home
            <ArrowRight size={15} />
          </Button>
          <Button to="/track" variant="secondary">
            Track a shipment
          </Button>
        </div>

        <Link
          to="/#contact"
          className="mt-6 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          Contact Nexora Logistics
        </Link>
      </main>

      <PublicFooter />
    </div>
  );
}
