import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BaseController } from './controllers/base/base.controller';
import config from '../../config/common.config';
import { AuthModule } from './modules';
import { LogService, SeedService, TasksService } from './services';
import { BaseService } from './services/base/base.service';
import { LogController, TasksController } from './controllers';
import { Log, Organization, Permission, Role, Task, User } from '@secure-task-manager-app/data';
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            load: [config],
            envFilePath: [`.env.${process.env.NODE_ENV}`, '.env'],
        }),

        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                type: 'postgres',
                host: configService.get<string>('config.database.host'),
                port: configService.get<number>('config.database.port'),
                username: configService.get<string>('config.database.username'),
                password: configService.get<string>('config.database.password'),
                database: configService.get<string>('config.database.name'),
                autoLoadEntities: true,
                synchronize: true,
            }),
        }),
        TypeOrmModule.forFeature([User, Role, Organization, Task, Permission, Log]),
        AuthModule,
    ],
    controllers: [BaseController, TasksController, LogController],
    providers: [BaseService, SeedService, TasksService, LogService],
})
export class AppModule implements OnApplicationBootstrap {
    public constructor(private readonly seedService: SeedService) {}

    public async onApplicationBootstrap(): Promise<void> {
        if (process.env.NODE_ENV !== 'production') await this.seedService.seed();
    }
}
