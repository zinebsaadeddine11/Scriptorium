import { Controller, Body, Post, Param, Delete, Get, Query } from '@nestjs/common';
import { Post as PostEntity } from './Entities/post.entity';
import { PostService } from './post.service';

@Controller('post')
export class PostController {

  constructor(private readonly postService: PostService) { }

  @Post('create')
  createPost(@Body() data: Partial<PostEntity>) {
    const userId = data['userId'];
    return this.postService.create(data, userId);
  }

  @Get('all')
  async findAll(@Query('currentUserId') currentUserId?: string) {
    const currentUserIdNum = currentUserId ? +currentUserId : undefined;
    return this.postService.findAll(currentUserIdNum);
  }

  @Delete(':id')
  remove(@Param('id') id: number) {
    return this.postService.remove(id);
  }

  @Post(':id/repost')
  async repost(@Param('id') id: number, @Body('userId') userId: number) {
    return this.postService.createRepost(id, userId);
  }

  @Get('user/:userId')
  async findByUser(
    @Param('userId') userId: string,
    @Query('currentUserId') currentUserId?: string
  ) {
    const currentUserIdNum = currentUserId ? +currentUserId : undefined;
    return await this.postService.findByUser(+userId, currentUserIdNum);
  }
  @Get('search')
  async searchPosts(
    @Query('q') query: string,
    @Query('currentUserId') currentUserId?: number | null
  ) {
    return this.postService.searchPosts(
      query,
      currentUserId != null ? +currentUserId : undefined
    );
  }
}