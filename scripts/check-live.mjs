import {routes} from '../src/seo.js';
const value=process.argv[2];
let base;
try{base=new URL(value);if(!value||base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash)throw Error();}
catch{console.error('Usage: npm run check:live -- https://your-approved-domain');process.exit(1);}
const issues=[];
const securityHeaders=['x-content-type-options','strict-transport-security','x-frame-options','referrer-policy','permissions-policy'];
const assets=new Set(['/media/shining_icon.png','/fonts/inter-latin.woff2','/favicon.ico']);
const nonces=new Set();
for(const route of [...routes,'/']){
 const response=await fetch(new URL(route,base),{redirect:'manual',signal:AbortSignal.timeout(10000)}).catch(()=>null);
 if(!response||response.status!==200){issues.push(`${route}: expected 200, received ${response?.status||'network error'}`);if(route==='/')break;continue;}
 const html=await response.text();
 for(const name of ['content-security-policy',...securityHeaders])if(!response.headers.has(name))issues.push(`${route}: missing ${name}`);
 const policy=response.headers.get('content-security-policy')||'',scripts=policy.split(';').find(rule=>rule.trim().startsWith('script-src '))||'';
 if(scripts.includes("'unsafe-inline'")||!(scripts.includes("'nonce-")||scripts.includes("'sha256-")))issues.push(`${route}: expected nonce- or hash-based script policy`);
 const nonce=scripts.match(/'nonce-([^']+)'/)?.[1];
 if(nonce){
  if(nonces.has(nonce))issues.push(`${route}: reused CSP nonce`);
  nonces.add(nonce);
  if(!/(?:^|,)\s*no-store\s*(?:,|$)/i.test(response.headers.get('cache-control')||''))issues.push(`${route}: nonce-bearing HTML must use Cache-Control: no-store`);
  for(const [,attributes] of html.matchAll(/<script\b([^>]*)>/gi)){
   if(!/\btype="application\/ld\+json"/i.test(attributes)&&attributes.match(/\bnonce="([^"]+)"/)?.[1]!==nonce){
    issues.push(`${route}: executable script missing matching CSP nonce`);
    break;
   }
  }
 }
 if(route==='/'){
  for(const [,asset] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+\.(?:js|css))"/g))assets.add(asset);
 }
 if(!html.includes(`rel="canonical" href="${new URL(route,base).href}"`))issues.push(`${route}: canonical does not match the published origin`);
 if(/name="robots" content="[^"]*noindex/i.test(html))issues.push(`${route}: noindex is present`);
 if((html.match(/<h1(?: |>)/g)||[]).length!==1)issues.push(`${route}: expected one H1`);
}
for(const asset of assets){
 const response=await fetch(new URL(asset,base),{method:'HEAD',signal:AbortSignal.timeout(10000)}).catch(()=>null);
 if(!response?.ok){issues.push(`${asset}: static asset request failed`);continue;}
 for(const name of securityHeaders)if(!response.headers.has(name))issues.push(`${asset}: missing ${name}`);
}
if(!issues.length){
 for(const route of ['/robots.txt','/sitemap.xml']){const response=await fetch(new URL(route,base),{signal:AbortSignal.timeout(10000)});const body=await response.text();if(!response.ok||!body.includes(base.origin))issues.push(`${route}: missing published origin or failed response`);}
 const response=await fetch(new URL('/api/enquiry/',base),{signal:AbortSignal.timeout(10000)});if(response.status!==405)issues.push('/api/enquiry/: GET must be rejected');
}
if(issues.length){console.error('Public release checks failed:');for(const issue of issues)console.error('- '+issue);process.exitCode=1;}
else console.log(`Public HTTP checks passed for ${routes.length} routes. This read-only check sends no enquiry. Production database capture and approved inbox delivery still need verification.`);
