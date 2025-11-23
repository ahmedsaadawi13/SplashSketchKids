import { query } from '../config/db';
import { ITemplate, TemplateCategory, TemplateDifficulty } from '@splashsketch/shared';

export class TemplateModel {
  static async create(
    title: string,
    category: TemplateCategory,
    difficulty: TemplateDifficulty,
    previewImageUrl: string,
    tenantId?: number,
    baseSvgPath?: string,
    createdByUserId?: number
  ): Promise<ITemplate> {
    const result = await query(
      `INSERT INTO drawing_templates (tenant_id, title, category, difficulty, preview_image_url, base_svg_path, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [tenantId, title, category, difficulty, previewImageUrl, baseSvgPath, createdByUserId]
    );
    return result.rows[0];
  }

  static async findById(id: number): Promise<ITemplate | null> {
    const result = await query('SELECT * FROM drawing_templates WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findAll(
    category?: TemplateCategory,
    difficulty?: TemplateDifficulty,
    tenantId?: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<ITemplate[]> {
    let sql = 'SELECT * FROM drawing_templates WHERE (tenant_id IS NULL';
    const params: any[] = [];
    let paramCount = 1;

    if (tenantId) {
      sql += ` OR tenant_id = $${paramCount})`;
      params.push(tenantId);
      paramCount++;
    } else {
      sql += ')';
    }

    if (category) {
      sql += ` AND category = $${paramCount}`;
      params.push(category);
      paramCount++;
    }

    if (difficulty) {
      sql += ` AND difficulty = $${paramCount}`;
      params.push(difficulty);
      paramCount++;
    }

    sql += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  }

  static async update(
    id: number,
    updates: Partial<Pick<ITemplate, 'title' | 'category' | 'difficulty' | 'preview_image_url' | 'base_svg_path'>>
  ): Promise<ITemplate | null> {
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
      `UPDATE drawing_templates SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query('DELETE FROM drawing_templates WHERE id = $1', [id]);
    return (result.rowCount || 0) > 0;
  }
}
