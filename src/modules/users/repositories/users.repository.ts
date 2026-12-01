import { db } from '@config/database';
import { NewUser, User, users } from '@modules/users/users.schema';
import { eq } from 'drizzle-orm';

export class UsersRepository {
  async findByEmail(email: string): Promise<User | null> {
    const normalizedEmail = email.trim().toLowerCase();

    const [user] = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);

    return user ?? null;
  }

  async findById(id: string): Promise<User | null> {
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);

    return user ?? null;
  }

  async create(data: NewUser): Promise<User> {
    const normalizedData: NewUser = {
      ...data,
      email: data.email.trim().toLowerCase(),
    };

    const [createdUser] = await db.insert(users).values(normalizedData).returning();

    return createdUser;
  }
}
