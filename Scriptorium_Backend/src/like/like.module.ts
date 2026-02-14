import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LikeController } from './like.controller';
import { LikeService } from './like.service';
import { Like } from './Entities/like.entity';
import { Post } from '../post/Entities/post.entity'; 
import { NotificationModule } from '../notification/notification.module'; 

@Module({
  imports: [
    TypeOrmModule.forFeature([Like, Post]),
    NotificationModule, 
  ],
  controllers: [LikeController],
  providers: [LikeService],
  exports: [LikeService],
})
export class LikeModule {}