"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Event = {
  id: number;
  name: string;
  description: string | null;
  date: string;
  location: string | null;
};

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

export default function DashboardPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"asc" | "desc">("asc");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadEvents();
  }, []);

  async function loadEvents() {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/events`);
      if (!res.ok) throw new Error("Failed to load events");
      const data: Event[] = await res.json();
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this event?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/events/${id}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) throw new Error("Failed to delete");
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error(err);
    }
  }

  const filteredEvents = events
    .filter((e) => {
      const q = search.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        (e.location || "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const da = new Date(a.date).getTime();
      const db = new Date(b.date).getTime();
      return sortBy === "asc" ? da - db : db - da;
    });

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Events</h1>
          <p className="text-sm text-zinc-500">
            Manage and view all your upcoming events.
          </p>
        </div>
        <Link
          href="/events/new"
          className="inline-flex items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow-sm transition hover:bg-zinc-800"
        >
          Create Event
        </Link>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 inline-flex h-4 w-4 -translate-y-1/2 items-center justify-center text-zinc-500">
            🔍
          </span>
          <input
            placeholder="Search events by name or location..."
            className="h-10 w-full rounded-md border border-zinc-200 bg-white pl-9 pr-3 text-sm shadow-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="h-10 rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "asc" | "desc")}
        >
          <option value="asc">Date: Earliest first</option>
          <option value="desc">Date: Latest first</option>
        </select>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-48 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100"
            />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 py-12 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-2xl">
            📅
          </div>
          <h3 className="text-lg font-medium">No events found</h3>
          <p className="mt-1 text-sm text-zinc-500">
            Try adjusting your search or create a new event.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <article
              key={event.id}
              className="flex flex-col rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="px-4 pb-3 pt-4">
                <h2 className="line-clamp-1 text-base font-semibold">
                  {event.name}
                </h2>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                  {event.description || "No description"}
                </p>
              </div>
              <div className="flex-1 px-4 pb-3 text-sm text-zinc-600">
                <p>
                  <span className="mr-1">📅</span>
                  {new Date(event.date).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "2-digit",
                  })}
                </p>
                {event.location && (
                  <p className="mt-1">
                    <span className="mr-1">📍</span>
                    {event.location}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-zinc-100 px-4 py-3">
                <div className="flex gap-2">
                  <Link
                    href={`/events/${event.id}`}
                    className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    View
                  </Link>
                  <Link
                    href={`/events/${event.id}/participants`}
                    className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white px-2 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                    title="Manage participants"
                  >
                    👥
                  </Link>
                </div>
                <div className="flex gap-1">
                  <Link
                    href={`/events/${event.id}/edit`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs text-zinc-600 hover:bg-zinc-100"
                  >
                    ✏️
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(event.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-xs text-red-500 hover:bg-red-50"
                  >
                    🗑
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

