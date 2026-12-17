declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    QUEST_CODES?: string;
    LAUNCH_IST?: string;
    BUCKET?: R2Bucket;
  }
}
