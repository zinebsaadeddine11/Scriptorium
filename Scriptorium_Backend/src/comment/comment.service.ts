import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './Entities/comment.entity';
import { Post } from 'src/post/Entities/post.entity';
import { NotificationService } from 'src/notification/notification.service';
@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    @InjectRepository(Post) private postRepo: Repository<Post>, 
    private notifService: NotificationService,
  ) {}

  // 1. Sauvegarder un commentaire dans la base de données
  async create(body: any) {
    const newComment = this.commentRepository.create({
      content: body.content,
      user: { id: body.userId }, 
      post: { id: body.postId }, 
    });

    const post = await this.postRepo.findOne({
    where: { id: body.postId },
    relations: ['user'],
  });

  // 3. Trigger Notification
  if (post && post.user && post.user.id !== body.userId) {
    console.log("Tentative d'envoi de notification à l'user ID:", post.user.id);
    await this.notifService.create(
      post.user.id,    // recipientId
      body.userId,     // actorId
      'COMMENT',       // type
      post.id          // postId
    );
  }

    return await this.commentRepository.save(newComment);
  }

  // 2. Trouver tous les commentaires d'un post
  async findAllByPost(idDuPost: any) {
    return await this.commentRepository.find({
      where: { post: { id: idDuPost } },
      relations: ['user'],
      order: { createdAt: 'DESC' }, 
    });
  }
}