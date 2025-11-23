import { query } from '../config/db';
import { IChild } from '@splashsketch/shared';

export class ChildModel {
  static async create(
    tenantId: number,
    displayName: string,
    avatarUrl?: string,
    pinCode?: string,
    linkedParentUserId?: number,
    linkedTeacherUserId?: number
  ): Promise<IChild> {
    const result = await query(
      `INSERT INTO children (tenant_id, display_name, avatar_url, pin_code, linked_parent_user_id, linked_teacher_user_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [tenantId, displayName, avatarUrl, pinCode, linkedParentUserId, linkedTeacherUserId]
    );
    return result.rows[0];
  }

  static async findById(id: number, tenantId: number): Promise<IChild | null> {
    const result = await query(
      'SELECT * FROM children WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return result.rows[0] || null;
  }

  static async findByTenantId(
    tenantId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IChild[]> {
    const result = await query(
      'SELECT * FROM children WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset]
    );
    return result.rows;
  }

  static async findByParent(
    parentUserId: number,
    tenantId: number
  ): Promise<IChild[]> {
    const result = await query(
      'SELECT * FROM children WHERE linked_parent_user_id = $1 AND tenant_id = $2 ORDER BY created_at DESC',
      [parentUserId, tenantId]
    );
    return result.rows;
  }

  static async findByTeacher(
    teacherUserId: number,
    tenantId: number
  ): Promise<IChild[]> {
    const result = await query(
      'SELECT * FROM children WHERE linked_teacher_user_id = $1 AND tenant_id = $2 ORDER BY created_at DESC',
      [teacherUserId, tenantId]
    );
    return result.rows;
  }

  static async findByClassId(classId: number, tenantId: number): Promise<IChild[]> {
    const result = await query(
      `SELECT c.* FROM children c
       JOIN class_children cc ON c.id = cc.child_id
       WHERE cc.class_id = $1 AND c.tenant_id = $2
       ORDER BY c.display_name ASC`,
      [classId, tenantId]
    );
    return result.rows;
  }

  static async update(
    id: number,
    tenantId: number,
    updates: Partial<Pick<IChild, 'display_name' | 'avatar_url' | 'pin_code' | 'linked_parent_user_id' | 'linked_teacher_user_id'>>
  ): Promise<IChild | null> {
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
      `UPDATE children SET ${fields.join(', ')}
       WHERE id = $${paramCount} AND tenant_id = $${paramCount + 1}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number, tenantId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM children WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async count(tenantId: number): Promise<number> {
    const result = await query(
      'SELECT COUNT(*) FROM children WHERE tenant_id = $1',
      [tenantId]
    );
    return parseInt(result.rows[0].count, 10);
  }
}
