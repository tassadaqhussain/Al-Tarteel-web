import { Global, Logger, Module } from '@nestjs/common';
import { CRYPTO_PROVIDER, NodeCryptoProvider } from './crypto-provider';
import { KeyManager } from './key-manager';

@Global()
@Module({
  providers: [
    {
      provide: CRYPTO_PROVIDER,
      // Built at boot, after ConfigModule has loaded .env; bad configuration stops startup.
      useFactory: () => {
        const keys = new KeyManager();
        const log = new Logger('Crypto');
        keys.warnings.forEach((warning) => log.warn(warning));
        return new NodeCryptoProvider(keys);
      },
    },
  ],
  exports: [CRYPTO_PROVIDER],
})
export class CryptoModule {}
