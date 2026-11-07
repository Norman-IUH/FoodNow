import { accessSync, constants } from 'node:fs';
import { dirname, isAbsolute } from 'node:path';
import { createApp } from './server.mjs';

const port = Number(process.env.PORT || 3001);
const host = process.env.HOST || '0.0.0.0';
const file = process.env.FOODNOW_DATA_FILE || undefined;
if (file) {
  if (!isAbsolute(file)) throw new Error('FOODNOW_DATA_FILE phải là đường dẫn tuyệt đối.');
  accessSync(dirname(file), constants.W_OK);
}
createApp(file).listen(port, host, () => console.log(`FoodNow API · ${host}:${port}`));
