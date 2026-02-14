import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { CommentService } from './comment.service';

@Controller('comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Post()
  create(@Body() body: any) {
    return this.commentService.create(body);
  }

  @Get('post/:postId')
  findAll(@Param('postId') postId: string) {
    return this.commentService.findAllByPost(postId);
  }
}