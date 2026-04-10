import { UpsertUserByAuthIdDto } from './upsert-user-by-auth-id.dto';

describe('UpsertUserByAuthIdDto', () => {
  it('throws when required fields are invalid', () => {
    expect(() =>
      UpsertUserByAuthIdDto.from({
        authUserId: '',
        displayName: '',
        email: '',
      }),
    ).toThrow();
  });
});
