import { Router } from 'express';
import {
  createPost,
  getPosts,
  getFeaturedPosts,
  getPostBySlug,
  getRelatedPosts,
  updatePost,
  deletePost,
  toggleLikePost,
  toggleBookmarkPost,
  getBookmarkedPosts,
} from '../controllers/postController';
import { protect } from '../middleware/auth';

const router = Router();

router.post('/', protect, createPost);
router.get('/', getPosts);
router.get('/featured', getFeaturedPosts);
router.get('/bookmarks', protect, getBookmarkedPosts);
router.get('/slug/:slug', getPostBySlug);
router.get('/related/:slug', getRelatedPosts);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, toggleLikePost);
router.post('/:id/bookmark', protect, toggleBookmarkPost);

export default router;
