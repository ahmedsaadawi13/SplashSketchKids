import { query } from '../config/db';
import { ITenant, TenantType, TenantStatus } from '@splashsketch/shared';

export class TenantModel {
  static async create(
    name: string,
    type: TenantType,
    contactEmail: string
  ): Promise<ITenant> {
    const result = await query(
      `INSERT INTO tenants (name, type, contact_email, status)
       VALUES ($1, $2, $3, 'trial')
       RETURNING *`,
      [name, type, contactEmail]
    );
    return result.rows[0];
  }

  static async findById(id: number): Promise<ITenant | null> {
    const result = await query('SELECT * FROM tenants WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findByEmail(email: string): Promise<ITenant | null> {
    const result = await query('SELECT * FROM tenants WHERE contact_email = $1', [email]);
    return result.rows[0] || null;
  }

  static async getAll(limit: number = 50, offset: number = 0): Promise<ITenant[]> {
    const result = await query(
      'SELECT * FROM tenants ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    return result.rows;
  }

  static async update(
    id: number,
    updates: Partial<Pick<ITenant, 'name' | 'type' | 'contact_email' | 'status'>>
  ): Promise<ITenant | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(updates).forEach(([key, value]) => {
      fields.push(`${key} = $${paramCount}`);
      values.push(value);
      paramCount++;
    });

    if (fields.length === 0) return null;

    values.push(id);
    const result = await query(
      `UPDATE tenants SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query('DELETE FROM tenants WHERE id = $1', [id]);
    return (result.rowCount || 0) > 0;
  }
}
