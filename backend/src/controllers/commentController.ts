import { Response, NextFunction } from 'express';
import { z } from 'zod';
import prisma from '../config/db';
import { AuthenticatedRequest } from '../middleware/auth';

const commentCreateSchema = z.object({
  content: z.string().min(1, 'Comment content cannot be empty'),
  postId: z.string().min(1, 'Post ID is required'),
  parentCommentId: z.string().optional(),
});

interface CommentNode {
  id: string;
  content: string;
  postId: string;
  userId: string;
  parentCommentId: string | null;
  createdAt: Date;
  user: {
    id: string;
    name: string;
    avatar: string | null;
  };
  replies: CommentNode[];
}

export async function createComment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const parseResult = commentCreateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        message: parseResult.error.errors.map(err => err.message).join(', '),
      });
    }

    const { content, postId, parentCommentId } = parseResult.data;

    // Check if post exists
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if parent comment exists if parentCommentId is provided
    if (parentCommentId) {
      const parentComment = await prisma.comment.findUnique({ where: { id: parentCommentId } });
      if (!parentComment) {
        return res.status(404).json({ message: 'Parent comment not found' });
      }
    }

    const comment = await prisma.comment.create({
      data: {
        content,
        postId,
        userId: req.user.id,
        parentCommentId: parentCommentId || null,
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, avatar: true },
        },
      },
    });

    return res.status(201).json({ comment });
  } catch (err) {
    return next(err);
  }
}

export async function getPostComments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { postId } = req.params;

    // Check if post exists
    const post = await prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Fetch all comments for the post
    const comments = await prisma.comment.findMany({
      where: { postId },
      include: {
        user: {
          select: { id: true, name: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Build hierarchical tree structure in memory
    const commentMap: Record<string, CommentNode> = {};
    const rootComments: CommentNode[] = [];

    comments.forEach(comment => {
      commentMap[comment.id] = {
        id: comment.id,
        content: comment.content,
        postId: comment.postId,
        userId: comment.userId,
        parentCommentId: comment.parentCommentId,
        createdAt: comment.createdAt,
        user: comment.user,
        replies: [],
      };
    });

    comments.forEach(comment => {
      const node = commentMap[comment.id];
      if (comment.parentCommentId) {
        const parent = commentMap[comment.parentCommentId];
        if (parent) {
          parent.replies.push(node);
        } else {
          rootComments.push(node);
        }
      } else {
        rootComments.push(node);
      }
    });

    return res.json({ comments: rootComments });
  } catch (err) {
    return next(err);
  }
}

// Helper function to find all descendant comment IDs recursively
async function getDescendantIds(commentId: string): Promise<string[]> {
  const replies = await prisma.comment.findMany({
    where: { parentCommentId: commentId },
    select: { id: true },
  });

  let ids = replies.map(r => r.id);
  for (const reply of replies) {
    const childIds = await getDescendantIds(reply.id);
    ids = ids.concat(childIds);
  }
  return ids;
}

export async function deleteComment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const { id } = req.params;

    const comment = await prisma.comment.findUnique({
      where: { id },
      include: { post: true },
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Verify ownership: comment author, post author, or admin
    const isCommentAuthor = comment.userId === req.user.id;
    const isPostAuthor = comment.post.authorId === req.user.id;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Retrieve all descendants to delete them recursively and prevent FK violations
    const descendantIds = await getDescendantIds(id);

    await prisma.comment.deleteMany({
      where: {
        id: { in: [id, ...descendantIds] },
      },
    });

    return res.json({ message: 'Comment and replies deleted successfully' });
  } catch (err) {
    return next(err);
  }
}
