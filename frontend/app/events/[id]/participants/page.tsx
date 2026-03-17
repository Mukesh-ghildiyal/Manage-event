"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

type Event = {
  id: number;
  name: string;
};

type Participant = {
  id: number;
  participant_id: number;
  name: string;
  email: string;
  status: string;
  cancel_reason: string | null;
};

export default function ManageParticipantsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelReason, setCancelReason] = useState("");
  const [activeCancelId, setActiveCancelId] = useState<number | null>(null);

  useEffect(() => {
    if (!params?.id) return;
    void loadData(params.id);
  }, [params?.id]);

  async function loadData(id: string) {
    setLoading(true);
    try {
      const [eventRes, participantsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/events/${id}`),
        fetch(`${API_BASE_URL}/api/events/${id}/participants`),
      ]);
      if (eventRes.ok) {
        const e = await eventRes.json();
        setEvent(e);
      } else {
        setEvent(null);
      }
      if (participantsRes.ok) {
        const p = await participantsRes.json();
        setParticipants(p);
      } else {
        setParticipants([]);
      }
    } catch (err) {
      console.error(err);
      setEvent(null);
      setParticipants([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancelRegistration(registrationId: number) {
    if (!params?.id) return;
    if (!cancelReason.trim()) {
      alert("Please provide a reason for cancellation.");
      return;
    }
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/events/${params.id}/participants/${registrationId}`,
        {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: cancelReason }),
        }
      );
      if (!res.ok) throw new Error("Failed to cancel registration");
      const updated: Participant = await res.json();
      setParticipants((prev) =>
        prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p))
      );
      setActiveCancelId(null);
      setCancelReason("");
    } catch (err) {
      console.error(err);
    }
  }

  if (loading) {
    return <div className="p-12 text-center">Loading participants...</div>;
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
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <button
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-sm text-zinc-700 shadow-sm hover:bg-zinc-50"
          onClick={() => router.push("/")}
        >
          ←
        </button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Manage participants
          </h1>
          <p className="text-sm text-zinc-500">Event: {event.name}</p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-100 px-5 py-4">
          <h2 className="text-sm font-medium">
            Registered participants ({participants.length})
          </h2>
        </div>
        <div className="px-5 py-4">
          {participants.length === 0 ? (
            <div className="py-8 text-center text-sm text-zinc-500">
              No participants have registered for this event yet.
            </div>
          ) : (
            <div className="divide-y divide-zinc-100">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h4 className="font-medium text-zinc-900">{p.name}</h4>
                    <p className="text-sm text-zinc-500">{p.email}</p>
                    {p.status === "cancelled" && (
                      <p className="mt-1 text-xs text-red-600">
                        Cancelled: {p.cancel_reason}
                      </p>
                    )}
                    {p.status === "active" && (
                      <p className="mt-1 text-xs text-emerald-600">
                        Status: Active registration
                      </p>
                    )}
                  </div>
                  {p.status === "active" && (
                    <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                      {activeCancelId === p.id ? (
                        <>
                          <input
                            placeholder="Reason..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="h-8 w-48 rounded-md border border-zinc-200 bg-white px-2 text-xs outline-none ring-0 focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10"
                          />
                          <button
                            className="inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-red-500"
                            onClick={() => handleCancelRegistration(p.id)}
                          >
                            Confirm
                          </button>
                          <button
                            className="inline-flex items-center justify-center rounded-md px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                            onClick={() => {
                              setActiveCancelId(null);
                              setCancelReason("");
                            }}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          className="inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 shadow-sm hover:bg-red-50"
                          onClick={() => setActiveCancelId(p.id)}
                        >
                          Cancel registration
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

