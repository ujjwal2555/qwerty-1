import { db } from '../db';
import { users, attendance, leaves, payruns, settings } from '@shared/schema';
import type { User, InsertUser, Attendance, InsertAttendance, Leave, InsertLeave, Payrun, InsertPayrun, Settings, InsertSettings } from '@shared/schema';
import { eq, and } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';

export interface IStorage {
  // Users
  createUser(user: InsertUser): Promise<User>;
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  verifyPassword(userId: string, password: string): Promise<boolean>;
  
  // Attendance
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  getAttendanceByUser(userId: string): Promise<Attendance[]>;
  getAttendanceByUserAndDate(userId: string, date: string): Promise<Attendance | undefined>;
  getAllAttendance(): Promise<Attendance[]>;
  updateAttendance(id: string, data: Partial<InsertAttendance>): Promise<Attendance | undefined>;
  
  // Leaves
  createLeave(leave: InsertLeave): Promise<Leave>;
  getLeavesByUser(userId: string): Promise<Leave[]>;
  getAllLeaves(): Promise<Leave[]>;
  updateLeaveStatus(id: string, status: string): Promise<Leave | undefined>;
  
  // Payruns
  createPayrun(payrun: InsertPayrun): Promise<Payrun>;
  getAllPayruns(): Promise<Payrun[]>;
  getPayrunByMonth(month: string): Promise<Payrun | undefined>;
  
  // Settings
  getSettings(): Promise<Settings | undefined>;
  updateSettings(data: Partial<InsertSettings>): Promise<Settings | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async createUser(userData: InsertUser): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const id = `u${Date.now()}`;
    const [user] = await db.insert(users).values({
      id,
      ...userData,
      password: hashedPassword,
    }).returning();
    return user;
  }

  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const updateData: any = { ...data };
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }
    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return user;
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async verifyPassword(userId: string, password: string): Promise<boolean> {
    const user = await this.getUserById(userId);
    if (!user) return false;
    return await bcrypt.compare(password, user.password);
  }

  // Attendance
  async createAttendance(attendanceData: InsertAttendance): Promise<Attendance> {
    const id = `a${Date.now()}`;
    const [record] = await db.insert(attendance).values({
      id,
      ...attendanceData,
    }).returning();
    return record;
  }

  async getAttendanceByUser(userId: string): Promise<Attendance[]> {
    return await db.select().from(attendance).where(eq(attendance.userId, userId));
  }

  async getAttendanceByUserAndDate(userId: string, date: string): Promise<Attendance | undefined> {
    const [record] = await db.select().from(attendance).where(
      and(eq(attendance.userId, userId), eq(attendance.date, date))
    );
    return record;
  }

  async getAllAttendance(): Promise<Attendance[]> {
    return await db.select().from(attendance);
  }

  async updateAttendance(id: string, data: Partial<InsertAttendance>): Promise<Attendance | undefined> {
    const [record] = await db.update(attendance).set(data).where(eq(attendance.id, id)).returning();
    return record;
  }

  // Leaves
  async createLeave(leaveData: InsertLeave): Promise<Leave> {
    const id = `l${Date.now()}`;
    const [leave] = await db.insert(leaves).values({
      id,
      ...leaveData,
    }).returning();
    return leave;
  }

  async getLeavesByUser(userId: string): Promise<Leave[]> {
    return await db.select().from(leaves).where(eq(leaves.userId, userId));
  }

  async getAllLeaves(): Promise<Leave[]> {
    return await db.select().from(leaves);
  }

  async updateLeaveStatus(id: string, status: string): Promise<Leave | undefined> {
    const [leave] = await db.update(leaves).set({ status }).where(eq(leaves.id, id)).returning();
    return leave;
  }

  // Payruns
  async createPayrun(payrunData: InsertPayrun): Promise<Payrun> {
    const id = `p${Date.now()}`;
    const [payrun] = await db.insert(payruns).values({
      id,
      ...payrunData,
    }).returning();
    return payrun;
  }

  async getAllPayruns(): Promise<Payrun[]> {
    return await db.select().from(payruns);
  }

  async getPayrunByMonth(month: string): Promise<Payrun | undefined> {
    const [payrun] = await db.select().from(payruns).where(eq(payruns.month, month));
    return payrun;
  }

  // Settings
  async getSettings(): Promise<Settings | undefined> {
    const [setting] = await db.select().from(settings);
    return setting;
  }

  async updateSettings(data: Partial<InsertSettings>): Promise<Settings | undefined> {
    const existing = await this.getSettings();
    if (existing) {
      const [setting] = await db.update(settings).set(data).where(eq(settings.id, existing.id)).returning();
      return setting;
    } else {
      const id = 's1';
      const [setting] = await db.insert(settings).values({
        id,
        pfPercent: data.pfPercent || '12',
        professionalTax: data.professionalTax || 200,
      }).returning();
      return setting;
    }
  }
}

export const storage = new DatabaseStorage();
