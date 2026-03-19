import express from "express";
import pool from "../db";
import {upload} from '../config/cloudinary';

const router = express.Router();

router.post("/", upload.fields([
  { name: "image" },
  { name: "documents" }
]), async (req, res) => {
  try {
    const { caption, label, link,community_id,heading } = req.body;

    const images =
      (req.files as any)?.image?.map((f: any) => f.path) || [];

    const docs =
      (req.files as any)?.documents?.map((f: any) => f.path) || [];

   const result = await pool.query(
      "INSERT INTO posts1 (caption, label, link, image_urls, document_urls, community_id,heading) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [caption, label, link, images, docs, community_id,heading||null] // ✅ 6 columns, 6 values
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});
router.put("/:id", upload.fields([
  { name: "image" },
  { name: "documents" }
]), async (req, res) => {
  try {
    const { id } = req.params;
    const { caption, label, link, heading } = req.body;

    const images = (req.files as any)?.image?.map((f: any) => f.path) || [];
    const docs = (req.files as any)?.documents?.map((f: any) => f.path) || [];

    const result = await pool.query(
      `UPDATE posts1 
       SET caption = $1,
           label = $2,
           link = $3,
           heading = $4,
           image_urls = CASE WHEN $5::text[] <> '{}' THEN $5 ELSE image_urls END,
           document_urls = CASE WHEN $6::text[] <> '{}' THEN $6 ELSE document_urls END
       WHERE id = $7
       RETURNING *`,
      [caption, label, link, heading || null, images, docs, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Post not found" });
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
      "DELETE FROM posts1 WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

export default router;