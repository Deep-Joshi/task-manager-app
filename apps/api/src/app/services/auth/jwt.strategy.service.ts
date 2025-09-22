import { Injectable, NotFoundException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserDTO } from '@secure-task-manager-app/data';
import { JwtDTO } from '@secure-task-manager-app/auth';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    public constructor(
        @InjectRepository(User) private usersRepo: Repository<User>,
        config: ConfigService
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: config.getOrThrow<string>('config.jwt.secret'),
        });
    }

    public async validate(payload: JwtDTO): Promise<UserDTO> {
        const user = await this.usersRepo.findOne({
            where: { id: payload.sub },
            relations: ['role', 'organization'],
        });
        if (!user) throw new NotFoundException('The user does not exist');

        return {
            id: user.id,
            email: user.email,
            role: user.role.name,
            roleId: user.role.id,
            organizationId: user.organization.id,
        };
    }
}
