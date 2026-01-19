import { Router } from "express";
import Event from "../models/Event.model";

const router = Router();

/**
 * POST /events  ✅ SAVES TO MONGODB
 */
router.post("/", async (req, res) => {
  try {
    console.log("Incoming body:", req.body);

    const event = await Event.create({
      name: req.body.name,
      date: req.body.date,
      sections: req.body.sections.map((section: any) => ({
        name: section.name,
        rows: section.rows.map((row: any) => ({
          name: row.name,
          totalSeats: row.totalSeats,
          availableSeats: row.totalSeats,
        })),
      })),
    });

    console.log("Saved event:", event);

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: "Failed to create event" });
  }
});

/**
 * GET /events
 */
router.get("/", async (_req, res) => {
  const events = await Event.find().select("name date");
  res.json(events);
});

/**
 * GET /events/:id/availability
 */
router.get("/:id/availability", async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: "Event not found" });
  }

  res.json({
    sections: event.sections.map((section: any) => ({
      name: section.name,
      rows: section.rows.map((row: any) => ({
        name: row.name,
        availableSeats: row.availableSeats,
      })),
    })),
  });
});

/**
 * POST /events/:id/purchase (ATOMIC)
 */
router.post("/:id/purchase", async (req, res) => {
  const { sectionName, rowName, quantity } = req.body;

  const event = await Event.findOneAndUpdate(
    {
      _id: req.params.id,
      "sections.name": sectionName,
      "sections.rows.name": rowName,
      "sections.rows.availableSeats": { $gte: quantity },
    },
    {
      $inc: {
        "sections.$[s].rows.$[r].availableSeats": -quantity,
      },
    },
    {
      arrayFilters: [{ "s.name": sectionName }, { "r.name": rowName }],
      new: true,
    },
  );

  if (!event) {
    return res.status(400).json({ message: "Not enough seats available" });
  }

  res.json({
    success: true,
    groupDiscount: quantity >= 4,
  });
});

export default router;
