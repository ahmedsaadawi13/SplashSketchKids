-- SplashSketchKids Database Schema
-- PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tenants table
CREATE TABLE IF NOT EXISTS tenants (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('school', 'family', 'organization')),
    contact_email VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'trial' CHECK (status IN ('active', 'suspended', 'trial', 'inactive')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('platform_admin', 'tenant_admin', 'teacher', 'parent', 'child')),
    status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tenant_id, email)
);

-- Create index on users email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON users(tenant_id);

-- Children table
CREATE TABLE IF NOT EXISTS children (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    display_name VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(500),
    pin_code VARCHAR(10),
    linked_parent_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    linked_teacher_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_children_tenant_id ON children(tenant_id);

-- Classes table
CREATE TABLE IF NOT EXISTS classes (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    teacher_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_classes_tenant_id ON classes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes(teacher_user_id);

-- Class children (many-to-many)
CREATE TABLE IF NOT EXISTS class_children (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    class_id INTEGER NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(class_id, child_id)
);

CREATE INDEX IF NOT EXISTS idx_class_children_class_id ON class_children(class_id);
CREATE INDEX IF NOT EXISTS idx_class_children_child_id ON class_children(child_id);

-- Drawing templates
CREATE TABLE IF NOT EXISTS drawing_templates (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('animals', 'cars', 'characters', 'letters', 'nature', 'space', 'food', 'other')),
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    preview_image_url VARCHAR(500) NOT NULL,
    base_svg_path VARCHAR(500),
    created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_templates_category ON drawing_templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_tenant_id ON drawing_templates(tenant_id);

-- Drawings
CREATE TABLE IF NOT EXISTS drawings (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    template_id INTEGER REFERENCES drawing_templates(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    image_path VARCHAR(500) NOT NULL,
    thumbnail_path VARCHAR(500),
    is_public_in_class BOOLEAN DEFAULT FALSE,
    is_public_global BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_drawings_tenant_id ON drawings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_drawings_child_id ON drawings(child_id);
CREATE INDEX IF NOT EXISTS idx_drawings_template_id ON drawings(template_id);

-- Drawing layers (JSON storage for canvas state)
CREATE TABLE IF NOT EXISTS drawing_layers (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    drawing_id INTEGER NOT NULL REFERENCES drawings(id) ON DELETE CASCADE,
    json_data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_drawing_layers_drawing_id ON drawing_layers(drawing_id);

-- Challenges
CREATE TABLE IF NOT EXISTS challenges (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
    status VARCHAR(20) NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'active', 'ended')),
    created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_challenges_tenant_id ON challenges(tenant_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON challenges(status);

-- Challenge submissions
CREATE TABLE IF NOT EXISTS challenge_submissions (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    challenge_id INTEGER NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    drawing_id INTEGER NOT NULL REFERENCES drawings(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'approved', 'rejected')),
    feedback_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(challenge_id, child_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_challenge_id ON challenge_submissions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_submissions_child_id ON challenge_submissions(child_id);

-- Badges
CREATE TABLE IF NOT EXISTS badges (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Child badges (awarded badges)
CREATE TABLE IF NOT EXISTS child_badges (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    child_id INTEGER NOT NULL REFERENCES children(id) ON DELETE CASCADE,
    badge_id INTEGER NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    awarded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_child_badges_child_id ON child_badges(child_id);

-- Moderation queue
CREATE TABLE IF NOT EXISTS moderation_queue (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    drawing_id INTEGER NOT NULL REFERENCES drawings(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    moderator_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    moderator_comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_moderation_status ON moderation_queue(status);

-- Subscription plans
CREATE TABLE IF NOT EXISTS plans (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price_monthly DECIMAL(10, 2) NOT NULL,
    price_yearly DECIMAL(10, 2) NOT NULL,
    max_children INTEGER NOT NULL,
    max_classes INTEGER NOT NULL,
    storage_limit_mb INTEGER NOT NULL,
    features_json JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tenant subscriptions
CREATE TABLE IF NOT EXISTS tenant_subscriptions (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    plan_id INTEGER NOT NULL REFERENCES plans(id) ON DELETE RESTRICT,
    status VARCHAR(20) NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'past_due', 'canceled')),
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP,
    renews_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tenant_subscriptions_tenant_id ON tenant_subscriptions(tenant_id);

-- Tenant usage tracking
CREATE TABLE IF NOT EXISTS tenant_usage (
    tenant_id INTEGER PRIMARY KEY REFERENCES tenants(id) ON DELETE CASCADE,
    used_storage_mb INTEGER DEFAULT 0,
    drawings_count INTEGER DEFAULT 0,
    children_count INTEGER DEFAULT 0,
    last_reset_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Activity logs
CREATE TABLE IF NOT EXISTS activity_logs (
    id SERIAL PRIMARY KEY,
    tenant_id INTEGER NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    child_id INTEGER REFERENCES children(id) ON DELETE SET NULL,
    entity_type VARCHAR(50) NOT NULL CHECK (entity_type IN ('drawing', 'challenge', 'class', 'child', 'user', 'template', 'tenant')),
    entity_id INTEGER,
    action VARCHAR(50) NOT NULL CHECK (action IN ('created', 'updated', 'deleted', 'submitted', 'approved', 'rejected', 'login', 'logout')),
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_tenant_id ON activity_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_children_updated_at BEFORE UPDATE ON children FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_classes_updated_at BEFORE UPDATE ON classes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_templates_updated_at BEFORE UPDATE ON drawing_templates FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_drawings_updated_at BEFORE UPDATE ON drawings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_challenges_updated_at BEFORE UPDATE ON challenges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_submissions_updated_at BEFORE UPDATE ON challenge_submissions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_moderation_updated_at BEFORE UPDATE ON moderation_queue FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_subscriptions_updated_at BEFORE UPDATE ON tenant_subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default subscription plans
INSERT INTO plans (name, price_monthly, price_yearly, max_children, max_classes, storage_limit_mb, features_json) VALUES
('Free Trial', 0, 0, 5, 1, 100, '{"templates": "basic", "challenges": false, "moderation": false}'),
('School Basic', 29.99, 299.99, 50, 5, 1000, '{"templates": "all", "challenges": true, "moderation": true, "custom_templates": false}'),
('School Pro', 99.99, 999.99, 200, 20, 5000, '{"templates": "all", "challenges": true, "moderation": true, "custom_templates": true, "analytics": true}'),
('Family', 9.99, 99.99, 10, 0, 500, '{"templates": "all", "challenges": true, "moderation": false}');

-- Insert some global drawing templates
INSERT INTO drawing_templates (tenant_id, title, category, difficulty, preview_image_url, base_svg_path) VALUES
(NULL, 'Happy Cat', 'animals', 'easy', '/templates/happy-cat.png', '/templates/happy-cat.svg'),
(NULL, 'Racing Car', 'cars', 'medium', '/templates/racing-car.png', '/templates/racing-car.svg'),
(NULL, 'Space Rocket', 'space', 'medium', '/templates/space-rocket.png', '/templates/space-rocket.svg'),
(NULL, 'Smiling Sun', 'nature', 'easy', '/templates/smiling-sun.png', '/templates/smiling-sun.svg'),
(NULL, 'Letter A', 'letters', 'easy', '/templates/letter-a.png', '/templates/letter-a.svg'),
(NULL, 'Superhero', 'characters', 'hard', '/templates/superhero.png', '/templates/superhero.svg'),
(NULL, 'Pizza Slice', 'food', 'easy', '/templates/pizza.png', '/templates/pizza.svg'),
(NULL, 'Friendly Dog', 'animals', 'easy', '/templates/friendly-dog.png', '/templates/friendly-dog.svg');

-- Insert global badges
INSERT INTO badges (tenant_id, name, description, icon_url) VALUES
(NULL, 'First Drawing', 'Created your first drawing!', '/badges/first-drawing.png'),
(NULL, 'Prolific Artist', 'Created 10 drawings', '/badges/prolific-artist.png'),
(NULL, 'Challenge Champion', 'Won a drawing challenge', '/badges/challenge-champion.png'),
(NULL, 'Color Master', 'Used 10 different colors', '/badges/color-master.png'),
(NULL, 'Template Explorer', 'Used 5 different templates', '/badges/template-explorer.png'),
(NULL, 'Creative Mind', 'Created 50 drawings', '/badges/creative-mind.png');

-- Create demo tenant for development
INSERT INTO tenants (name, type, contact_email, status) VALUES
('Demo School', 'school', 'demo@splashsketch.com', 'active');

-- Note: Demo users will be created by the seed script to properly hash passwords
