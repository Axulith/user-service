import { Inject, Injectable, Logger } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { UserStatus } from '@prisma/client';
import type {
  CreateUserByAuthIdResponse,
  GetUserByAuthIdResponse,
  RemoveUserByAuthIdResponse,
  UpdateUserByAuthIdResponse,
  UpsertUserByAuthIdResponse,
} from '../../../grpc/generated/users/v1/users';
import { ProfilesRepository } from './profiles.repository';
import {
  normalizeRoles,
  toGrpcUser,
  validateUpsertProfileCommand,
} from '../domain';
import {
  GetUserByAuthIdDto,
  RemoveUserByAuthIdDto,
  UpdateUserByAuthIdDto,
  UpsertUserByAuthIdDto,
} from '../transport/dto';
import { PlatformEventsPublisher } from '../../../platform-events';

@Injectable()
export class ProfilesService {
  private readonly logger = new Logger(ProfilesService.name);

  constructor(
    @Inject(ProfilesRepository)
    private readonly profilesRepository: ProfilesRepository,
    private readonly platformEvents: PlatformEventsPublisher,
  ) {}

  async getUserByAuthId(
    dto: GetUserByAuthIdDto,
  ): Promise<GetUserByAuthIdResponse> {
    if (!dto.authUserId) {
      return { found: false, user: undefined };
    }

    const user = await this.profilesRepository.findUserByAuthUserId(
      dto.authUserId,
    );

    if (!user || user.status === UserStatus.DELETED) {
      return { found: false, user: undefined };
    }

    return {
      found: true,
      user: toGrpcUser(user),
    };
  }

  async createUserByAuthId(
    dto: UpsertUserByAuthIdDto,
  ): Promise<CreateUserByAuthIdResponse> {
    try {
      const validatedInput = validateUpsertProfileCommand(dto);
      const roles = normalizeRoles(validatedInput.roles);

      const result = await this.profilesRepository.createUserByAuthUserId({
        authUserId: validatedInput.authUserId,
        displayName: validatedInput.displayName,
        email: validatedInput.email,
        roles,
      });

      if (!result.created) {
        return {
          success: false,
          error: 'already_exists',
          user: undefined,
        };
      }

      this.notify({
        recipientSubject: result.user.authUserId,
        eventType: 'user.profile.created',
        level: 'success',
        title: 'Profile created',
        description: 'A new user profile was created from auth onboarding.',
        payload: {
          displayName: result.user.displayName ?? null,
          email: result.user.email ?? null,
        },
      });

      return {
        success: true,
        error: '',
        user: toGrpcUser(result.user),
      };
    } catch (err) {
      if (err instanceof RpcException) {
        throw err;
      }
      const message = err instanceof Error ? err.message : 'invalid_request';
      return { success: false, error: message, user: undefined };
    }
  }

  async upsertUserByAuthId(
    dto: UpsertUserByAuthIdDto,
  ): Promise<UpsertUserByAuthIdResponse> {
    const validatedInput = validateUpsertProfileCommand(dto);
    const roles = normalizeRoles(validatedInput.roles);

    const user = await this.profilesRepository.upsertUserByAuthUserId({
      authUserId: validatedInput.authUserId,
      displayName: validatedInput.displayName,
      email: validatedInput.email,
      roles,
    });

    this.notify({
      recipientSubject: user.authUserId,
      eventType: 'user.profile.upserted',
      level: 'info',
      title: 'Profile upserted',
      description: 'User profile data was created or updated.',
      payload: {
        displayName: user.displayName ?? null,
        email: user.email ?? null,
      },
    });

    return { user: toGrpcUser(user) };
  }

  async updateUserByAuthId(
    dto: UpdateUserByAuthIdDto,
  ): Promise<UpdateUserByAuthIdResponse> {
    try {
      const existing = await this.profilesRepository.findUserByAuthUserId(
        dto.authUserId,
      );
      if (!existing) {
        return {
          success: false,
          error: 'not_found',
          user: undefined,
        };
      }
      if (existing.status === UserStatus.DELETED) {
        return {
          success: false,
          error: 'user_removed',
          user: undefined,
        };
      }

      const roles = dto.updateRoles ? normalizeRoles(dto.roles) : undefined;

      const user = await this.profilesRepository.updateUserByAuthUserId({
        authUserId: dto.authUserId,
        email: dto.email,
        displayName: dto.displayName,
        roles,
        updateRoles: dto.updateRoles,
      });

      if (!user) {
        return {
          success: false,
          error: 'not_found',
          user: undefined,
        };
      }

      try {
        this.notify({
          recipientSubject: dto.authUserId,
          eventType: 'user.profile.updated',
          level: 'info',
          title: 'Profile updated',
          description: 'Profile fields were updated.',
          payload: {
            displayName: user.displayName ?? null,
            email: user.email ?? null,
          },
        });
      } catch (publishErr) {
        this.logger.warn(
          `Failed to publish user.profile.updated: ${publishErr instanceof Error ? publishErr.message : String(publishErr)}`,
        );
      }

      return {
        success: true,
        error: '',
        user: toGrpcUser(user),
      };
    } catch (err) {
      if (err instanceof RpcException) {
        throw err;
      }
      const message = err instanceof Error ? err.message : 'invalid_request';
      return { success: false, error: message, user: undefined };
    }
  }

  async removeUserByAuthId(
    dto: RemoveUserByAuthIdDto,
  ): Promise<RemoveUserByAuthIdResponse> {
    const existing = await this.profilesRepository.findUserByAuthUserId(
      dto.authUserId,
    );
    if (!existing) {
      return {
        success: false,
        error: 'not_found',
        user: undefined,
      };
    }
    if (existing.status === UserStatus.DELETED) {
      return {
        success: false,
        error: 'already_removed',
        user: undefined,
      };
    }

    const user = await this.profilesRepository.softDeleteUserByAuthUserId(
      dto.authUserId,
    );
    if (!user) {
      return {
        success: false,
        error: 'not_found',
        user: undefined,
      };
    }

    this.notify({
      recipientSubject: dto.authUserId,
      eventType: 'user.profile.removed',
      level: 'warning',
      title: 'Profile removed',
      description: 'User profile was soft deleted.',
      payload: { status: user.status },
    });

    return {
      success: true,
      error: '',
      user: toGrpcUser(user),
    };
  }

  private notify(params: {
    recipientSubject: string;
    eventType: string;
    level: 'info' | 'success' | 'warning' | 'error';
    title: string;
    description: string;
    payload?: Record<string, unknown>;
  }): void {
    this.platformEvents.publishPrivate({
      eventType: params.eventType,
      level: params.level,
      title: params.title,
      description: params.description,
      payload: { userId: params.recipientSubject, ...(params.payload ?? {}) },
    });
    this.platformEvents.publishPublic({
      recipientSubject: params.recipientSubject,
      eventType: params.eventType,
      level: params.level,
      title: params.title,
      description: params.description,
      payload: params.payload,
    });
  }
}
