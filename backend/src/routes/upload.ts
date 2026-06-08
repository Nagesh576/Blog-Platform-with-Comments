import { Router, Request, Response } from 'express';
import { upload } from '../middleware/upload';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, upload.single('image'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Construct public relative URL
  const fileUrl = `/uploads/${req.file.filename}`;
  return res.json({
    message: 'Image uploaded successfully',
    url: fileUrl,
  });
});

export default router;
