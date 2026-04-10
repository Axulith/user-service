import { UserRole, UserStatus } from '@prisma/client';
import { PlatformEventsPublisher } from '../../../platform-events';
import { GetUserByAuthIdDto, UpsertUserByAuthIdDto } from '../transport/dto';
import { ProfilesRepository } from './profiles.repository';
import { ProfilesService } from './profiles.service';

describe('ProfilesService', () => {
  const mockPlatformEvents: Pick<
    PlatformEventsPublisher,
    'publishValidated' | 'publishPrivate' | 'publishPublicClient'
  > = {
    publishValidated: jest.fn(),
    publishPrivate: jest.fn(),
    publishPublicClient: jest.fn(),
  };

  const mockRepository: jest.Mocked<ProfilesRepository> = {
    findUserByAuthUserId: jest.fn(),
    upsertUserByAuthUserId: jest.fn(),
    createUserByAuthUserId: jest.fn(),
    updateUserByAuthUserId: jest.fn(),
    softDeleteUserByAuthUserId: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('returns found false when auth user id is missing', async () => {
    const service = new ProfilesService(
      mockRepository,
      mockPlatformEvents as PlatformEventsPublisher,
    );
    const response = await service.getUserByAuthId(new GetUserByAuthIdDto());

    expect(response).toEqual({ found: false, user: undefined });
  });

  it('normalizes upsert payload and applies default MEMBER role', async () => {
    mockRepository.upsertUserByAuthUserId.mockResolvedValue({
      id: 'usr_1',
      authUserId: 'auth-1',
      email: 'john@axulith.com',
      displayName: 'John',
      roles: [UserRole.MEMBER],
      status: UserStatus.ACTIVE,
    });

    const service = new ProfilesService(
      mockRepository,
      mockPlatformEvents as PlatformEventsPublisher,
    );
    const dto = UpsertUserByAuthIdDto.from({
      authUserId: ' auth-1 ',
      displayName: ' John ',
      email: ' JOHN@AXULITH.COM ',
      roles: ['invalid-role'],
    });

    await service.upsertUserByAuthId(dto);

    expect(mockRepository.upsertUserByAuthUserId).toHaveBeenCalledWith({
      authUserId: 'auth-1',
      displayName: 'John',
      email: 'john@axulith.com',
      roles: ['MEMBER'],
    });
  });
});
