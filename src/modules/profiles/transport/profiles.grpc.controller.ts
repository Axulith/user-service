import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import type {
  CreateUserByAuthIdRequest,
  CreateUserByAuthIdResponse,
  GetUserByAuthIdRequest,
  GetUserByAuthIdResponse,
  RemoveUserByAuthIdRequest,
  RemoveUserByAuthIdResponse,
  UpdateUserByAuthIdRequest,
  UpdateUserByAuthIdResponse,
  UpsertUserByAuthIdRequest,
  UpsertUserByAuthIdResponse,
} from '../../../grpc/generated/users/v1/users';
import { ProfilesService } from '../application/profiles.service';
import {
  GetUserByAuthIdDto,
  RemoveUserByAuthIdDto,
  UpdateUserByAuthIdDto,
  UpsertUserByAuthIdDto,
} from './dto';

@Controller()
export class ProfilesGrpcController {
  constructor(private readonly profilesService: ProfilesService) {}

  @GrpcMethod('UsersService', 'GetUserByAuthId')
  getUserByAuthId(
    payload: GetUserByAuthIdRequest,
  ): Promise<GetUserByAuthIdResponse> {
    const dto = GetUserByAuthIdDto.from(payload);
    return this.profilesService.getUserByAuthId(dto);
  }

  @GrpcMethod('UsersService', 'CreateUserByAuthId')
  createUserByAuthId(
    payload: CreateUserByAuthIdRequest,
  ): Promise<CreateUserByAuthIdResponse> {
    const dto = UpsertUserByAuthIdDto.from(payload);
    return this.profilesService.createUserByAuthId(dto);
  }

  @GrpcMethod('UsersService', 'UpsertUserByAuthId')
  upsertUserByAuthId(
    payload: UpsertUserByAuthIdRequest,
  ): Promise<UpsertUserByAuthIdResponse> {
    const dto = UpsertUserByAuthIdDto.from(payload);
    return this.profilesService.upsertUserByAuthId(dto);
  }

  @GrpcMethod('UsersService', 'UpdateUserByAuthId')
  updateUserByAuthId(
    payload: UpdateUserByAuthIdRequest,
  ): Promise<UpdateUserByAuthIdResponse> {
    const dto = UpdateUserByAuthIdDto.from(payload);
    return this.profilesService.updateUserByAuthId(dto);
  }

  @GrpcMethod('UsersService', 'RemoveUserByAuthId')
  removeUserByAuthId(
    payload: RemoveUserByAuthIdRequest,
  ): Promise<RemoveUserByAuthIdResponse> {
    const dto = RemoveUserByAuthIdDto.from(payload);
    return this.profilesService.removeUserByAuthId(dto);
  }
}
