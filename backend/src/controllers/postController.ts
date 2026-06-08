import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';
import { generateSlug } from '../utils/slug';
import { estimateReadingTime } from '../utils/readingTime';
import jwt from 'jsonwebtoken';

const postCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
  category: z.string().min(2, 'Category is required'),
  tags: z.array(z.string()).optional(),
  featuredImage: z.string().optional(),
});

const postUpdateSchema = z.object({
  title: z.string().min(3).optional(),
  content: z.string().min(10).optional(),
  category: z.string().min(2).optional(),
  tags: z.array(z.string()).optional(),
  featuredImage: z.string().optional(),
});

export async function createPost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const parseResult = postCreateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        message: parseResult.error.errors.map(err => err.message).join(', '),
      });
    }

    const { title, content, category, tags = [], featuredImage } = parseResult.data;

    // Generate unique slug
    let slug = generateSlug(title);
    const existingPost = await prisma.post.findUnique({ where: { slug } });
    if (existingPost) {
      slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const post = await prisma.post.create({
      data: {
        title,
        content,
        slug,
        category,
        tags,
        featuredImage: featuredImage || null,
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    return res.status(201).json({ post });
  } catch (err) {
    return next(err);
  }
}

export async function getPosts(req: Request, res: Response, next: NextFunction) {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const tag = (req.query.tag as string) || '';
    const skip = (page - 1) * limit;

    // Build query filter
    const filter: any = {};

    if (search) {
      filter.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      filter.category = { equals: category, mode: 'insensitive' };
    }

    if (tag) {
      filter.tags = { has: tag };
    }

    // Fetch posts and count total
    const [posts, total] = await prisma.$transaction([
      prisma.post.findMany({
        where: filter,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: {
            select: { id: true, name: true, avatar: true },
          },
          _count: {
            select: { comments: true, likes: true },
          },
        },
      }),
      prisma.post.count({ where: filter }),
    ]);

    const formattedPosts = posts.map(post => ({
      ...post,
      readingTime: estimateReadingTime(post.content),
    }));

    return res.json({
      posts: formattedPosts,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getFeaturedPosts(req: Request, res: Response, next: NextFunction) {
  try {
    // Return top 3 posts by number of likes
    const posts = await prisma.post.findMany({
      take: 3,
      orderBy: {
        likes: {
          _count: 'desc',
        },
      },
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
        _count: {
          select: { comments: true, likes: true },
        },
      },
    });

    const formattedPosts = posts.map(post => ({
      ...post,
      readingTime: estimateReadingTime(post.content),
    }));

    return res.json({ posts: formattedPosts });
  } catch (err) {
    return next(err);
  }
}

export async function getPostBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params;

    const post = await prisma.post.findUnique({
      where: { slug },
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
        _count: {
          select: { comments: true, likes: true, bookmarks: true },
        },
      },
    });

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if the requesting user has liked/bookmarked this post
    let isLiked = false;
    let isBookmarked = false;

    // Check token from headers
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecret') as { id: string };
        const like = await prisma.like.findUnique({
          where: {
            userId_postId: {
              userId: decoded.id,
              postId: post.id,
            },
          },
        });
        isLiked = !!like;

        const bookmark = await prisma.bookmark.findUnique({
          where: {
            userId_postId: {
              userId: decoded.id,
              postId: post.id,
            },
          },
        });
        isBookmarked = !!bookmark;
      } catch (e) {
        // Ignore token errors for public routes
      }
    }

    const formattedPost = {
      ...post,
      readingTime: estimateReadingTime(post.content),
      isLiked,
      isBookmarked,
    };

    return res.json({ post: formattedPost });
  } catch (err) {
    return next(err);
  }
}

export async function getRelatedPosts(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params;

    const currentPost = await prisma.post.findUnique({
      where: { slug },
      select: { id: true, category: true, tags: true },
    });

    if (!currentPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Get posts in same category, excluding current post, limited to 3
    const posts = await prisma.post.findMany({
      where: {
        category: currentPost.category,
        id: { not: currentPost.id },
      },
      take: 3,
      orderBy: { createdAt: 'desc' },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true, likes: true } },
      },
    });

    const formattedPosts = posts.map(post => ({
      ...post,
      readingTime: estimateReadingTime(post.content),
    }));

    return res.json({ posts: formattedPosts });
  } catch (err) {
    return next(err);
  }
}

export async function updatePost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.params;

    const parseResult = postUpdateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        message: parseResult.error.errors.map(err => err.message).join(', '),
      });
    }

    // Verify ownership or admin
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { title, content, category, tags, featuredImage } = parseResult.data;
    const updateData: any = { category, tags, featuredImage };

    if (title) {
      updateData.title = title;
      // Re-generate slug if title changed
      if (title !== post.title) {
        let slug = generateSlug(title);
        const existingPost = await prisma.post.findUnique({ where: { slug } });
        if (existingPost && existingPost.id !== id) {
          slug = `${slug}-${Math.floor(1000 + Math.random() * 9000)}`;
        }
        updateData.slug = slug;
      }
    }

    if (content) {
      updateData.content = content;
    }

    const updatedPost = await prisma.post.update({
      where: { id },
      data: updateData,
      include: {
        author: {
          select: { id: true, name: true, avatar: true },
        },
      },
    });

    return res.json({ post: updatedPost });
  } catch (err) {
    return next(err);
  }
}

export async function deletePost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.params;

    // Verify ownership or admin
    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    await prisma.post.delete({ where: { id } });

    return res.json({ message: 'Post deleted successfully' });
  } catch (err) {
    return next(err);
  }
}

export async function toggleLikePost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.params;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: req.user.id,
          postId: id,
        },
      },
    });

    if (existingLike) {
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId: req.user.id,
            postId: id,
          },
        },
      });
      return res.json({ message: 'Post unliked successfully', liked: false });
    } else {
      await prisma.like.create({
        data: {
          userId: req.user.id,
          postId: id,
        },
      });
      return res.json({ message: 'Post liked successfully', liked: true });
    }
  } catch (err) {
    return next(err);
  }
}

export async function toggleBookmarkPost(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.params;

    const post = await prisma.post.findUnique({ where: { id } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: req.user.id,
          postId: id,
        },
      },
    });

    if (existingBookmark) {
      await prisma.bookmark.delete({
        where: {
          userId_postId: {
            userId: req.user.id,
            postId: id,
          },
        },
      });
      return res.json({ message: 'Post unbookmarked successfully', bookmarked: false });
    } else {
      await prisma.bookmark.create({
        data: {
          userId: req.user.id,
          postId: id,
        },
      });
      return res.json({ message: 'Post bookmarked successfully', bookmarked: true });
    }
  } catch (err) {
    return next(err);
  }
}

export async function getBookmarkedPosts(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user.id },
      include: {
        post: {
          include: {
            author: {
              select: { id: true, name: true, avatar: true },
            },
            _count: {
              select: { comments: true, likes: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const posts = bookmarks.map(b => b.post);
    const formattedPosts = posts.map(post => ({
      ...post,
      readingTime: estimateReadingTime(post.content),
    }));

    return res.json({ posts: formattedPosts });
  } catch (err) {
    return next(err);
  }
}

