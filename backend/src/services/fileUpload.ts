import fs from 'fs';
import path from 'path';

/**
 * Uploads a base64 encoded file to the local filesystem inside backend/uploads/.
 * If saving fails, it returns the base64 string directly (fallback)
 * to keep the application functioning seamlessly.
 * 
 * @param base64Data The full base64 string (including data:image/png;base64, prefix)
 * @param pathArg The relative file path in the uploads folder (e.g. "national-ids/worker_123.png")
 * @returns The fully qualified URL of the uploaded file, or the original base64 string as fallback.
 */
export async function uploadFile(base64Data: string, pathArg: string): Promise<string> {
  // If base64Data is not actually base64 (already a URL), return it
  if (!base64Data.startsWith('data:')) {
    return base64Data;
  }

  try {
    // Extract mimetype and base64 string
    const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      throw new Error('Invalid base64 string format');
    }

    const base64Content = matches[2];
    const buffer = Buffer.from(base64Content, 'base64');

    const uploadsDir = path.join(process.cwd(), 'uploads');
    const filePath = path.join(uploadsDir, pathArg);
    const fileDir = path.dirname(filePath);

    // Ensure directory exists
    if (!fs.existsSync(fileDir)) {
      fs.mkdirSync(fileDir, { recursive: true });
    }

    // Write file to local disk
    fs.writeFileSync(filePath, buffer);

    // Get the base URL of the backend (e.g., VPS domain or localhost)
    const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5001}`;
    
    // Normalize path to avoid double slashes
    const normalizedPath = pathArg.startsWith('/') ? pathArg.slice(1) : pathArg;
    const fileUrl = `${backendUrl}/uploads/${normalizedPath}`;

    console.log('✅ File uploaded to local filesystem:', fileUrl);
    return fileUrl;
  } catch (err: any) {
    console.error('❌ Error uploading locally, falling back:', err.message);
    return base64Data;
  }
}
