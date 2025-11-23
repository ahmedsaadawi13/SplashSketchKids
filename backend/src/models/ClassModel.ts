import { query } from '../config/db';
import { IClass } from '@splashsketch/shared';

export class ClassModel {
  static async create(
    tenantId: number,
    name: string,
    teacherUserId: number,
    description?: string
  ): Promise<IClass> {
    const result = await query(
      `INSERT INTO classes (tenant_id, name, description, teacher_user_id)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [tenantId, name, description, teacherUserId]
    );
    return result.rows[0];
  }

  static async findById(id: number, tenantId: number): Promise<IClass | null> {
    const result = await query(
      'SELECT * FROM classes WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return result.rows[0] || null;
  }

  static async findByTenantId(
    tenantId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IClass[]> {
    const result = await query(
      'SELECT * FROM classes WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset]
    );
    return result.rows;
  }

  static async findByTeacher(
    teacherUserId: number,
    tenantId: number
  ): Promise<IClass[]> {
    const result = await query(
      'SELECT * FROM classes WHERE teacher_user_id = $1 AND tenant_id = $2 ORDER BY name ASC',
      [teacherUserId, tenantId]
    );
    return result.rows;
  }

  static async update(
    id: number,
    tenantId: number,
    updates: Partial<Pick<IClass, 'name' | 'description' | 'teacher_user_id'>>
  ): Promise<IClass | null> {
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
      `UPDATE classes SET ${fields.join(', ')}
       WHERE id = $${paramCount} AND tenant_id = $${paramCount + 1}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number, tenantId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM classes WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async addChild(classId: number, childId: number, tenantId: number): Promise<void> {
    await query(
      `INSERT INTO class_children (tenant_id, class_id, child_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (class_id, child_id) DO NOTHING`,
      [tenantId, classId, childId]
    );
  }

  static async removeChild(classId: number, childId: number, tenantId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM class_children WHERE class_id = $1 AND child_id = $2 AND tenant_id = $3',
      [classId, childId, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async count(tenantId: number): Promise<number> {
    const result = await query(
      'SELECT COUNT(*) FROM classes WHERE tenant_id = $1',
      [tenantId]
    );
    return parseInt(result.rows[0].count, 10);
  }
}
