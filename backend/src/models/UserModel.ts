import { query } from '../config/db';
import { IUser, UserRole } from '@splashsketch/shared';

export class UserModel {
  static async create(
    tenantId: number,
    name: string,
    email: string,
    passwordHash: string,
    role: UserRole
  ): Promise<IUser> {
    const result = await query(
      `INSERT INTO users (tenant_id, name, email, password_hash, role, status)
       VALUES ($1, $2, $3, $4, $5, 'active')
       RETURNING *`,
      [tenantId, name, email, passwordHash, role]
    );
    return result.rows[0];
  }

  static async findById(id: number, tenantId?: number): Promise<IUser | null> {
    let sql = 'SELECT * FROM users WHERE id = $1';
    const params: any[] = [id];

    if (tenantId) {
      sql += ' AND tenant_id = $2';
      params.push(tenantId);
    }

    const result = await query(sql, params);
    return result.rows[0] || null;
  }

  static async findByEmail(email: string, tenantId?: number): Promise<IUser | null> {
    let sql = 'SELECT * FROM users WHERE email = $1';
    const params: any[] = [email];

    if (tenantId) {
      sql += ' AND tenant_id = $2';
      params.push(tenantId);
    }

    const result = await query(sql, params);
    return result.rows[0] || null;
  }

  static async findByTenantId(
    tenantId: number,
    role?: UserRole,
    limit: number = 50,
    offset: number = 0
  ): Promise<IUser[]> {
    let sql = 'SELECT * FROM users WHERE tenant_id = $1';
    const params: any[] = [tenantId];

    if (role) {
      sql += ' AND role = $2';
      params.push(role);
    }

    sql += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  }

  static async update(
    id: number,
    tenantId: number,
    updates: Partial<Pick<IUser, 'name' | 'email' | 'role' | 'status'>>
  ): Promise<IUser | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    });

    if (fields.length === 0) return null;

    values.push(id, tenantId);
    const result = await query(
      `UPDATE users SET ${fields.join(', ')}
       WHERE id = $${paramCount} AND tenant_id = $${paramCount + 1}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async updatePassword(id: number, tenantId: number, passwordHash: string): Promise<boolean> {
    const result = await query(
      'UPDATE users SET password_hash = $1 WHERE id = $2 AND tenant_id = $3',
      [passwordHash, id, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async delete(id: number, tenantId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM users WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async count(tenantId: number, role?: UserRole): Promise<number> {
    let sql = 'SELECT COUNT(*) FROM users WHERE tenant_id = $1';
    const params: any[] = [tenantId];

    if (role) {
      sql += ' AND role = $2';
      params.push(role);
    }

    const result = await query(sql, params);
    return parseInt(result.rows[0].count, 10);
  }
}
