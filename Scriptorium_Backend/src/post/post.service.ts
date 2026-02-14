import { Injectable, BadRequestException, NotFoundException, ConflictException } from '@nestjs/common';
import { Post } from './Entities/post.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/Entities/users.entity';

@Injectable()
export class PostService {
    constructor(
        @InjectRepository(Post)
        private postRepository: Repository<Post>,
        @InjectRepository(User) private userRepo: Repository<User>
    ) { }
    
    async create(data: Partial<Post>, userId: number) {
        if (!data.content || data.content.trim() === '') {
            throw new BadRequestException('Le contenu ne peut pas être vide');
        }
        if (data.content.length > 280) {
            throw new BadRequestException('Le contenu est trop long (max 280 caractères)');
        }
        const user = await this.userRepo.findOneBy({ id: userId });
        if (!user) {
            throw new BadRequestException("Utilisateur non trouvé. Impossible de publier.");
        }
        const newPost = this.postRepository.create({
            content: data.content.trim(),
            tags: data.tags || [],
            authorName: user.username,
            user: user,
            createdAt: new Date(),
        });

        return await this.postRepository.save(newPost);
    }

    private async findOriginalPost(post: Post): Promise<Post> {
        let currentPost = post;
        
        while (currentPost.isRepost && currentPost.parentPost) {
            const foundPost = await this.postRepository.findOne({
                where: { id: currentPost.parentPost.id },
                relations: ['user', 'parentPost']
            });
            
            if (!foundPost) break;
            currentPost = foundPost;
        }
        
        return currentPost;
    }

    async createRepost(originalPostId: number, userId: number) {
        const post = await this.postRepository.findOne({
            where: { id: originalPostId },
            relations: ['user', 'parentPost', 'parentPost.user']
        });

        if (!post) {
            throw new NotFoundException("Le post n'existe pas");
        }

        const userWhoReposts = await this.userRepo.findOneBy({ id: userId });
        if (!userWhoReposts) {
            throw new BadRequestException("Utilisateur non trouvé.");
        }

        
        const originalPost = await this.findOriginalPost(post);

        
        const existingRepost = await this.postRepository.findOne({
            where: {
                user: { id: userId },
                isRepost: true,
                parentPost: { id: originalPost.id },
                isDeleted: false
            }
        });

        if (existingRepost) {
            throw new ConflictException("Vous avez déjà republié ce post");
        }

        const repost = this.postRepository.create({
            content: originalPost.content,
            authorName: userWhoReposts.username,
            tags: originalPost.tags,
            isRepost: true,
            parentPost: originalPost,
            user: userWhoReposts,
            createdAt: new Date(),
        });

        const savedRepost = await this.postRepository.save(repost);

        return await this.postRepository.findOne({
            where: { id: savedRepost.id },
            relations: ['user', 'parentPost', 'parentPost.user']
        });
    }

