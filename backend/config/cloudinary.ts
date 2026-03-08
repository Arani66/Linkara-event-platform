import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

// 1. Log into Cloudinary using your .env passwords
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

if (process.env.CLOUDINARY_CLOUD_NAME) {
  console.log('☁️  Cloudinary configured successfully!');
} else {
  console.error('❌ Cloudinary config missing! Check your .env file.');
}

// 2. Tell Multer to act as a traffic cop for files
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    
    // 📄 PDF ROUTING
    if (file.fieldname === 'pdf' || file.mimetype === 'application/pdf') {
      return {
        folder: 'linkara_documents', // Pro-move: Separate folder for docs!
        resource_type: 'raw',
        format: 'pdf', // <--- THIS fixes your download issue! It forces the .pdf extension.
      };
    }
    
    // 📸 IMAGE ROUTING
    return {
      folder: 'linkara_images', // Pro-move: Separate folder for images!
      resource_type: 'image',
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    };
  },
});

// 3. Create the actual upload middleware
export const upload = multer({ storage: storage });
export default cloudinary;