declare module '@prisma/client' {
  export enum UserRole {
    MEMBER = 'MEMBER',
    ADMIN = 'ADMIN',
    MANAGER = 'MANAGER',
    SUPPORT = 'SUPPORT',
  }

  export enum UserStatus {
    PENDING = 'PENDING',
    ACTIVE = 'ACTIVE',
    SUSPENDED = 'SUSPENDED',
    DELETED = 'DELETED',
  }

  export type User = {
    id: string;
    authUserId: string;
    email: string;
    displayName: string;
    status: UserStatus;
    roles: UserRole[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;
  };

  export class PrismaClient {
    user: {
      findUnique(args: { where: { authUserId: string } }): Promise<User | null>;
      create(args: {
        data: {
          authUserId: string;
          displayName: string;
          email: string;
          roles: UserRole[];
        };
      }): Promise<User>;
      update(args: {
        where: { authUserId: string };
        data: {
          displayName?: string;
          email?: string;
          roles?: UserRole[];
          status?: UserStatus;
          deletedAt?: Date | null;
        };
      }): Promise<User>;
      upsert(args: {
        where: { authUserId: string };
        update: {
          displayName: string;
          email: string;
          roles: UserRole[];
          status?: UserStatus;
          deletedAt?: Date | null;
        };
        create: {
          authUserId: string;
          displayName: string;
          email: string;
          roles: UserRole[];
        };
      }): Promise<User>;
    };

    $disconnect(): Promise<void>;
  }
}
