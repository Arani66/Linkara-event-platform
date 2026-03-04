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
        (heading, event_date, event_time, location, access_type, category, description, image_urls, document_urls) 
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) 
        RETURNING *`,
        [
          heading,
          event_date,
          event_time  || null,
          location,
          access_type,
          category,
          description,
          images,
          docs,
          community_id
        ]
      );

      res.json(result.rows[0]);
    } catch (err) {
      console.error(err);
      res.status(500).send("Server error");
    }
  }
);

export default router;