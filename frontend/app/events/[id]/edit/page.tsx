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

export default function EditEventPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  async function handleSubmit(formData: FormData) {
    if (!params?.id) return;
    const payload = {
      name: String(formData.get("name") || "").trim(),
      description: String(formData.get("description") || "").trim(),
      date: String(formData.get("date") || ""),
      location: String(formData.get("location") || "").trim(),
    };

    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to update event");
      }
      router.push("/");
    } catch (err: any) {
      setError(err.message || "Failed to update event. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="flex justify-center p-12">Loading event...</div>;
  }

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <h2 className="text-2xl font-bold">Event not found</h2>
        <p className="mt-2 text-sm text-zinc-500">
          The event you are trying to edit does not exist.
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
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Edit event</h1>
        <p className="text-sm text-zinc-500">
          Update the details for <span className="font-medium">{event.name}</span>.
        </p>
      </div>
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-medium">Event details</h2>
        </div>
        <div className="px-5 py-4">
          <form action={handleSubmit} className="space-y-6">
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
                defaultValue={event.name}
                required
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
                defaultValue={event.description || ""}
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
                  defaultValue={event.date.slice(0, 10)}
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
                  defaultValue={event.location || ""}
                  required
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
                disabled={saving}
                className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

