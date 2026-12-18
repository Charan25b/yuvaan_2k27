import 'dotenv/config';
import { randomInt } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import pg from 'pg';

const connection = new URL(process.env.DATABASE_URL);
if (!['localhost', '127.0.0.1', '[::1]'].includes(connection.hostname))
  throw new Error('Use a loopback PostgreSQL connection for the local rehearsal.');
const admin = new pg.Client({ connectionString: connection.href });
const database = 'yuvaan_import_test_' + Date.now() + randomInt(100000);
await admin.connect();
try {
  await admin.query('CREATE DATABASE ' + database);
  try {
    connection.pathname = '/' + database;
    connection.searchParams.delete('schema');
    const redis = new URL(process.env.REDIS_URL || 'redis://127.0.0.1:6379');
    redis.pathname = '/13';
    const env = { ...process.env, DATABASE_URL: connection.href, REDIS_URL: redis.href };
    for (const [command, args] of [
      ['npx', ['--no-install', 'prisma', 'migrate', 'deploy', '--config', 'prisma7.config.ts']],
      ['bash', ['scripts/rehearse.sh']],
    ]) {
      const result = spawnSync(command, args, { env, stdio: 'inherit' });
      if (result.error) throw result.error;
      if (result.status !== 0) { process.exitCode = result.status ?? 1; break; }
    }
  } finally {
    await admin.query('DROP DATABASE ' + database + ' WITH (FORCE)');
  }
} finally {
  await admin.end();
}
