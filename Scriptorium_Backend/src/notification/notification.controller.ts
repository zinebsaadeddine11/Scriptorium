import { Controller, Get, Post, Param,ParseIntPipe } from '@nestjs/common';
import { NotificationService } from './notification.service';

@Controller('notification')
export class NotificationController {
  constructor(private readonly notifService: NotificationService) {}

  @Get('user/:userId')
  getNotifications(@Param('userId') userId: number) {
    return this.notifService.findAllForUser(userId);
  }


  
}