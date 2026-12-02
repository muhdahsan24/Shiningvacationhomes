import {access,readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {routes} from '../src/seo.js';

export async function readBuildArtifacts({projectDir}){
 const build=path.join(projectDir,'.next');
 const readJson=async file=>JSON.parse(await readFile(path.join(build,file),'utf8'));
 const [modules,prerender,middleware]=await Promise.all([
  readJson('server/app-paths-manifest.json'),
  readJson('prerender-manifest.json'),
  readJson('server/middleware-manifest.json')
 ]);
 if(!middleware.middleware['/'])throw Error('Missing nonce middleware');
 const pages=[...routes,'/_not-found'].map(route=>route.replace(/\/$/,''));
 for(const route of pages){
  if(prerender.routes[route||'/'])throw Error(`Nonce-bearing page was prerendered: ${route||'/'}`);
  const module=modules[route+'/page'];
  if(!module)throw Error(`Missing page module: ${route||'/'}`);
  await access(path.join(build,'server',module));
 }
 for(const route of ['/robots.txt','/sitemap.xml']){
  if(!prerender.routes[route])throw Error(`Missing prerendered metadata route: ${route}`);
 }
 console.log(`Verified nonce middleware, ${routes.length} dynamic pages, custom 404, robots and sitemap.`);
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 await readBuildArtifacts({projectDir:fileURLToPath(new URL('../',import.meta.url))});
}
