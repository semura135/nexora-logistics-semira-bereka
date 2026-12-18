import { Link } from "react-router-dom";
import { PackageX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-5 text-center">
      <PackageX size={48} className="text-blue-700" />
      <h1 className="mt-5 text-3xl font-extrabold text-slate-900">
        Page not found
      </h1>
      <p className="mt-2 text-slate-500">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-blue-700 px-5 py-3 font-bold text-white"
      >
        Back to home
      </Link>
    </div>
  );
}
