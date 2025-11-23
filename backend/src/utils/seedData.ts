// Seed script to create demo data
import { AuthService } from '../services/AuthService';
import { UserModel } from '../models/UserModel';
import { ChildModel } from '../models/ChildModel';
import { ClassModel } from '../models/ClassModel';
import { query } from '../config/db';

export async function seedDemoData() {
  try {
    console.log('Starting database seeding...');

    // Get demo tenant (created in init.sql)
    const result = await query('SELECT * FROM tenants WHERE contact_email = $1', ['demo@splashsketch.com']);
    if (result.rows.length === 0) {
      console.error('Demo tenant not found. Please run init.sql first.');
      return;
    }

    const demoTenant = result.rows[0];
    const tenantId = demoTenant.id;

    console.log('Demo tenant found:', demoTenant.name);

    // Create demo users
    const demoUsers = [
      {
        name: 'Demo Admin',
        email: 'admin@demo.splashsketch.com',
        password: 'admin123',
        role: 'tenant_admin' as const,
      },
      {
        name: 'Ms. Johnson',
        email: 'teacher@demo.splashsketch.com',
        password: 'teacher123',
        role: 'teacher' as const,
      },
      {
        name: 'John Parent',
        email: 'parent@demo.splashsketch.com',
        password: 'parent123',
        role: 'parent' as const,
      },
    ];

    const createdUsers: any[] = [];

    for (const userData of demoUsers) {
      // Check if user already exists
      const existing = await UserModel.findByEmail(userData.email, tenantId);
      if (!existing) {
        const passwordHash = await AuthService.hashPassword(userData.password);
        const user = await UserModel.create(
          tenantId,
          userData.name,
          userData.email,
          passwordHash,
          userData.role
        );
        createdUsers.push(user);
        console.log(`Created user: ${user.name} (${user.email})`);
      } else {
        createdUsers.push(existing);
        console.log(`User already exists: ${existing.email}`);
      }
    }

    // Create demo children
    const teacher = createdUsers.find(u => u.role === 'teacher');
    const parent = createdUsers.find(u => u.role === 'parent');

    const demoChildren = [
      { name: 'Emma', pinCode: '1234', parentId: parent?.id, teacherId: teacher?.id },
      { name: 'Liam', pinCode: '5678', parentId: parent?.id, teacherId: teacher?.id },
      { name: 'Sophia', pinCode: '9012', parentId: null, teacherId: teacher?.id },
    ];

    const createdChildren: any[] = [];

    for (const childData of demoChildren) {
      const existing = await query(
        'SELECT * FROM children WHERE display_name = $1 AND tenant_id = $2',
        [childData.name, tenantId]
      );

      if (existing.rows.length === 0) {
        const child = await ChildModel.create(
          tenantId,
          childData.name,
          undefined,
          childData.pinCode,
          childData.parentId,
          childData.teacherId
        );
        createdChildren.push(child);
        console.log(`Created child: ${child.display_name}`);
      } else {
        createdChildren.push(existing.rows[0]);
        console.log(`Child already exists: ${existing.rows[0].display_name}`);
      }
    }

    // Create demo class
    if (teacher) {
      const existingClass = await query(
        'SELECT * FROM classes WHERE name = $1 AND tenant_id = $2',
        ['Art Class 101', tenantId]
      );

      if (existingClass.rows.length === 0) {
        const demoClass = await ClassModel.create(
          tenantId,
          'Art Class 101',
          teacher.id,
          'Beginner drawing and creativity class for kids'
        );

        // Add all children to the class
        for (const child of createdChildren) {
          await ClassModel.addChild(demoClass.id, child.id, tenantId);
        }

        console.log(`Created class: ${demoClass.name}`);
      } else {
        console.log('Demo class already exists');
      }
    }

    console.log('Database seeding completed!');
    console.log('\nDemo Credentials:');
    console.log('==================');
    console.log('Admin: admin@demo.splashsketch.com / admin123');
    console.log('Teacher: teacher@demo.splashsketch.com / teacher123');
    console.log('Parent: parent@demo.splashsketch.com / parent123');
    console.log('\nChild PINs:');
    console.log('Emma: 1234');
    console.log('Liam: 5678');
    console.log('Sophia: 9012');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedDemoData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
