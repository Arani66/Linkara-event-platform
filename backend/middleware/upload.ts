// src/middleware/upload.ts
import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';

// Ensure upload directories exist
const uploadDirs = ['uploads/proposals', 'uploads/events', 'uploads/posts', 'uploads/logos', 'uploads/listings', 'uploads/profiles', 'uploads/proofs'];
uploadDirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    let folder = 'uploads/';
    
    // Check both req.path and req.baseUrl for routing
    const routePath = req.baseUrl + req.path;
    
    if (file.fieldname === 'pdf' || routePath.includes('proposal')) {
      folder += 'proposals';
    } else if (file.fieldname === 'proof_document' || routePath.includes('signup')) {
      folder += 'proofs';
    } else if (routePath.includes('events')) {
      folder += 'events';
    } else if (routePath.includes('posts')) {
      folder += 'posts';
    } else if (file.fieldname === 'logo' || routePath.includes('logo') || routePath.includes('communities')) {
      folder += 'logos';
    } else if (routePath.includes('sponsorship-listing')) {
      folder += 'listings';
    } else if (routePath.includes('volunteer-profile') || routePath.includes('profile-image')) {
      folder += 'profiles';
    }
    
    console.log(`📁 Uploading to: ${folder} (route: ${routePath})`); // ✅ Debug log
    
    cb(null, folder);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const filename = uniqueSuffix + path.extname(file.originalname);
    
    console.log(`📝 Filename: ${filename}`); // ✅ Debug log
    
    cb(null, filename);
  },
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  // PDF files for proposals and proof documents
  if (file.fieldname === 'pdf' || file.fieldname === 'proof_document') {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'));
    }
  }
  // Image files for events, posts, logos
  else if (['image', 'logo'].includes(file.fieldname)) {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});