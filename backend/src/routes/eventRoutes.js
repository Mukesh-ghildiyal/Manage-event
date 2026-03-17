const express = require("express");
const eventController = require("../controllers/eventController");

const router = express.Router();

// Event CRUD
router.post("/events", eventController.createEvent);
router.get("/events", eventController.getEvents);
router.get("/events/:id", eventController.getEventById);
router.put("/events/:id", eventController.updateEvent);
router.delete("/events/:id", eventController.deleteEvent);

// Event applications / participants
router.post("/events/:id/apply", eventController.applyToEvent);
router.get("/events/:id/participants", eventController.getParticipants);
router.delete(
  "/events/:id/participants/:registrationId",
  eventController.cancelParticipant
);

module.exports = router;

