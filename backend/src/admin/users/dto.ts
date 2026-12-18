import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

const ROLES = ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'SUPPORT_AGENT', 'ANALYST', 'USER'] as const;
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateUserDto {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(120) name!: string;
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)) @IsEmail() @MaxLength(254) email!: string;
  @IsOptional() @IsIn(ROLES) role?: (typeof ROLES)[number];
  @IsOptional() @IsIn(['ACTIVE', 'SUSPENDED']) status?: 'ACTIVE' | 'SUSPENDED';
  @IsOptional() @IsString() @MaxLength(10) preferredLanguage?: string;
  @IsOptional() @IsBoolean() sendInvitation?: boolean;
  @IsOptional() @Transform(trim) @IsString() @MinLength(5) @MaxLength(500) reason?: string;
}

export class UpdateUserDto {
  @IsOptional() @Transform(trim) @IsString() @MinLength(2) @MaxLength(120) name?: string;
  @IsOptional() @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value)) @IsEmail() @MaxLength(254) email?: string;
  @IsOptional() @IsIn(ROLES) role?: (typeof ROLES)[number];
  @IsOptional() @IsString() @MaxLength(10) preferredLanguage?: string;
  /** Required whenever `role` changes. */
  @IsOptional() @Transform(trim) @IsString() @MinLength(5) @MaxLength(500) reason?: string;
}

export class StatusActionDto {
  @IsOptional() @IsIn(['SUSPENDED', 'BLOCKED']) status?: 'SUSPENDED' | 'BLOCKED';
  @IsOptional() @Transform(trim) @IsString() @MaxLength(500) reason?: string;
}

export class ReasonDto {
  @IsOptional() @Transform(trim) @IsString() @MaxLength(500) reason?: string;
}

export class BulkActionDto {
  @IsIn(['suspend', 'reactivate', 'revoke-sessions', 'change-role', 'send-email'])
  action!: 'suspend' | 'reactivate' | 'revoke-sessions' | 'change-role' | 'send-email';
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(200) @IsInt({ each: true }) ids!: number[];
  @IsOptional() @Transform(trim) @IsString() @MaxLength(500) reason?: string;
  @IsOptional() @IsIn(ROLES) role?: (typeof ROLES)[number];
  @IsOptional() @Transform(trim) @IsString() @MaxLength(200) subject?: string;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(5000) message?: string;
}
