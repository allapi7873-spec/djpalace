import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'k4g5pmje',
  api_key: process.env.CLOUDINARY_API_KEY || '926255369394272',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'LOENsSZ8kj4vUMvRw4Y1tsG3T-U',
  secure: true,
});

export default cloudinary;
