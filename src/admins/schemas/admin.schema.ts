import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type AdminRole = 'super-admin' | 'admin';
export type AdminStatus = 'active' | 'inactive' | 'suspended';
export type OtpPurpose = 'email-verification' | 'password-reset' | 'login-2fa';

@Schema({ timestamps: true, collection: 'admins' })
export class Admin {
  /* ----------------------------- Identity ----------------------------- */

  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  @Prop({ trim: true })
  avatarUrl?: string;

  /* ----------------------------- Phone ----------------------------- */

  @Prop({ trim: true, uppercase: true })
  countryIso?: string; // ISO 3166-1 alpha-2: IN, US, GB

  @Prop({ trim: true })
  dialCode?: string; // International calling code: +91, +1, +44

  @Prop({ trim: true })
  phone?: string; // National number: 9876543210

  @Prop({ trim: true })
  phoneE164?: string; // Full number: +919876543210

  @Prop({ default: false })
  phoneVerified!: boolean;

  @Prop()
  phoneVerifiedAt?: Date;

  /* ----------------------------- Auth ----------------------------- */

  @Prop({ required: true, select: false })
  password!: string;

  @Prop({ type: String, select: false })
  refreshTokenHash?: string;

  @Prop({ default: 0 })
  tokenVersion!: number;

  /* ------------------------- Email Verification ------------------------- */

  @Prop({ default: false })
  emailVerified!: boolean;

  @Prop()
  emailVerifiedAt?: Date;

  /* ----------------------------- OTP ----------------------------- */

  @Prop({ type: String, select: false })
  otpHash?: string;

  @Prop()
  otpExpiresAt?: Date;

  @Prop({
    enum: ['email-verification', 'password-reset', 'login-2fa'],
  })
  otpPurpose?: OtpPurpose;

  @Prop({ default: 0 })
  otpAttempts!: number;

  /* ------------------------- Password Reset ------------------------- */

  @Prop({ type: String, select: false })
  passwordResetTokenHash?: string;

  @Prop()
  passwordResetExpiresAt?: Date;

  @Prop()
  passwordChangedAt?: Date;

  /* ----------------------------- Role & Status ----------------------------- */

  @Prop({
    enum: ['super-admin', 'admin'],
    default: 'admin',
  })
  role!: AdminRole;

  @Prop({
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  })
  status!: AdminStatus;

  /* ----------------------------- Security ----------------------------- */

  @Prop()
  lastLoginAt?: Date;

  @Prop()
  lastLoginIp?: string;

  @Prop({ default: 0 })
  failedLoginAttempts!: number;

  @Prop()
  lockedUntil?: Date;

  /* ----------------------------- Audit / Soft Delete ----------------------------- */

  @Prop({ type: String })
  createdBy?: string;

  @Prop({ type: String })
  updatedBy?: string;

  @Prop()
  deletedAt?: Date;
}

export type AdminDocument = HydratedDocument<Admin>;

export const AdminSchema = SchemaFactory.createForClass(Admin);

/* ----------------------------- Indexes ----------------------------- */

// Email uniqueness
AdminSchema.index({ email: 1 }, { unique: true });

// Phone uniqueness only when a valid string value exists
AdminSchema.index(
  { phoneE164: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phoneE164: { $type: 'string' },
    },
  },
);

// Admin filtering
AdminSchema.index({ role: 1, status: 1 });

// Soft-delete queries
AdminSchema.index({ deletedAt: 1 });