import { copyFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function connectContactForm(dir) {
  await copyFile(new URL('./templates/InquiryForm.tsx', import.meta.url), join(dir, 'app/contact/InquiryForm.tsx'));
}