    async findAll(currentUserId?: number) {
        const posts = await this.postRepository.createQueryBuilder('post')
        .where('post.isDeleted = :isDeleted', { isDeleted: false })
            .leftJoinAndSelect('post.user', 'user')
            .leftJoinAndSelect('user.followers', 'authorFollowers')
            .leftJoinAndSelect('post.parentPost', 'parentPost')
            .leftJoinAndSelect('parentPost.user', 'parentPostUser')
            .leftJoinAndSelect('parentPostUser.followers', 'parentPostUserFollowers') 
            .leftJoinAndSelect('parentPost.parentPost', 'parentPostParent')
            .leftJoinAndSelect('parentPostParent.user', 'parentPostParentUser') 
            .leftJoinAndSelect('parentPostParentUser.followers', 'parentPostParentUserFollowers') 
            .leftJoinAndSelect('likes.user', 'likeUser')
            .loadRelationCountAndMap('post.likesCount', 'post.likes')
            .loadRelationCountAndMap('post.commentsCount', 'post.comments')

            .loadRelationCountAndMap('post.repostsCount', 'post.reposts', 'repost', 
                (qb) => qb.andWhere('repost.isDeleted = :isDeleted', { isDeleted: false }))
            .orderBy('post.createdAt', 'DESC')
            .getMany();

        let userReposts: Post[] = [];
        if (currentUserId) {
            userReposts = await this.postRepository.find({
                where: {
                    user: { id: currentUserId },
                    isRepost: true
                },
                relations: ['parentPost']
            });
        }

        return posts.map(post => {
            const author = post.user;

            let isFollowingAuthor = false;
            let originalAuthor = author;
            
            // Si c'est un repost, trouver l'auteur du post original
            if (post.isRepost && post.parentPost) {
                let currentPost = post.parentPost;
                
                while (currentPost.isRepost && currentPost.parentPost) {
                    currentPost = currentPost.parentPost;
                }
                
                originalAuthor = currentPost.user;
            }
            
            // Vérifier si on suit l'auteur ORIGINAL
            if (currentUserId && originalAuthor?.followers) {
                isFollowingAuthor = originalAuthor.followers.some(f => f.id === Number(currentUserId));
            }

            const isLikedByUser = currentUserId
                ? post.likes?.some(like => like.user?.id === Number(currentUserId))
                : false;

            let isRepostedByUser = false;
            if (currentUserId && userReposts.length > 0) {
           
                let originalPostId = post.id;
                
                if (post.isRepost && post.parentPost) {
                    originalPostId = post.parentPost.id;
                    
                    
                    if (post.parentPost.isRepost && post.parentPost.parentPost) {
                        originalPostId = post.parentPost.parentPost.id;
                    }
                }
                
                isRepostedByUser = userReposts.some(
                    repost => repost.parentPost?.id === originalPostId
                );
            }

            const likesCount = post['likesCount'] || 0;
            const commentsCount = post['commentsCount'] || 0;

            return {
                id: post.id,
                content: post.content,
                authorName: post.authorName,
                tags: post.tags,
                createdAt: post.createdAt,
                isDeleted: post.isDeleted || false,
                userId: author?.id,
                user: {
                    id: author?.id,
                    username: author?.username,
                    displayName: author?.displayName,
                    profilePhotoUrl: author?.profilePhotoUrl
                },
                isRepost: post.isRepost || false,
                parentPost: post.parentPost ? {
                    id: post.parentPost.id,
                    content: post.parentPost.content,
                    authorName: post.parentPost.authorName,
                    userId: post.parentPost.user?.id,
                    isRepost: post.parentPost.isRepost || false,
                    user: {
                        id: post.parentPost.user?.id,
                        username: post.parentPost.user?.username,
                        displayName: post.parentPost.user?.displayName,
                        profilePhotoUrl: post.parentPost.user?.profilePhotoUrl
                    }
                } : null,
                likesCount: likesCount,
                commentsCount: commentsCount,
                repostsCount: post['repostsCount'] || 0,
                isLikedByUser: isLikedByUser,
                isRepostedByUser: isRepostedByUser, 
                isFollowingAuthor: isFollowingAuthor,
                isOwnPost: currentUserId === author?.id
            };
        });
    }
    
