import test from 'node:test';
import assert from 'node:assert/strict';
import { posts } from '../src/worker.mjs';
test('draft-only article lookup uses public repository read without a publishing credential',async()=>{
  let observed;
  const result=await posts({},async(url,options)=>{observed={url,options};return Response.json([{slug:'existing'}]);});
  assert.equal(result[0].slug,'existing');
  assert.equal(observed.options.headers.Authorization,undefined);
  assert.match(observed.url,/\/contents\/data\/posts\.json\?ref=main$/);
});
test('authenticated read uses supplied credential only when configured',async()=>{
  let observed;
  await posts({GITHUB_TOKEN:'mock'},async(url,options)=>{observed=options.headers;return Response.json([]);});
  assert.equal(observed.Authorization,'Bearer mock');
});
