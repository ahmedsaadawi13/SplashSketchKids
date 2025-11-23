import { query } from '../config/db';
import { IChallenge, ChallengeStatus, TemplateDifficulty } from '@splashsketch/shared';

export class ChallengeModel {
  static async create(
    title: string,
    description: string,
    startDate: Date,
    endDate: Date,
    difficulty: TemplateDifficulty,
    tenantId?: number,
    createdByUserId?: number
  ): Promise<IChallenge> {
    const result = await query(
      `INSERT INTO challenges (tenant_id, title, description, start_date, end_date, difficulty, status, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, 'upcoming', $7)
       RETURNING *`,
      [tenantId, title, description, startDate, endDate, difficulty, createdByUserId]
    );
    return result.rows[0];
  }

  static async findById(id: number): Promise<IChallenge | null> {
    const result = await query('SELECT * FROM challenges WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  static async findAll(
    status?: ChallengeStatus,
    tenantId?: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<IChallenge[]> {
    let sql = 'SELECT * FROM challenges WHERE (tenant_id IS NULL';
    const params: any[] = [];
    let paramCount = 1;

    if (tenantId) {
      sql += ` OR tenant_id = $${paramCount})`;
      params.push(tenantId);
      paramCount++;
    } else {
      sql += ')';
    }

    if (status) {
      sql += ` AND status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }

    sql += ` ORDER BY start_date DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
    params.push(limit, offset);

    const result = await query(sql, params);
    return result.rows;
  }

  static async update(
    id: number,
    updates: Partial<Pick<IChallenge, 'title' | 'description' | 'start_date' | 'end_date' | 'difficulty' | 'status'>>
  ): Promise<IChallenge | null> {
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
      `UPDATE challenges SET ${fields.join(', ')}
       WHERE id = $${paramCount}
       RETURNING *`,
      values
    );

    return result.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    const result = await query('DELETE FROM challenges WHERE id = $1', [id]);
    return (result.rowCount || 0) > 0;
  }

  static async submitDrawing(
    challengeId: number,
    childId: number,
    drawingId: number,
    tenantId: number
  ): Promise<any> {
    const result = await query(
      `INSERT INTO challenge_submissions (tenant_id, challenge_id, child_id, drawing_id, status)
       VALUES ($1, $2, $3, $4, 'submitted')
       ON CONFLICT (challenge_id, child_id)
       DO UPDATE SET drawing_id = $4, status = 'submitted', updated_at = CURRENT_TIMESTAMP
       RETURNING *`,
      [tenantId, challengeId, childId, drawingId]
    );
    return result.rows[0];
  }

  static async getSubmissions(challengeId: number, status?: string): Promise<any[]> {
    let sql = `
      SELECT cs.*, d.title as drawing_title, d.image_path, d.thumbnail_path,
             ch.display_name as child_name
      FROM challenge_submissions cs
      JOIN drawings d ON cs.drawing_id = d.id
      JOIN children ch ON cs.child_id = ch.id
      WHERE cs.challenge_id = $1
    `;
    const params: any[] = [challengeId];

    if (status) {
      sql += ' AND cs.status = $2';
      params.push(status);
    }

    sql += ' ORDER BY cs.created_at DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  static async reviewSubmission(
    submissionId: number,
    status: 'approved' | 'rejected',
    moderatorUserId: number,
    feedbackText?: string
  ): Promise<any> {
    const result = await query(
      `UPDATE challenge_submissions
       SET status = $1, feedback_text = $2
       WHERE id = $3
       RETURNING *`,
      [status, feedbackText, submissionId]
    );
    return result.rows[0] || null;
  }
}
