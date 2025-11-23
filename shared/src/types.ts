// Shared types and interfaces for SplashSketchKids

export type UserRole = 'platform_admin' | 'tenant_admin' | 'teacher' | 'parent' | 'child';

export type TenantType = 'school' | 'family' | 'organization';

export type TenantStatus = 'active' | 'suspended' | 'trial' | 'inactive';

export type TemplateCategory = 'animals' | 'cars' | 'characters' | 'letters' | 'nature' | 'space' | 'food' | 'other';

export type TemplateDifficulty = 'easy' | 'medium' | 'hard';

export type ChallengeStatus = 'upcoming' | 'active' | 'ended';

export type SubmissionStatus = 'submitted' | 'approved' | 'rejected';

export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled';

export type ActivityAction = 'created' | 'updated' | 'deleted' | 'submitted' | 'approved' | 'rejected' | 'login' | 'logout';

export type EntityType = 'drawing' | 'challenge' | 'class' | 'child' | 'user' | 'template' | 'tenant';

// Database entity interfaces
export interface ITenant {
  id: number;
  name: string;
  type: TenantType;
  contact_email: string;
  status: TenantStatus;
  created_at: Date;
  updated_at: Date;
}

export interface IUser {
  id: number;
  tenant_id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export interface IChild {
  id: number;
  tenant_id: number;
  display_name: string;
  avatar_url?: string;
  pin_code?: string;
  linked_parent_user_id?: number;
  linked_teacher_user_id?: number;
  created_at: Date;
  updated_at: Date;
}

export interface IClass {
  id: number;
  tenant_id: number;
  name: string;
  description?: string;
  teacher_user_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface ITemplate {
  id: number;
  tenant_id?: number;
  title: string;
  category: TemplateCategory;
  difficulty: TemplateDifficulty;
  preview_image_url: string;
  base_svg_path?: string;
  created_by_user_id?: number;
  created_at: Date;
  updated_at: Date;
}

export interface IDrawing {
  id: number;
  tenant_id: number;
  child_id: number;
  template_id?: number;
  title: string;
  image_path: string;
  thumbnail_path?: string;
  is_public_in_class: boolean;
  is_public_global: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface IChallenge {
  id: number;
  tenant_id?: number;
  title: string;
  description: string;
  start_date: Date;
  end_date: Date;
  difficulty: TemplateDifficulty;
  status: ChallengeStatus;
  created_by_user_id?: number;
  created_at: Date;
  updated_at: Date;
}

export interface IBadge {
  id: number;
  tenant_id?: number;
  name: string;
  description: string;
  icon_url: string;
  created_at: Date;
}

export interface IPlan {
  id: number;
  name: string;
  price_monthly: number;
  price_yearly: number;
  max_children: number;
  max_classes: number;
  storage_limit_mb: number;
  features_json: string;
  created_at: Date;
}

// API Request/Response types
export interface ILoginRequest {
  email: string;
  password: string;
}

export interface ILoginResponse {
  token: string;
  user: Omit<IUser, 'password_hash'>;
  tenant: ITenant;
}

export interface IRegisterTenantRequest {
  tenant_name: string;
  tenant_type: TenantType;
  admin_name: string;
  admin_email: string;
  admin_password: string;
}

export interface ICreateChildRequest {
  display_name: string;
  avatar_url?: string;
  pin_code?: string;
  linked_parent_user_id?: number;
}

export interface ICreateDrawingRequest {
  child_id: number;
  template_id?: number;
  title: string;
  is_public_in_class?: boolean;
  json_data?: string;
}

export interface ICreateChallengeRequest {
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  difficulty: TemplateDifficulty;
  tenant_id?: number;
}

// Drawing canvas types
export interface ICanvasElement {
  id: string;
  type: 'line' | 'rect' | 'circle' | 'text' | 'image';
  x?: number;
  y?: number;
  points?: number[];
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  width?: number;
  height?: number;
  radius?: number;
  text?: string;
  fontSize?: number;
  src?: string;
}

export interface ICanvasState {
  elements: ICanvasElement[];
  backgroundColor: string;
  width: number;
  height: number;
}
