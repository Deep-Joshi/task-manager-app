import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { LogLevel, Organization, RoleType, User } from '@secure-task-manager-app/data';
import { BaseService } from '../base';
import { LogService } from '../log';

@Injectable()
export class AuthService extends BaseService {
    public constructor(
        @InjectRepository(User) private userRepository: Repository<User>,
        @InjectRepository(Organization) private organizationRepository: Repository<Organization>,
        private jwtService: JwtService,
        logService: LogService
    ) {
        super(logService);
    }

    public async register(requestId: string, email: string, password: string): Promise<User> {
        try {
            const hashed = await bcrypt.hash(password, 10);
            const newUser = await this.userRepository.save(
                this.userRepository.create({ email, password: hashed, organizationId: 4 })
            );
            this.logMessage(
                requestId,
                LogLevel.INFO,
                newUser.id,
                newUser.role.name,
                `Successully registered new user: ${email}`,
                [AuthService.name, this.register.name]
            );
            return newUser;
        } catch (error) {
            const message = `Could not register user: ${email} due to an error`;
            this.logMessage(
                requestId,
                LogLevel.ERROR,
                0,
                RoleType.DEVELOPER,
                `${message}: ${error.message}`,
                [AuthService.name, this.register.name]
            );
            throw Error(message);
        }
    }

    public async validateUser(
        requestId: string,
        email: string,
        pass: string
    ): Promise<{ user: User; organizationInfo: unknown[] }> {
        try {
            const user = await this.userRepository.findOne({
                where: { email },
                relations: ['role', 'organization'],
            });
            if (!user) throw new UnauthorizedException('Invalid credentials');

            const isMatch = await bcrypt.compare(pass, user.password);
            if (!isMatch) throw new UnauthorizedException('Invalid credentials');

            const organizationInfo = [{ id: user.organization.id, name: user.organization.name }];
            const childOrganizations = await this.organizationRepository.find({
                where: { parentOrgId: user.organization.id },
            });
            for (const organization of childOrganizations) {
                organizationInfo.push({ id: organization.id, name: organization.name });
            }
            this.logMessage(
                requestId,
                LogLevel.INFO,
                user.id,
                user.role.name,
                `Successfully validated the user: ${email}`,
                [AuthService.name, this.validateUser.name]
            );
            return { user, organizationInfo };
        } catch (error) {
            const message = `Could not validate user: ${email} due to an error`;
            this.logMessage(
                requestId,
                LogLevel.ERROR,
                0,
                RoleType.DEVELOPER,
                `${message}: ${error.message}`,
                [AuthService.name, this.validateUser.name]
            );
            throw Error(message);
        }
    }

    public async login(user: User): Promise<{ accessToken: string }> {
        const payload = { sub: user.id, email: user.email };
        return {
            accessToken: this.jwtService.sign(payload),
        };
    }
}
