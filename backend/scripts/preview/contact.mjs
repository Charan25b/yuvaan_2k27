import { copyFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function connectContactForm(dir) {
  await copyFile(new URL('./templates/contact-actions.ts', import.meta.url), join(dir, 'app/contact/actions.ts'));
}
