const db = require("../db");

// Event queries

async function createEvent({ name, description, date, location }) {
  const result = await db.query(
    `
      INSERT INTO events (name, description, date, location)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
    [name, description, date, location]
  );
  return result.rows[0];
}

async function getAllEvents({ search, location, sortDate }) {
  const conditions = [];
  const values = [];

  if (search) {
    values.push(`%${search}%`);
    conditions.push(`name ILIKE $${values.length}`);
  }

  if (location) {
    values.push(location);
    conditions.push(`location = $${values.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = "ORDER BY date ASC";
  if (sortDate === "desc") {
    orderBy = "ORDER BY date DESC";
  }

  const query = `
    SELECT id, name, description, date, location
    FROM events
    ${whereClause}
    ${orderBy}
  `;

  const result = await db.query(query, values);
  return result.rows;
}

async function getEventById(id) {
  const result = await db.query(
    `
      SELECT id, name, description, date, location
      FROM events
      WHERE id = $1
    `,
    [id]
  );
  return result.rows[0];
}

async function updateEvent(id, { name, description, date, location }) {
  const result = await db.query(
    `
      UPDATE events
      SET name = $1,
          description = $2,
          date = $3,
          location = $4
      WHERE id = $5
      RETURNING id, name, description, date, location
    `,
    [name, description, date, location, id]
  );
  return result.rows[0];
}

async function deleteEvent(id) {
  const result = await db.query("DELETE FROM events WHERE id = $1 RETURNING id", [id]);
  return result.rows[0];
}

// Participant & registration queries

async function createParticipant({ name, email }) {
  const result = await db.query(
    `
      INSERT INTO participants (name, email)
      VALUES ($1, $2)
      ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
      RETURNING *
    `,
    [name, email]
  );
  return result.rows[0];
}

async function registerForEvent({ eventId, participantId }) {
  const result = await db.query(
    `
      INSERT INTO event_registrations (event_id, participant_id, status)
      VALUES ($1, $2, 'active')
      ON CONFLICT (event_id, participant_id) DO UPDATE
      SET status = 'active',
          cancel_reason = NULL
      RETURNING *
    `,
    [eventId, participantId]
  );
  return result.rows[0];
}

async function getParticipantsForEvent(eventId) {
  const result = await db.query(
    `
      SELECT
        er.id,
        er.status,
        er.cancel_reason,
        p.id AS participant_id,
        p.name,
        p.email
      FROM event_registrations er
      JOIN participants p ON p.id = er.participant_id
      WHERE er.event_id = $1
      ORDER BY er.created_at DESC
    `,
    [eventId]
  );
  return result.rows;
}

async function cancelRegistration({ registrationId, reason }) {
  const result = await db.query(
    `
      UPDATE event_registrations
      SET status = 'cancelled',
          cancel_reason = $1
      WHERE id = $2
      RETURNING *
    `,
    [reason, registrationId]
  );
  return result.rows[0];
}

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  createParticipant,
  registerForEvent,
  getParticipantsForEvent,
  cancelRegistration,
};

