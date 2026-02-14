import { Module } from '@nestjs/common';
import { CommentController } from './comment.controller';
import { CommentService } from './comment.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationModule } from 'src/notification/notification.module';
import { Comment } from './Entities/comment.entity';
import{Post} from 'src/post/Entities/post.entity'
@Module({
  imports: [TypeOrmModule.forFeature([Comment,Post]),NotificationModule,], 
  controllers: [CommentController],
  providers: [CommentService],
})
export class CommentModule {}