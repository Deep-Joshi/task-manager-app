import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Log, Organization, Permission, User } from '@secure-task-manager-app/data';
import { AuthService, BaseService, JwtStrategy, LogService } from '../services';
import { AuthController } from '../controllers';

@Module({
    imports: [
        TypeOrmModule.forFeature([User, Log, Permission, Organization]),
        PassportModule,
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('config.jwt.secret'),
                signOptions: { expiresIn: config.get<string>('config.jwt.expiresIn') },
            }),
        }),
    ],
    providers: [AuthService, JwtStrategy, BaseService, LogService],
    controllers: [AuthController],
    exports: [AuthService],
})
export class AuthModule {}
