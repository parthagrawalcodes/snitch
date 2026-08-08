import ImageKit from '@imagekit/nodejs';
import { config } from '../config/config.js';

let client = null;
try {
    if (config.IMAGEKIT_PRIVATE_KEY && config.IMAGEKIT_PRIVATE_KEY !== "dummy_imagekit_private_key") {
        client = new ImageKit({
            privateKey: config.IMAGEKIT_PRIVATE_KEY,
        });
    }
} catch (err) {
    console.warn("ImageKit initialization skipped:", err.message);
}

export async function uploadFile({ buffer, fileName, folder = "snitch" }) {
    if (client) {
        try {
            const result = await client.files.upload({
                file: await ImageKit.toFile(buffer),
                fileName,
                folder
            });
            return result;
        } catch (err) {
            console.warn("ImageKit upload failed, using local image fallback:", err.message);
        }
    }

    // Fallback: convert buffer to base64 Data URL or provide standard placeholder
    const mimeType = fileName && fileName.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const base64Data = buffer ? buffer.toString('base64') : '';
    const fallbackUrl = base64Data
        ? `data:${mimeType};base64,${base64Data}`
        : 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800';

    return {
        url: fallbackUrl,
        fileId: `local_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`
    };
}