import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookmarkService } from './bookmark.service';
import { BookmarkController } from './bookmark.controller';
import { Bookmark } from './Entities/bookmark.entity';
import { NotificationModule } from 'src/notification/notification.module';
import{Post} from 'src/post/Entities/post.entity'
@Module({
  imports: [TypeOrmModule.forFeature([Bookmark,Post]),NotificationModule,],
  controllers: [BookmarkController],
  providers: [BookmarkService],
})
export class BookmarkModule {}