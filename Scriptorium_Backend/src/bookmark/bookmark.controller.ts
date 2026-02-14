import { Controller, Get, Post, Body, Param, Delete } from '@nestjs/common';
import { BookmarkService } from './bookmark.service';

@Controller('bookmarks')
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  // Route: POST /bookmarks
  @Post()
  create(@Body() data: { userId: number; postId: number }) {
    return this.bookmarkService.create(data.userId, data.postId);
  }

  // Route: GET /bookmarks/user/:userId
  @Get('user/:userId')
  findAll(@Param('userId') userId: string) {
    return this.bookmarkService.findAllByUser(+userId);
  }

  // Route: DELETE /bookmarks/:id
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.bookmarkService.remove(+id);
  }
}