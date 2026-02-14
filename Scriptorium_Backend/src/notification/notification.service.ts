import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './Entities/notification.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private repo: Repository<Notification>,
  ) {}

  async create(recipientId: number, actorId: number, type: string, postId?: number) {
    if (recipientId === actorId) return;
    
    const notifData: any = {
      recipient: { id: recipientId },
      actor: { id: actorId },
      type,
      ...(postId && { post: { id: postId } }),
    };

    if (postId) {
      notifData.post = { id: postId };
    }

    const notif = this.repo.create(notifData);
    return await this.repo.save(notif);
}

  async findAllForUser(userId: number) {
    return await this.repo.find({
      where: { recipient: { id: userId } },
      relations: ['actor', 'post'],
      order: { createdAt: 'DESC' },
    });
  }


}