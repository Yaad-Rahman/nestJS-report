import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { User } from './users.entity';
import { UsersService } from './users.service';

describe('AuthService', () => {
  let service: AuthService;
  let fakeUsersService: Partial<UsersService>;

  beforeEach(async () => {
    const users: User[] = [];
    fakeUsersService = {
      find: (email: string) => {
        const filteredUsers = users.filter((user) => user.email === email);
        return Promise.resolve(filteredUsers);
      },
      create: (email: string, password: string) => {
        const user = {
          id: Math.floor(Math.random() * 999999),
          email,
          password,
        } as User;
        users.push(user);
        return Promise.resolve(user);
      },
    };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: fakeUsersService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('can create an instance of auth service', async () => {
    expect(service).toBeDefined();
  });

  it('creates a new user with a salted and hashed password', async () => {
    const user = await service.signUp('test@test.com', 'password');

    expect(user.password).not.toEqual('password');

    const [salt, hash] = user.password.split('.');
    expect(salt).toBeDefined();
    expect(hash).toBeDefined();
  });

  it('throws an error if user signs up with an email that is in use', async () => {
    await service.signUp('asasd@gmail.com', '2313');

    await expect(service.signUp('asasd@gmail.com', '2313')).rejects.toThrow();
  });

  it('throws if signin is called with an unused email', async () => {
    await expect(service.signIn('ss@gmail.com', '2')).rejects.toThrow();
  });

  it('throws if an invalid password is provided', async () => {
    await service.signUp('gugu@gmail.com', 'mypassword');

    await expect(
      service.signIn('gugu@gmail.com', 'fakepassword'),
    ).rejects.toThrow();
  });

  it('returns a user if correct password is provided', async () => {
    await service.signUp('gugu@gmail.com', 'fakeuser');
    const user = await service.signIn('gugu@gmail.com', 'fakeuser');

    expect(user).toBeDefined();
  });
});
