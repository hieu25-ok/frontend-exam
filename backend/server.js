import { pathToFileURL } from 'node:url';
import config from './src/config.js';
import { createServer } from './src/composition.js';
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
 const port = Number(process.env.PORT || config.port);
 createServer().listen(port, '127.0.0.1', () => console.log(`API http://127.0.0.1:${port}`));
}
export { createServer as server };
