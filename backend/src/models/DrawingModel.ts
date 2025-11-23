import { query } from '../config/db';
import { IDrawing } from '@splashsketch/shared';

export class DrawingModel {
  static async create(
    tenantId: number,
    childId: number,
    title: string,
    imagePath: string,
    templateId?: number,
    thumbnailPath?: string,
    isPublicInClass: boolean = false,
    isPublicGlobal: boolean = false
  ): Promise<IDrawing> {
    const result = await query(
      `INSERT INTO drawings (tenant_id, child_id, template_id, title, image_path, thumbnail_path, is_public_in_class, is_public_global)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [tenantId, childId, templateId, title, imagePath, thumbnailPath, isPublicInClass, isPublicGlobal]
    );
    return result.rows[0];
  }

  static async findById(id: number, tenantId: number): Promise<IDrawing | null> {
    const result = await query(
      'SELECT * FROM drawings WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return result.rows[0] || null;
  }

  static async findByChildId(
    childId: number,
    tenantId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IDrawing[]> {
    const result = await query(
      'SELECT * FROM drawings WHERE child_id = $1 AND tenant_id = $2 ORDER BY created_at DESC LIMIT $3 OFFSET $4',
      [childId, tenantId, limit, offset]
    );
    return result.rows;
  }

  static async findByTenantId(
    tenantId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IDrawing[]> {
    const result = await query(
      'SELECT * FROM drawings WHERE tenant_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset]
    );
    return result.rows;
  }

  static async findPublicInClass(
    tenantId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IDrawing[]> {
    const result = await query(
      'SELECT * FROM drawings WHERE tenant_id = $1 AND is_public_in_class = true ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [tenantId, limit, offset]
    );
    return result.rows;
  }

  static async findPublicGlobal(
    limit: number = 50,
    offset: number = 0
  ): Promise<IDrawing[]> {
    const result = await query(
      'SELECT * FROM drawings WHERE is_public_global = true ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    return result.rows;
  }

  static async update(
    id: number,
    tenantId: number,
    updates: Partial<Pick<IDrawing, 'title' | 'is_public_in_class' | 'is_public_global'>>
  ): Promise<IDrawing | null> {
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
      `UPDATE drawings SET ${fields.join(', ')}
       WHERE id = $${paramCount} AND tenant_id = $${paramCount + 1}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number, tenantId: number): Promise<boolean> {
    const result = await query(
      'DELETE FROM drawings WHERE id = $1 AND tenant_id = $2',
      [id, tenantId]
    );
    return (result.rowCount || 0) > 0;
  }

  static async count(tenantId: number): Promise<number> {
    const result = await query(
      'SELECT COUNT(*) FROM drawings WHERE tenant_id = $1',
      [tenantId]
    );
    return parseInt(result.rows[0].count, 10);
  }

  static async saveLayerData(drawingId: number, tenantId: number, jsonData: object): Promise<void> {
    await query(
      `INSERT INTO drawing_layers (tenant_id, drawing_id, json_data)
       VALUES ($1, $2, $3)`,
      [tenantId, drawingId, JSON.stringify(jsonData)]
    );
  }

  static async getLayerData(drawingId: number, tenantId: number): Promise<any> {
    const result = await query(
      'SELECT json_data FROM drawing_layers WHERE drawing_id = $1 AND tenant_id = $2 ORDER BY created_at DESC LIMIT 1',
      [drawingId, tenantId]
    );
    return result.rows[0]?.json_data || null;
  }
}
