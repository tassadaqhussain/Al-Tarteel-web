import { Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsBoolean, IsEmail, IsHexColor, IsIn, IsInt, IsObject, IsOptional, IsString, IsUrl, Max,
  MaxLength, Min, MinLength, ValidateIf, ValidateNested,
} from 'class-validator';
import { CATEGORIES } from './content.service';

export const LANGUAGES = ['en', 'ar', 'ur', 'ps', 'fa', 'bn', 'id', 'tr', 'fr', 'es', 'de', 'hi', 'ru', 'ms', 'sw'] as const;

export class AudienceDto {
  @IsIn(['all', 'selected', 'segment', 'filter', 'import', 'subscribers'])
  mode!: 'all' | 'selected' | 'segment' | 'filter' | 'import' | 'subscribers';

  @IsOptional() @IsArray() @ArrayMaxSize(5000) @IsInt({ each: true })
  userIds?: number[];

  @IsOptional() @IsArray() @ArrayMaxSize(5000) @IsInt({ each: true })
  excludeIds?: number[];

  @IsOptional() @IsInt()
  segmentId?: number;

  @IsOptional() @IsInt()
  listId?: number;

  @IsOptional() @IsObject()
  filters?: Record<string, any>;
}

export class CampaignDto {
  @IsOptional() @IsString() @MaxLength(120) name?: string;
  @IsOptional() @IsString() @MaxLength(200) subject?: string;
  @IsOptional() @IsString() @MaxLength(200) preheader?: string;
  @IsOptional() @IsIn([...CATEGORIES]) category?: string;
  @IsOptional() @IsIn([...LANGUAGES]) language?: string;
  @IsOptional() @IsString() @MaxLength(120) senderName?: string;
  @IsOptional() @IsString() @MaxLength(254) senderEmail?: string;
  @IsOptional() @IsString() @MaxLength(254) replyTo?: string;
  @IsOptional() @IsInt() templateId?: number;
  @IsOptional() @IsObject() design?: Record<string, any>;
  @IsOptional() @IsObject() @ValidateNested() @Type(() => AudienceDto) audience?: AudienceDto;
}

export class TemplateDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsIn([...CATEGORIES]) category!: string;
  @IsIn([...LANGUAGES]) language!: string;
  @IsString() @MinLength(3) @MaxLength(200) subject!: string;
  @IsOptional() @IsString() @MaxLength(200) preheader?: string;
  @IsObject() design!: Record<string, any>;
}

export class RenderDto {
  @IsObject() design!: Record<string, any>;
  @IsString() @MaxLength(200) subject!: string;
  @IsOptional() @IsString() @MaxLength(200) preheader?: string;
  @IsIn([...LANGUAGES]) language!: string;
  @IsIn([...CATEGORIES]) category!: string;
  @IsOptional() @IsInt() userId?: number;
}

export class ConfirmSendDto {
  @IsInt() @Min(1) expectedRecipients!: number;
}

export class ScheduleDto extends ConfirmSendDto {
  @IsString() @MaxLength(40) at!: string;
  @IsString() @MaxLength(64) timezone!: string;
}

export class SegmentDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsObject() filters!: Record<string, any>;
}

export class ImportDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsString() @MinLength(8) @MaxLength(300) consentNote!: string;
  @IsBoolean() confirmed!: boolean;
  @IsString() @MaxLength(400_000) rows!: string;
}

export class ConsentDto {
  @IsOptional() @IsArray() @ArrayMaxSize(5000) @IsInt({ each: true }) userIds?: number[];
  @IsOptional() @IsBoolean() allMatching?: boolean;
  @IsOptional() @IsObject() filters?: Record<string, any>;
  @IsOptional() @IsArray() @ArrayMaxSize(5000) @IsInt({ each: true }) excludeIds?: number[];
  @IsBoolean() consent!: boolean;
  @IsString() @MaxLength(200) source!: string;
}

export class SuppressionDto {
  @IsEmail() @MaxLength(254) email!: string;
  @IsIn(['unsubscribed', 'bounced', 'complaint', 'manual']) reason!: 'unsubscribed' | 'bounced' | 'complaint' | 'manual';
}

export class SenderDto {
  @IsString() @MaxLength(120) name!: string;
  @ValidateIf((o) => o.email !== '') @IsEmail() email!: string;
  @ValidateIf((o) => o.replyTo !== '') @IsEmail() replyTo!: string;
  @IsArray() @ArrayMaxSize(20) @IsEmail({}, { each: true }) allowed!: string[];
}

const HTTPS = { protocols: ['https'], require_protocol: true };

export class BrandingDto {
  @IsString() @MinLength(2) @MaxLength(60) name!: string;
  @IsString() @MaxLength(120) tagline!: string;
  @IsUrl(HTTPS) @MaxLength(500) logoUrl!: string;
  @IsHexColor() headerColor!: string;
  @IsHexColor() ctaColor!: string;
  @IsHexColor() accentColor!: string;
  @IsBoolean() pattern!: boolean;
  @IsUrl(HTTPS) @MaxLength(300) websiteUrl!: string;
  @ValidateIf((o) => o.contactEmail !== '') @IsEmail() contactEmail!: string;
  @ValidateIf((o) => o.privacyUrl !== '') @IsUrl(HTTPS) privacyUrl!: string;
  @IsString() @MaxLength(300) footerText!: string;
  @IsObject() social!: Record<string, string>;
}

export class DeliverySettingsDto {
  @IsBoolean() requireConsent!: boolean;
  @IsInt() @Min(1) @Max(600) ratePerMinute!: number;
  @IsInt() @Min(1) @Max(100) batchSize!: number;
  @IsInt() @Min(1) @Max(8) maxAttempts!: number;
  @IsInt() @Min(1) @Max(100_000) dailyLimit!: number;
  @IsInt() @Min(1) @Max(50_000) maxRecipients!: number;
}

export class TrackingDto {
  @IsBoolean() opens!: boolean;
  @IsBoolean() clicks!: boolean;
}

export class DomainDto {
  @IsString() @MaxLength(63) dkimSelector!: string;
}

export class AutomationDto {
  @IsOptional() @IsBoolean() enabled?: boolean;
  @IsOptional() @IsInt() templateId?: number;
  @IsOptional() @IsInt() delayHours?: number;
  @IsOptional() @IsInt() frequencyDays?: number;
  @IsOptional() @IsInt() inactiveDays?: number;
  @IsOptional() @IsObject() schedule?: Record<string, any>;
}
