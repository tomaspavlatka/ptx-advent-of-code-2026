import * as fs from 'fs';
import * as path from 'path';

export const readLines = (day: number, suffix?: string): string[] => {
  let filePath = `../../resources/day${day}`;
  if (suffix) {
    filePath += `.${suffix}`;
  }

  return fs.readFileSync(path.join(__dirname, filePath), 'utf-8')
      .replace(/\r?\n$/, '')
      .split(/\r?\n/);
}
