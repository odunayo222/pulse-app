"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";

import { getAvailableForms, isFormClosed } from "@/lib/forms-api";
import type { Form } from "@/types/form";

export function RespondentForms() {
  const [forms, setForms] = useState<Form[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAvailableForms()
      .then((available) => {
        if (!cancelled) {
          setForms(
            available.filter(
              (form) => form.status === "published" && !isFormClosed(form) && !form.has_responded,
            ),
          );
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not load your available forms. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="w-full flex-1">
      <header className="border-b border-slate-200 bg-white px-4 py-5 sm:px-8">
        <h1 className="text-2xl font-semibold text-slate-900">Available forms</h1>
        <p className="mt-1 text-sm text-slate-500">
          Forms you can fill out are listed here. Submitted forms are removed from this list.
        </p>
      </header>

      <div className="mx-auto w-full max-w-7xl p-4 sm:p-8">
        {isLoading && (
          <p role="status" className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-500">
            Loading available forms…
          </p>
        )}
        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        {!isLoading && !error && forms.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4e9fd] text-[#050d63]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">You’re all caught up</h2>
            <p className="max-w-sm text-sm text-slate-500">
              There are no forms waiting for your response right now.
            </p>
          </div>
        )}
        {!isLoading && !error && forms.length > 0 && (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {forms.map((form) => (
              <li key={form.form_id}>
                <Link
                  href={`/f/${encodeURIComponent(form.share_slug ?? "")}`}
                  className="group flex h-full min-h-44 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#c4ccef] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#050d63]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e4e9fd] text-[#050d63]">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Ready to fill
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-slate-900">{form.title}</h2>
                  {form.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">{form.description}</p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-sm font-semibold text-[#050d63]">
                    Fill out form
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
