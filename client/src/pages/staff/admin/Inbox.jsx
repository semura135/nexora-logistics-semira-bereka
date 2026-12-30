import { useEffect, useMemo, useState } from "react";
import { Download, Inbox as InboxIcon, MailCheck, Search, Send } from "lucide-react";
import StatusBadge from "../../../components/common/StatusBadge";
import Button from "../../../components/ui/Button";
import {
  EmptyState,
  InlineAlert,
  PageHeader,
} from "../../../components/ui/Feedback";
import {
  inputClass,
  selectClass,
  textareaClass,
} from "../../../components/ui/FormField";
import { INQUIRY_CATEGORIES, categoryLabel } from "../../../lib/contactInquiry";
import {
  downloadContactAttachment,
  getContactInquiries,
  getContactInquiry,
  markContactInquiryRead,
  replyToContactInquiry,
} from "../../../services/contactService";
import useDocumentTitle from "../../../hooks/useDocumentTitle";

function formatWhen(value) {
  if (!value) {
    return "Not available";
  }

  return new Date(value).toLocaleString("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function DetailItem({ label, value }) {
  if (!value && value !== 0) {
    return null;
  }

  return (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-slate-900">
        {value}
      </dd>
    </div>
  );
}

export default function Inbox() {
  useDocumentTitle("Inbox");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [inquiries, setInquiries] = useState([]);
  const [total, setTotal] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [inquiry, setInquiry] = useState(null);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [replying, setReplying] = useState(false);
  const [marking, setMarking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadInquiries(nextCategory = category, nextStatus = status) {
    const response = await getContactInquiries({
      category: nextCategory,
      status: nextStatus,
    });
    setInquiries(response.inquiries || []);
    setTotal(response.total || 0);
    return response.inquiries || [];
  }

  async function loadInquiry(id) {
    const response = await getContactInquiry(id);
    setInquiry(response.inquiry);
    setSelectedId(id);
    return response.inquiry;
  }

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        setLoading(true);
        setError("");
        const response = await getContactInquiries({ category, status });
        if (ignore) {
          return;
        }
        setInquiries(response.inquiries || []);
        setTotal(response.total || 0);
        setSelectedId(null);
        setInquiry(null);
      } catch (loadError) {
        if (!ignore) {
          setError(loadError.message || "Failed to load inquiries.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      ignore = true;
    };
  }, [category, status]);

  const filteredInquiries = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return inquiries;

    return inquiries.filter((item) =>
      [item.full_name, item.email, item.subject, item.category].some((value) =>
        String(value || "")
          .toLowerCase()
          .includes(query),
      ),
    );
  }, [inquiries, search]);

  async function openInquiry(id) {
    try {
      setDetailLoading(true);
      setError("");
      setNotice("");
      setReply("");
      await loadInquiry(id);
    } catch (loadError) {
      setError(loadError.message || "Failed to open the inquiry.");
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleMarkRead() {
    if (!inquiry) {
      return;
    }

    try {
      setMarking(true);
      setError("");
      setNotice("");
      const response = await markContactInquiryRead(inquiry.id);
      setInquiry(response.inquiry);
      setNotice(response.message);
      await loadInquiries();
    } catch (markError) {
      setError(markError.message || "Unable to mark the inquiry as read.");
    } finally {
      setMarking(false);
    }
  }

  async function handleReply(event) {
    event.preventDefault();
    if (!inquiry) {
      return;
    }

    try {
      setReplying(true);
      setError("");
      setNotice("");
      const response = await replyToContactInquiry(inquiry.id, reply);
      setReply("");
      setNotice(response.message);
      await loadInquiry(inquiry.id);
      await loadInquiries();
    } catch (replyError) {
      setError(replyError.message || "The reply could not be sent.");
      try {
        await loadInquiry(inquiry.id);
        await loadInquiries();
      } catch {
        // Primary reply error is already displayed.
      }
    } finally {
      setReplying(false);
    }
  }

  async function handleDownload() {
    if (!inquiry?.has_attachment) {
      return;
    }

    try {
      setDownloading(true);
      setError("");
      await downloadContactAttachment(inquiry.id, inquiry.cv_original_name);
    } catch (downloadError) {
      setError(downloadError.message || "Unable to download the attachment.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Inbox"
        description="Review contact inquiries and job applications, then reply by email."
      />

      {error && (
        <InlineAlert tone="error" className="mt-5">
          {error}
        </InlineAlert>
      )}

      {notice && (
        <InlineAlert tone="success" className="mt-5">
          {notice}
        </InlineAlert>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-60 flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search loaded inquiries"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search sender, email, or subject"
            className={`${inputClass} pl-9`}
          />
        </div>

        <select
          aria-label="Filter inquiries by category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className={`${selectClass} w-auto min-w-[180px]`}
        >
          <option value="">All categories</option>
          {INQUIRY_CATEGORIES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter inquiries by status"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={`${selectClass} w-auto min-w-[140px]`}
        >
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
        </select>
      </div>

      {total > inquiries.length && (
        <InlineAlert tone="info" className="mt-4">
          Showing the latest {inquiries.length} of {total} inquiries. Narrow
          filters by category or status to view specific subsets.
        </InlineAlert>
      )}

      <div className="mt-4 grid items-start gap-5 lg:grid-cols-[0.82fr_1.18fr]">
        {/* Inquiry list */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium tabular-nums text-slate-500">
            {loading
              ? "Loading inquiries..."
              : `${filteredInquiries.length} of ${total} inquiries`}
          </div>

          {loading ? (
            <div className="space-y-3 p-4" aria-busy="true">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="h-16 animate-pulse rounded-md bg-slate-100"
                />
              ))}
            </div>
          ) : filteredInquiries.length === 0 ? (
            <EmptyState
              icon={InboxIcon}
              title="No inquiries found"
              description="Try changing your search or filter selections."
            />
          ) : (
            <ul className="max-h-[68vh] divide-y divide-slate-100 overflow-y-auto">
              {filteredInquiries.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => openInquiry(item.id)}
                      className={`block w-full border-l-2 px-4 py-3.5 text-left transition-colors ${
                        isSelected
                          ? "border-blue-700 bg-blue-50/60"
                          : "border-transparent hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex items-start justify-between gap-2">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-slate-900">
                            {item.full_name}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-600">
                            {item.subject}
                          </span>
                        </span>
                        <StatusBadge status={item.status} />
                      </span>
                      <span className="mt-2 block text-[11px] tabular-nums text-slate-500">
                        {categoryLabel(item.category)} ·{" "}
                        {formatWhen(item.created_at)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Inquiry detail & reply pane */}
        <section className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
          {!inquiry && !detailLoading && (
            <EmptyState
              icon={InboxIcon}
              title="Select an inquiry"
              description="Choose a message from the list to inspect details, download attachments, or reply by email."
            />
          )}

          {detailLoading && (
            <div className="space-y-4 py-6" aria-busy="true">
              <div className="h-6 w-2/3 animate-pulse rounded bg-slate-100" />
              <div className="h-20 animate-pulse rounded bg-slate-100" />
              <div className="h-32 animate-pulse rounded bg-slate-100" />
            </div>
          )}

          {inquiry && !detailLoading && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-blue-700">
                    {categoryLabel(inquiry.category)}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">
                    {inquiry.subject}
                  </h2>
                </div>
                <StatusBadge status={inquiry.status} />
              </div>

              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <DetailItem label="Name" value={inquiry.full_name} />
                <DetailItem label="Email" value={inquiry.email} />
                <DetailItem label="Phone" value={inquiry.phone} />
                <DetailItem
                  label="Received"
                  value={formatWhen(inquiry.created_at)}
                />
                <DetailItem label="Position" value={inquiry.position_title} />
                <DetailItem
                  label="Experience"
                  value={
                    inquiry.experience_years === null ||
                    inquiry.experience_years === undefined
                      ? ""
                      : `${inquiry.experience_years} years`
                  }
                />
                <DetailItem label="License" value={inquiry.license_no} />
                <DetailItem label="Location" value={inquiry.location} />
                <DetailItem
                  label="Read"
                  value={
                    inquiry.read_at
                      ? `${formatWhen(inquiry.read_at)}${inquiry.read_by_name ? ` by ${inquiry.read_by_name}` : ""}`
                      : ""
                  }
                />
              </dl>

              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Message
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {inquiry.message}
                </p>
              </div>

              {(inquiry.has_attachment || inquiry.status === "new") && (
                <div className="flex flex-wrap items-center gap-2.5">
                  {inquiry.has_attachment && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={downloading}
                      onClick={handleDownload}
                    >
                      {!downloading && <Download size={14} />}
                      {downloading
                        ? "Downloading..."
                        : `Download CV${inquiry.cv_original_name ? ` (${inquiry.cv_original_name})` : ""}`}
                    </Button>
                  )}

                  {inquiry.status === "new" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      loading={marking}
                      onClick={handleMarkRead}
                    >
                      {!marking && <MailCheck size={14} />}
                      {marking ? "Saving..." : "Mark as read"}
                    </Button>
                  )}
                </div>
              )}

              <div className="border-t border-slate-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Reply history
                </h3>
                {inquiry.replies?.length ? (
                  <ul className="mt-3 space-y-3">
                    {inquiry.replies.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-md border border-slate-200 bg-slate-50/70 px-4 py-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {item.sent_by_name}
                          </p>
                          <StatusBadge status={item.delivery_status} />
                        </div>
                        <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                          {formatWhen(item.created_at)}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                          {item.body}
                        </p>
                        {item.error_message && (
                          <p className="mt-2 text-xs font-medium text-red-700">
                            {item.error_message}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-slate-500">No replies yet.</p>
                )}
              </div>

              <form
                onSubmit={handleReply}
                className="space-y-3 border-t border-slate-100 pt-5"
              >
                <label
                  htmlFor="inbox-reply"
                  className="block text-sm font-medium text-slate-700"
                >
                  Reply by email
                </label>
                <textarea
                  id="inbox-reply"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={5000}
                  rows={4}
                  required
                  placeholder="Write a reply to the sender..."
                  className={textareaClass}
                />
                <Button type="submit" loading={replying}>
                  {!replying && <Send size={14} />}
                  {replying ? "Sending reply..." : "Send reply"}
                </Button>
              </form>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
