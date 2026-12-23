"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCheck,
  Download,
  Inbox,
  Mail,
  Phone,
  Search,
  Trash2,
} from "lucide-react";
import { AdminPremiumHeader } from "@/components/admin/AdminPremiumHeader";
import { HUB_ELEVATED_CARD_CLASS } from "@/lib/surfaces";
import type { LeadStatus, LeadSubmission } from "@/lib/types";
import { cn, formatDate } from "@/lib/utils";

type Props = {
  initialLeads: LeadSubmission[];
};

export function LeadsManager({ initialLeads }: Props) {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadSubmission[]>(initialLeads);
  const [filter, setFilter] = useState<"all" | LeadStatus>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialLeads[0]?.id ?? null
  );

  const filtered = leads.filter((lead) => {
    if (filter !== "all" && lead.status !== filter) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      lead.name.toLowerCase().includes(q) ||
      lead.email.toLowerCase().includes(q) ||
      (lead.subject ?? "").toLowerCase().includes(q) ||
      lead.message.toLowerCase().includes(q)
    );
  });

  const selected = filtered.find((l) => l.id === selectedId) ?? filtered[0] ?? null;
  const unreadCount = leads.filter((l) => l.status === "new").length;

  async function updateStatus(id: string, status: LeadStatus) {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, status } : l))
    );
    await fetch("/api/admin/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    router.refresh();
  }

  async function deleteLead(id: string) {
    if (!window.confirm("Delete this message permanently?")) return;
    setLeads((prev) => prev.filter((l) => l.id !== id));
    if (selectedId === id) setSelectedId(null);
    await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    router.refresh();
  }

  function exportCsv() {
    const headers = ["Name", "Email", "Phone", "Subject", "Message", "Status", "Date"];
    const rows = leads.map((l) => [
      l.name,
      l.email,
      l.phone ?? "",
      l.subject ?? "",
      l.message.replace(/\r?\n/g, " "),
      l.status,
      l.createdAt,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <AdminPremiumHeader
        icon={Inbox}
        title="Leads Inbox"
        eyebrow="Inquiries"
        stats={[
          { label: "total", value: leads.length },
          ...(unreadCount > 0
            ? [{ label: "new", value: unreadCount, tone: "live" as const }]
            : []),
        ]}
        searchQuery={query}
        onSearchQueryChange={setQuery}
        searchPlaceholder="Search leads by name, email, or message..."
        actions={
          <button
            type="button"
            onClick={exportCsv}
            disabled={leads.length === 0}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/14 bg-[#2a2a2a] px-4 py-2 text-xs font-medium text-white transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-40"
          >
            <Download className="size-3.5" />
            Export CSV
          </button>
        }
        filters={
          <div className="inline-flex rounded-full bg-[#141414] p-1 outline outline-1 outline-white/[0.08]">
            {(["all", "new", "read", "archived"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  filter === tab
                    ? "bg-primary font-semibold text-black"
                    : "text-white/60 hover:text-white"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        }
      />

      {/* Inbox Split View */}
      {filtered.length === 0 ? (
        <div
          className={cn(
            "flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center",
            HUB_ELEVATED_CARD_CLASS
          )}
        >
          <Inbox className="mb-3 size-8 text-primary/70" />
          <p className="text-sm font-medium text-white">No messages yet</p>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            When visitors submit a contact form on your website, their inquiries
            will show up right here.
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* List */}
          <div
            className={cn(
              "divide-y divide-white/[0.06] overflow-hidden rounded-2xl lg:col-span-5",
              HUB_ELEVATED_CARD_CLASS
            )}
          >
            {filtered.map((lead) => {
              const isSelected = selected?.id === lead.id;
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(lead.id);
                    if (lead.status === "new") updateStatus(lead.id, "read");
                  }}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1 px-4 py-3.5 text-left transition-colors",
                    isSelected ? "bg-primary/[0.09]" : "hover:bg-white/[0.03]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 truncate text-sm font-semibold text-white">
                      {lead.status === "new" ? (
                        <span className="size-2 shrink-0 rounded-full bg-primary" />
                      ) : null}
                      {lead.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-white/40">
                      {formatDate(lead.createdAt)}
                    </span>
                  </div>
                  <p className="truncate text-xs text-white/55">{lead.email}</p>
                  <p className="line-clamp-1 text-xs text-white/75">
                    {lead.subject || lead.message}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Detail */}
          {selected ? (
            <div
              className={cn(
                "space-y-5 rounded-2xl p-6 lg:col-span-7",
                HUB_ELEVATED_CARD_CLASS
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {selected.subject || `Message from ${selected.name}`}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-white/60">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="size-3.5 text-primary" />
                      {selected.email}
                    </span>
                    {selected.phone ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="size-3.5 text-primary" />
                        {selected.phone}
                      </span>
                    ) : null}
                    <span>&middot; {formatDate(selected.createdAt)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(
                      `Re: ${selected.subject || "Your inquiry"}`
                    )}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-black"
                  >
                    <Mail className="size-3.5" />
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      updateStatus(
                        selected.id,
                        selected.status === "read" ? "archived" : "read"
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-[#1a1a1a] px-3 py-1.5 text-xs text-white/80 hover:border-primary/40 hover:text-primary"
                  >
                    {selected.status === "read" ? (
                      <>
                        <Archive className="size-3.5" />
                        Archive
                      </>
                    ) : (
                      <>
                        <CheckCheck className="size-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLead(selected.id)}
                    className="cursor-pointer rounded-full border border-white/10 bg-[#1a1a1a] p-1.5 text-red-400 hover:bg-red-500/15"
                    title="Delete lead"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#141414] p-5 text-sm leading-relaxed whitespace-pre-wrap text-white/85">
                {selected.message}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
