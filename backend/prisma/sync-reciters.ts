/**
 * Quran Foundation reciter sync CLI.
 *
 *   npm run reciters:sync                      # incremental
 *   npm run reciters:sync -- --mode=full       # directory + chapter + ayah audio
 *   npm run reciters:sync -- --mode=full --dry-run
 *   npm run reciters:sync -- --mode=reciter --reciter=<local reciters.id>
 *   npm run reciters:sync -- --mode=chapter_audio | ayah_audio | retry_failed
 *   Add --no-ayah to skip verse-by-verse audio in a full run.
 */
import { PrismaService } from '../src/prisma/prisma.service';
import { CacheService } from '../src/cache/cache.service';
import { QfClientService } from '../src/reciters/qf-client.service';
import { QuranFoundationReciterSyncService, type SyncMode } from '../src/reciters/reciter-sync.service';

async function main() {
  const args = process.argv.slice(2);
  const get = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
  const mode = (get('mode') ?? 'incremental') as SyncMode;
  const prisma = new PrismaService();
  await prisma.$connect();
  const cache = new CacheService();
  const svc = new QuranFoundationReciterSyncService(prisma, new QfClientService(), cache);
  const log = await svc.run({
    mode,
    dryRun: args.includes('--dry-run'),
    reciterId: get('reciter') ? Number(get('reciter')) : undefined,
    includeAyahAudio: args.includes('--no-ayah') ? false : undefined,
    triggeredBy: 'cli',
  });
  console.log(JSON.stringify({ id: log.id, status: log.status, message: log.message, counters: log.counters, errors: log.errors }, null, 2));
  await cache.onModuleDestroy();
  await prisma.$disconnect();
  process.exit(log.status === 'failed' ? 1 : 0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
