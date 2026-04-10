import { normalizeRoles } from './role.policy';

describe('normalizeRoles', () => {
  it('returns MEMBER when roles are missing', () => {
    expect(normalizeRoles()).toEqual(['MEMBER']);
  });

  it('normalizes, filters invalid values, and deduplicates roles', () => {
    expect(normalizeRoles([' admin ', 'member', 'ADMIN', 'invalid'])).toEqual([
      'ADMIN',
      'MEMBER',
    ]);
  });
});
