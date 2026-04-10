import { Module } from '@nestjs/common';
import { ProfilesRepository, ProfilesService } from './application';
import { ProfilesPrismaRepository } from './infrastructure';
import { ProfilesGrpcController } from './transport';

@Module({
  controllers: [ProfilesGrpcController],
  providers: [
    ProfilesService,
    {
      provide: ProfilesRepository,
      useClass: ProfilesPrismaRepository,
    },
  ],
})
export class ProfilesModule {}
