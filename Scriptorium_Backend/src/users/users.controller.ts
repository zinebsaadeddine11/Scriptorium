import { Controller ,Param,Body,Put,Get,Post,UseInterceptors,UploadedFile,Query} from '@nestjs/common';
import { UsersService } from './users.service';
import { diskStorage} from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
@Controller('users')
export class UsersController {
    constructor(private readonly userService: UsersService){}

    @Get('profile/:id')
async getProfile(
    @Param('id') id: number,
    @Query('currentUserId') currentUserId?: number
) {
    return this.userService.getProfile(id, currentUserId);
}

    // UPDATE profil (bio, displayName)
    @Put('profile/:id')
    async updateProfile(
        @Param('id') id: number,
        @Body('displayName') displayName: string,
        @Body('bio') bio: string
    ) {
        return this.userService.updateProfile(id, displayName, bio);
    }

    // UPLOAD photo de profil
    @Post('profile/:id/avatar')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/profiles',
            filename: (req, file, cb) => {
                const randomName = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `${randomName}${extname(file.originalname)}`);
            }
        })
    }))
    async uploadAvatar(
        @Param('id') id: number,
        @UploadedFile() file: Express.Multer.File
    ) {
        return this.userService.uploadAvatar(id, file.filename);
    }

    // UPLOAD photo de couverture
    @Post('profile/:id/cover')
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: './uploads/covers',
            filename: (req, file, cb) => {
                const randomName = Date.now() + '-' + Math.round(Math.random() * 1E9);
                cb(null, `${randomName}${extname(file.originalname)}`);
            }
        })
    }))
    async uploadCover(
        @Param('id') id: number,
        @UploadedFile() file: Express.Multer.File
    ) {
        return this.userService.uploadCover(id, file.filename);
    }



    @Put('password/:id')
async updatePassword(
    @Param('id') id: number,
    @Body('oldPassword') oldPassword: string,
    @Body('newPassword') newPassword: string
) {
    return this.userService.updatePassword(id, oldPassword, newPassword);
}
 @Put('credentials/:id')
async updateCredentials(
    @Param('id') id: number,
    @Body('newEmail') newEmail: string,
    @Body('newUserName') newUserName: string
) {
    return this.userService.updateCredentials(id, newEmail, newUserName);
}

@Get('suggestions/:userId')
async getSuggestions(@Param('userId') userId: string) {
    return await this.userService.getSuggestions(+userId);
}

@Post('follow')
follow(@Body() body) {
  return this.userService.follow(body.userId, body.targetUserId);
}

@Post('unfollow')
unfollow(@Body() body) {
  return this.userService.unfollow(body.userId, body.targetUserId);
}
@Get(':userId/followers')
async getFollowers(
    @Param('userId') userId: string,
    @Query('currentUserId') currentUserId?: string
) {
    const currentUserIdNum = currentUserId ? +currentUserId : +userId;
    return this.userService.getFollowers(+userId, currentUserIdNum);
}

@Get(':userId/following')
async getFollowing(
    @Param('userId') userId: string,
    @Query('currentUserId') currentUserId?: string
) {
    const currentUserIdNum = currentUserId ? +currentUserId : +userId;
    return this.userService.getFollowing(+userId, currentUserIdNum);
}
@Get('search')
async searchUsers(@Query('q') query: string) {
    return this.userService.searchUsers(query);
}

}
