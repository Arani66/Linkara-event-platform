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
        field_name,
        field_link,
        community_id
      } = req.body;

      const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
      const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];

      const result = await pool.query(
        `INSERT INTO events1 
        (heading, event_date, event_time, location, access_type, category, description, field_name, field_link, image_urls, document_urls, community_id) 
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
        //  ✅ 12 columns                                  ✅ $1 to $12
        [heading, event_date, event_time || null, location, access_type, category, description, field_name || null, field_link || null, images, docs, community_id]
        //  1       2          3                   4         5            6         7             8                   9                  10      11    12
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
    const { heading, event_date, event_time, location, access_type, category, description, field_name, field_link } = req.body;

    const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
    const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];

    const result = await pool.query(
      `UPDATE events1 
       SET heading = $1, event_date = $2, event_time = $3,
           location = $4, access_type = $5, category = $6,
           description = $7, field_name = $8, field_link = $9,
           image_urls = CASE WHEN $10::text[] <> '{}' THEN $10 ELSE image_urls END,
           document_urls = CASE WHEN $11::text[] <> '{}' THEN $11 ELSE document_urls END
       WHERE id = $12
       RETURNING *`,
      // ✅ $1  $2          $3                  $4       $5           $6        $7           $8                  $9                  $10     $11   $12
      [heading, event_date, event_time || null, location, access_type, category, description, field_name || null, field_link || null, images, docs, id]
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