    async searchPosts(query: string, currentUserId?: number) {
        if (!query || query.trim() === '') {
            return [];
        }

        const posts = await this.postRepository
            .createQueryBuilder('post')
            .where('post.isDeleted = :isDeleted', { isDeleted: false })
            .andWhere('(LOWER(post.content) LIKE :q OR LOWER(post.authorName) LIKE :q OR CAST(post.tags AS TEXT) ILIKE :q)', 
                { q: `%${query.toLowerCase()}%` })
            .leftJoinAndSelect('post.user', 'user')
            .leftJoinAndSelect('post.parentPost', 'parentPost')
            .leftJoinAndSelect('parentPost.user', 'parentPostUser')
            .leftJoinAndSelect('post.likes', 'likes')
            .leftJoinAndSelect('likes.user', 'likeUser')
            .leftJoinAndSelect('post.comments', 'comments')
            .leftJoinAndSelect('post.reposts', 'reposts', 'reposts.isDeleted = :repostDeleted', { repostDeleted: false })
            .orderBy('post.createdAt', 'DESC')
            .getMany();

        let userReposts: Post[] = [];
        if (currentUserId) {
            userReposts = await this.postRepository.find({
                where: {
                    user: { id: currentUserId },
                    isRepost: true
                },
                relations: ['parentPost']
            });
        }

        return posts.map(post => {
            const isLikedByUser = currentUserId
                ? post.likes?.some(like => like.user?.id === currentUserId)
                : false;

            let isRepostedByUser = false;
            if (currentUserId && userReposts.length > 0) {
                let originalPostId = post.id;
                if (post.isRepost && post.parentPost) {
                    originalPostId = post.parentPost.id;
                }
                isRepostedByUser = userReposts.some(
                    repost => repost.parentPost?.id === originalPostId
                );
            }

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
                    profilePhotoUrl: post.user?.profilePhotoUrl
                },
                isRepost: post.isRepost || false,
                parentPost: post.parentPost ? {
                    id: post.parentPost.id,
                    content: post.parentPost.content,
                    authorName: post.parentPost.authorName,
                    userId: post.parentPost.user?.id,
                    user: {
                        id: post.parentPost.user?.id,
                        username: post.parentPost.user?.username,
                        displayName: post.parentPost.user?.displayName,
                        profilePhotoUrl: post.parentPost.user?.profilePhotoUrl
                    }
                } : null,
                likesCount: post.likes?.length || 0,
                commentsCount: post.comments?.length || 0,
                repostsCount: post.reposts?.length || 0,
                isLikedByUser,
                isRepostedByUser 
            };
        });
    }

    async remove(id: number) {
        const post = await this.postRepository.findOne({
            where: { id },
            relations: ['reposts', 'user', 'parentPost'] 
        });

        if (!post) {
            throw new NotFoundException('Post non trouvé');
        }

        
        const isRepost = post.isRepost || false;
        const originalPostId = post.parentPost?.id || null;

        if (!post.isRepost && post.reposts && post.reposts.length > 0) {
            for (const repost of post.reposts) {
                repost.isDeleted = true;
                repost.content = '[Post original supprimé]';
                await this.postRepository.save(repost);
            }
        }

        post.isDeleted = true;
        await this.postRepository.save(post);

        return { 
            message: 'Post supprimé avec succès', 
            id,
            isRepost: isRepost, 
            originalPostId: originalPostId, 
            repostsAffected: !isRepost ? post.reposts?.length || 0 : 0
        };
    }

    async findByUser(userId: number, currentUserId?: number) {
         const posts = await this.postRepository
            .createQueryBuilder('post')
            .where('post.userId = :userId', { userId })
            .andWhere('post.isDeleted = :isDeleted', { isDeleted: false }) 
            .leftJoinAndSelect('post.parentPost', 'parentPost')
            .leftJoinAndSelect('parentPost.user', 'parentPostUser')
            .leftJoinAndSelect('post.user', 'user')
            .leftJoinAndSelect('post.likes', 'likes')
            .leftJoinAndSelect('likes.user', 'likeUser')
            .leftJoinAndSelect('post.comments', 'comments')
            .orderBy('post.createdAt', 'DESC')
            .getMany();

        let userReposts: Post[] = [];
        if (currentUserId) {
            userReposts = await this.postRepository.find({
                where: {
                    user: { id: currentUserId },
                    isRepost: true,
                    isDeleted: false 
                },
                relations: ['parentPost']
            });
        }

        return posts.map(post => {
            const isLikedByUser = currentUserId
                ? post.likes?.some(like => like.user?.id === currentUserId)
                : false;

            
            let isRepostedByUser = false;
            if (currentUserId && userReposts.length > 0) {
                let originalPostId = post.id;
                if (post.isRepost && post.parentPost) {
                    originalPostId = post.parentPost.id;
                }
                isRepostedByUser = userReposts.some(
                    repost => repost.parentPost?.id === originalPostId
                );
            }

            const likesCount = post.likes?.length || 0;
            const commentsCount = post.comments?.length || 0;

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
                    profilePhotoUrl: post.user?.profilePhotoUrl
                },
                isRepost: post.isRepost || false,
                parentPost: post.parentPost ? {
                    id: post.parentPost.id,
                    content: post.parentPost.content,
                    authorName: post.parentPost.authorName,
                    userId: post.parentPost.user?.id,
                    user: {
                        id: post.parentPost.user?.id,
                        username: post.parentPost.user?.username,
                        displayName: post.parentPost.user?.displayName,
                        profilePhotoUrl: post.parentPost.user?.profilePhotoUrl
                    }
                } : null,
                likesCount: likesCount,
                commentsCount: commentsCount,
                isLikedByUser: isLikedByUser,
                isRepostedByUser 
            };
        });
    }
}