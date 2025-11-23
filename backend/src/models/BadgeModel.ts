import { query } from '../config/db';
import { IBadge } from '@splashsketch/shared';

export class BadgeModel {
  static async create(
    name: string,
    description: string,
    iconUrl: string,
    tenantId?: number
  ): Promise<IBadge> {
    const result = await query(
      `INSERT INTO badges (tenant_id, name, description, icon_url)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [tenantId, name, description, iconUrl]
    );
    return result.rows[0];
  }

  static async findAll(tenantId?: number): Promise<IBadge[]> {
    let sql = 'SELECT * FROM badges WHERE tenant_id IS NULL';
    const params: any[] = [];

    if (tenantId) {
      sql += ' OR tenant_id = $1';
      params.push(tenantId);
    }

    sql += ' ORDER BY created_at DESC';

    const result = await query(sql, params);
    return result.rows;
  }

  static async awardToChild(
    childId: number,
    badgeId: number,
    tenantId: number,
    reason?: string
  ): Promise<any> {
    const result = await query(
      `INSERT INTO child_badges (tenant_id, child_id, badge_id, reason)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [tenantId, childId, badgeId, reason]
    );
    return result.rows[0];
  }

  static async getChildBadges(childId: number, tenantId: number): Promise<any[]> {
    const result = await query(
      `SELECT cb.*, b.name, b.description, b.icon_url
       FROM child_badges cb
       JOIN badges b ON cb.badge_id = b.id
       WHERE cb.child_id = $1 AND cb.tenant_id = $2
       ORDER BY cb.awarded_at DESC`,
      [childId, tenantId]
    );
    return result.rows;
  }
}
