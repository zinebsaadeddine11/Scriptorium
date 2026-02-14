import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bookmark } from './Entities/bookmark.entity';
import { Post } from 'src/post/Entities/post.entity';
import { NotificationService } from 'src/notification/notification.service';
@Injectable()
export class BookmarkService {
  constructor(
    @InjectRepository(Bookmark)
    private readonly bookmarkRepository: Repository<Bookmark>,
    @InjectRepository(Post)
    private readonly postRepo: Repository<Post>,

    private readonly notifService: NotificationService,
  ) {}

  // Ajouter un post en signet
  async create(userId: number, postId: number) {

    const post = await this.postRepo.findOne({
    where: { id: postId },
    relations: ['user'],
  });

  if (!post) {
    console.error(`Post ${postId} introuvable !`);
    throw new NotFoundException('Post non trouvé');
  }
    // Vérifier si déjà en signet
    const existing = await this.bookmarkRepository.findOne({
      where: { user: { id: userId }, post: { id: postId } },
    });

    if (existing) {
      throw new ConflictException('Ce post est déjà dans vos signets');
    }

    const newBookmark = this.bookmarkRepository.create({
      user: { id: userId },
      post: { id: postId },
    });

     if (post.user && post.user.id !== userId) {
    console.log(`Envoi notif de ${userId} vers ${post.user.id}`);
    await this.notifService.create(post.user.id, userId, 'BOOKMARK', postId);
  } else {
    console.log("Pas de notification (soit même user, soit owner null)");
  }

    return await this.bookmarkRepository.save(newBookmark);
  }

  // Récupérer tous les signets d'un utilisateur
  async findAllByUser(userId: number) {
    return await this.bookmarkRepository.find({
      where: { 
        user: { id: userId },
        post: { isDeleted: false } // Filter deleted posts
      },
      relations: ['post', 'post.user', 'post.parentPost', 'post.parentPost.user'],
      order: { createdAt: 'DESC' },
    });
  }

  // Supprimer un signet
  async remove(id: number) {
    const result = await this.bookmarkRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Signet non trouvé');
    }
    return { message: 'Signet supprimé avec succès' };
  }
}