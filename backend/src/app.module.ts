import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { CryptoModule } from './crypto/crypto.module';
import { CacheModule } from './cache/cache.module';
import { QuranModule } from './quran/quran.module';
import { AudioModule } from './audio/audio.module';
import { SearchModule } from './search/search.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { DonationsModule } from './donations/donations.module';
import { AiModule } from './ai/ai.module';
import { HifzModule } from './hifz/hifz.module';
import { FeedbackModule } from './feedback/feedback.module';
import { SubscribeModule } from './subscribe/subscribe.module';
import { AdminModule } from './admin/admin.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiKnowledgeModule } from './ai-knowledge/ai-knowledge.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { MailModule } from './mail/mail.module';
import { RecitersModule } from './reciters/reciters.module';
import { SiteSettingsModule } from './site-settings/site-settings.module';
import { EmailStudioModule } from './email-studio/email-studio.module';
import { MotivationModule } from './motivation/motivation.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.THROTTLE_TTL || '60', 10) * 1000,
        limit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
      },
    ]),
    PrismaModule,
    CryptoModule,
    MailModule,
    SiteSettingsModule,
    CacheModule,
    QuranModule,
    AudioModule,
    RecitersModule,
    SearchModule,
    UsersModule,
    AuthModule,
    DonationsModule,
    AiModule,
    HifzModule,
    FeedbackModule,
    SubscribeModule,
    AnalyticsModule,
    AdminModule,
    CampaignsModule,
    AiKnowledgeModule,
    EmailStudioModule,
    MotivationModule,
  ],
})
export class AppModule {}
