import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Like } from './Entities/like.entity';
import { NotificationService } from 'src/notification/notification.service';
import { Post } from 'src/post/Entities/post.entity';
@Injectable()
export class LikeService {
  constructor(
    @InjectRepository(Like)
    private readonly likeRepository: Repository<Like>,
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,

    private readonly notifService: NotificationService,
  ) { }

  async toggleLike(userId: number, postId: number) {
   
    const post = await this.postRepository.findOne({
      where: { id: postId },
      relations: ['user', 'parentPost', 'parentPost.user'],
    });

    if (!post) throw new NotFoundException('Post introuvable');

   
    const existingLike = await this.likeRepository.findOne({
      where: {
        user: { id: userId },
        post: { id: postId }
      },
    });

    if (existingLike) {
      // Unlike
      await this.likeRepository.remove(existingLike);

      return {
        success: true,
        isLiked: false,
        message: 'Like retiré'
      };
    } else {
      // Like
      const newLike = this.likeRepository.create({
        user: { id: userId },
        post: { id: postId },
      });

      await this.likeRepository.save(newLike);

      // --- NOTIFICATION ---
  
      const postAuthor = post.user;
      if (postAuthor && postAuthor.id !== userId) {
        await this.notifService.create(
          postAuthor.id,
          userId,
          'LIKE',
          postId
        );
      }

      return {
        success: true,
        isLiked: true,
        message: 'Like ajouté'
      };
    }
  }

  async countLikesByPost(postId: number): Promise<number> {
    return await this.likeRepository.count({
      where: { post: { id: postId } }
    });
  }

  async isPostLikedByUser(userId: number, postId: number): Promise<boolean> {
    const count = await this.likeRepository.count({
      where: { user: { id: userId }, post: { id: postId } }
    });
    return count > 0;
  }
  async findByUser(userId: number) {
    
    const currentLikes = await this.likeRepository.find({
      where: { user: { id: userId } },
      relations: [
        'post',
        'post.user',
        'post.likes',
        'post.likes.user',
        'post.comments',
        'post.reposts',
        'post.parentPost',
        'post.parentPost.user',
        'post.parentPost.likes',
        'post.parentPost.comments'
      ]
    });

    if (currentLikes.length === 0) {
      return [];
    }

    
    const likedPostIds = new Set(currentLikes.map(like => like.post.id));

    
    return currentLikes
      .filter(like => {
        
        return likedPostIds.has(like.post.id) && !like.post.isDeleted;
      })
      .sort((a, b) => {
        const dateA = a.post.createdAt ? new Date(a.post.createdAt).getTime() : 0;
        const dateB = b.post.createdAt ? new Date(b.post.createdAt).getTime() : 0;
        return dateB - dateA;
      })
      .map(like => {
        const post = like.post;
        const isRepost = post.isRepost || false;33
        const targetPost = isRepost && post.parentPost ? post.parentPost : post;

        return {
          id: post.id, 
          content: post.content,
          authorName: post.authorName,
          tags: post.tags,
          createdAt: post.createdAt,
          userId: post.user?.id,
          user: {
            id: post.user?.id,
            username: post.user?.username,
            displayName: post.user?.displayName,
            profilePhotoUrl: post.user?.profilePhotoUrl,
          },
          isLikedByUser: true, 
          likesCount: targetPost.likes?.length || 0,
          commentsCount: targetPost.comments?.length || 0,
          repostsCount: isRepost ? 0 : (post.reposts?.length || 0),
          isRepost: isRepost,
          parentPost: isRepost && post.parentPost ? {
            id: post.parentPost.id,
            content: post.parentPost.content,
            authorName: post.parentPost.authorName,
            userId: post.parentPost.user?.id,
            user: {
              id: post.parentPost.user?.id,
              username: post.parentPost.user?.username,
              displayName: post.parentPost.user?.displayName,
              profilePhotoUrl: post.parentPost.user?.profilePhotoUrl,
            }
          } : null
        };
      });
  }
}