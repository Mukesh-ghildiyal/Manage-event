const { z } = require("zod");
const eventModel = require("../models/eventModel");

const createEventSchema = z.object({
  name: z.string().min(1, "Event name is required"),
  description: z.string().optional().default(""),
  date: z.string().min(1, "Date is required"),
  location: z.string().min(1, "Location is required"),
});

const applySchema = z.object({
  name: z.string().min(1, "Participant name is required"),
  email: z.string().email("Valid email is required"),
});

async function createEvent(req, res) {
  try {
    const parsed = createEventSchema.parse(req.body);
    const event = await eventModel.createEvent(parsed);
    res.status(201).json(event);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid data", errors: err.errors });
    }
    console.error("Error creating event", err);
    res.status(500).json({ message: "Failed to create event" });
  }
}

async function getEvents(req, res) {
  try {
    const { search, location, sortDate } = req.query;
    const events = await eventModel.getAllEvents({
      search: search || undefined,
      location: location || undefined,
      sortDate: sortDate === "desc" ? "desc" : "asc",
    });
    res.json(events);
  } catch (err) {
    console.error("Error fetching events", err);
    res.status(500).json({ message: "Failed to fetch events" });
  }
}

async function getEventById(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const event = await eventModel.getEventById(id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(event);
  } catch (err) {
    console.error("Error fetching event by id", err);
    res.status(500).json({ message: "Failed to fetch event" });
  }
}

async function updateEvent(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const parsed = createEventSchema.parse(req.body);
    const updated = await eventModel.updateEvent(id, parsed);
    if (!updated) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.json(updated);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid data", errors: err.errors });
    }
    console.error("Error updating event", err);
    res.status(500).json({ message: "Failed to update event" });
  }
}

async function deleteEvent(req, res) {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const deleted = await eventModel.deleteEvent(id);
    if (!deleted) {
      return res.status(404).json({ message: "Event not found" });
    }
    res.status(204).send();
  } catch (err) {
    console.error("Error deleting event", err);
    res.status(500).json({ message: "Failed to delete event" });
  }
}

async function applyToEvent(req, res) {
  try {
    const eventId = Number(req.params.id);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const parsed = applySchema.parse(req.body);
    const participant = await eventModel.createParticipant(parsed);
    const registration = await eventModel.registerForEvent({
      eventId,
      participantId: participant.id,
    });
    res.status(201).json({ participant, registration });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid data", errors: err.errors });
    }
    console.error("Error applying to event", err);
    res.status(500).json({ message: "Failed to apply to event" });
  }
}

async function getParticipants(req, res) {
  try {
    const eventId = Number(req.params.id);
    if (Number.isNaN(eventId)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const participants = await eventModel.getParticipantsForEvent(eventId);
    res.json(participants);
  } catch (err) {
    console.error("Error fetching participants", err);
    res.status(500).json({ message: "Failed to fetch participants" });
  }
}

async function cancelParticipant(req, res) {
  try {
    const registrationId = Number(req.params.registrationId);
    if (Number.isNaN(registrationId)) {
      return res.status(400).json({ message: "Invalid registration id" });
    }
    const { reason } = req.body;
    if (!reason || typeof reason !== "string") {
      return res.status(400).json({ message: "Cancel reason is required" });
    }
    const cancelled = await eventModel.cancelRegistration({ registrationId, reason });
    if (!cancelled) {
      return res.status(404).json({ message: "Registration not found" });
    }
    res.json(cancelled);
  } catch (err) {
    console.error("Error cancelling registration", err);
    res.status(500).json({ message: "Failed to cancel registration" });
  }
}

module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  applyToEvent,
  getParticipants,
  cancelParticipant,
};

