import { Router } from 'express';
import { createComment, getPostComments, deleteComment } from '../controllers/commentController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, createComment);
router.get('/post/:postId', getPostComments);
router.delete('/:id', protect, deleteComment);

export default router;
