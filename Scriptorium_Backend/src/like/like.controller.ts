import { Controller, Post, Body, Get, Param, ParseIntPipe } from '@nestjs/common';
import { LikeService } from './like.service';

@Controller('likes')
export class LikeController {
  constructor(private readonly likeService: LikeService) {}

  
  @Post('toggle')
  async toggle(@Body() data: { userId: number; postId: number }) {
    return await this.likeService.toggleLike(data.userId, data.postId);
  }

  
  @Get('count/:postId')
  async getCount(@Param('postId', ParseIntPipe) postId: number) {
    const count = await this.likeService.countLikesByPost(postId);
    return { count };
  }

  @Get('user/:userId')
  async getLikedPostsByUser(@Param('userId', ParseIntPipe) userId: number) {
    return await this.likeService.findByUser(userId);
  }
}