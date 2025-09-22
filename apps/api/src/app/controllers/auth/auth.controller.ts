import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from '../../services';
import { randomUUID } from 'crypto';

@Controller('auth')
export class AuthController {
    public constructor(private authService: AuthService) {}

    @Post('register')
    public async register(
        @Body() body: { email: string; password: string }
    ): Promise<{ id: number; email: string }> {
        const user = await this.authService.register(randomUUID(), body.email, body.password);
        return { id: user.id, email: user.email };
    }

    @Post('login')
    public async login(
        @Body() body: { email: string; password: string }
    ): Promise<{ accessToken: string; organizationInfo: any }> {
        const validationResponse = await this.authService.validateUser(
            randomUUID(),
            body.email,
            body.password
        );
        const loginResponse = await this.authService.login(validationResponse.user);
        return {
            accessToken: loginResponse.accessToken,
            organizationInfo: validationResponse.organizationInfo,
        };
    }
}
