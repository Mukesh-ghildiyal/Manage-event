"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type Event = {
  id: number;
  name: string;
  description: string | null;
  date: string;
  location: string | null;
};

export default function EventDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [applied, setApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    void fetchEvent(params.id);
  }, [params?.id]);

  async function fetchEvent(id: string) {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/${id}`);
      if (!res.ok) throw new Error("Failed to load event");
      const data: Event = await res.json();
      setEvent(data);
    } catch (err) {
      console.error(err);
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleApply(formData: FormData) {
    if (!params?.id) return;
    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
    };
    if (!payload.name || !payload.email) {
      setError("Name and email are required.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/${params.id}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to apply");
      }
      setApplied(true);
    } catch (err: any) {
      setError(err.message || "Failed to apply to this event.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="flex justify-center p-12">Loading event details...</div>;
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <p className="mt-2 text-sm text-zinc-500">
          The event you are looking for does not exist.
        </p>
        <button
          className="mt-6 inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800"
          onClick={() => router.push("/")}
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <button
        className="-ml-2 mb-2 inline-flex items-center text-sm text-zinc-600 hover:text-zinc-900"
        onClick={() => router.push("/")}
      >
        <span className="mr-1">←</span> Back to events
      </button>

      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900">
          {event.name}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
          <div>
            <span className="mr-1">📅</span>
            {new Date(event.date).toLocaleDateString(undefined, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "2-digit",
            })}
          </div>
          {event.location && (
            <div>
              <span className="mr-1">📍</span>
              {event.location}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <p className="text-base leading-relaxed text-zinc-700">
          {event.description || "No description provided for this event."}
        </p>
      </div>

      <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-700">
            Apply for this event
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Register your spot for {event.name}.
          </p>
        </div>

        {applied ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            <p className="font-medium">Successfully applied!</p>
            <p className="text-xs">
              We have received your registration. See you at the event.
            </p>
          </div>
        ) : (
          <form action={handleApply} className="grid gap-4 sm:grid-cols-2">
            {error && (
              <div className="sm:col-span-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="space-y-1">
              <label
                htmlFor="name"
                className="text-sm font-medium text-zinc-800"
              >
                Full name
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="John Doe"
                className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor="email"
                className="text-sm font-medium text-zinc-800"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="john@example.com"
                className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {submitting ? "Submitting..." : "Apply now"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

