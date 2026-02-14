import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { PostModule } from './post/post.module';
import { BookmarkModule } from './bookmark/bookmark.module';
import { LikeModule } from './like/like.module';
import { CommentModule } from './comment/comment.module';
import { NotificationModule } from './notification/notification.module';
@Module({
  imports: [AuthModule,TypeOrmModule.forRoot({
type: 'postgres', 
host: 'localhost',
port: 5432, 
username: 'postgres', 
password: 'postgres', 
database: 'Scriptorium', 
autoLoadEntities: true, 
synchronize: true, 
}), UsersModule, PostModule, BookmarkModule, LikeModule, CommentModule, NotificationModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
