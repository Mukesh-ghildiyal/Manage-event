"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function CreateEventPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const payload = {
      name: String(formData.get("name") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      date: String(formData.get("date") || ""),
      location: String(formData.get("location") || "").trim(),
    };

    setError(null);
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to create event");
      }
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to create event. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Create new event
        </h1>
        <p className="text-sm text-zinc-500">
          Fill in the details below to create a new event.
        </p>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-medium">Event details</h2>
        </div>
        <div className="px-5 py-4">
          <form
            action={handleSubmit}
            className="space-y-6"
          >
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label
                htmlFor="name"
                className="text-sm font-medium text-zinc-800"
              >
                Event name
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="e.g., Tech Conference 2026"
                className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="description"
                className="text-sm font-medium text-zinc-800"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Describe what the event is about..."
                className="w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="date"
                  className="text-sm font-medium text-zinc-800"
                >
                  Date
                </label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  required
                  className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="location"
                  className="text-sm font-medium text-zinc-800"
                >
                  Location
                </label>
                <input
                  id="location"
                  name="location"
                  required
                  placeholder="e.g., San Francisco, CA"
                  className="h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => router.push("/")}
                className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {isSubmitting ? "Saving..." : "Create event"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

