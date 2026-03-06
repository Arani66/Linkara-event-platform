import express from "express";
import multer from "multer";
import pool from "../db";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post(
  "/",
  upload.fields([
    { name: "image" },
    { name: "documents" }
  ]),
  async (req, res) => {
    try {
      const {
        heading,
        event_date,
        event_time,
        location,
        access_type,
        category,
        description,
        community_id
      } = req.body;

      const images =
        (req.files as any)?.image?.map((f: any) => f.path) || [];

      const docs =
        (req.files as any)?.documents?.map((f: any) => f.path) || [];

      const result = await pool.query(
        `INSERT INTO events1 
        (heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls, community_id) 
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [heading, event_date, event_time || null, location, access_type, category, description, images, docs, community_id]
      );

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Server error");
    }
  }
);
router.put("/:id", upload.fields([
  { name: "image" },
  { name: "documents" }
]), async (req, res) => {
  try {
    const { id } = req.params;
    const { heading, event_date, event_time, location, access_type, category, description } = req.body;

    const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
    const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];

    const result = await pool.query(
      `UPDATE events1 
       SET heading = $1, event_date = $2, event_time = $3,
           location = $4, access_type = $5, category = $6,
           description = $7,
           image_urls = CASE WHEN $8::text[] <> '{}' THEN $8 ELSE image_urls END,
           document_urls = CASE WHEN $9::text[] <> '{}' THEN $9 ELSE document_urls END
       WHERE id = $10 
       RETURNING *`,
      [heading, event_date, event_time || null, location, access_type, category, description, images, docs, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM events1 WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

export default router;