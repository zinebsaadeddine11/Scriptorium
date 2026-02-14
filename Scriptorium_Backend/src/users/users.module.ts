import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './Entities/users.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]),NotificationModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [TypeOrmModule] 
})
export class UsersModule {}