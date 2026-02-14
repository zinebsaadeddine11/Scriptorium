import { Controller, Post,Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from 'src/users/Entities/users.entity';
@Controller('auth')
export class AuthController {
    constructor(private readonly authservice:AuthService){}
    @Post('signup')
    register(@Body() data: Partial<User>) { 
        return this.authservice.create(data);
    }

    @Post('login')
    login(@Body() data: Partial<User>) {
        return this.authservice.login(data);
    }

}
