const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../assets/site.js'), 'utf8');
const start = source.indexOf('  // Editorial policy shared');
const end = source.indexOf('  function cleanDuplicateFaqs', start);
assert(start >= 0 && end > start);
const ctx = vm.createContext({});
vm.runInContext(source.slice(start, end), ctx);
const posts = [
  {slug:'celebrity',category:'Entertainment',labels:['Entertainment'],date:'2027-01-02'},
  {slug:'national',category:'India',labels:['India','World'],date:'2027-01-02'},
  {slug:'guide',category:'India',labels:['India','Calculators','Education'],date:'2027-01-02'},
  {slug:'drought',category:'News',labels:['News','India','Agriculture'],date:'2027-01-02'},
  {slug:'other-guide',category:'Finance',labels:['Finance','Calculators','GST'],date:'2027-01-02'},
  {slug:'education-news',category:'India',labels:['India','Education'],date:'2027-01-02'},
];
const result=ctx.editorialSelection(posts);
assert.equal(result.lead.slug,'national');
assert.equal(result.headlines[0].slug,'drought');
assert(!result.headlines.some(p=>ctx.isCalculatorGuide(p)));
assert(result.latest.some(p=>p.slug==='guide'));
assert.equal(ctx.matchesDesk(posts[2],'India'),false);
assert.equal(ctx.relatedPosts(posts[2],posts,3).map(p=>p.slug).join(','),'other-guide');
const all=[result.lead,...result.headlines,...result.latest];
assert.equal(new Set(all.map(p=>p.slug)).size,all.length);
console.log('Editorial JavaScript regression tests passed.');
