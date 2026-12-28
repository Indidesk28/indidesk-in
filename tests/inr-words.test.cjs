const assert=require('node:assert/strict');
const api=require('../assets/inr-words.js');
let cases=0;
function test(fn){fn();cases++;}
for(const raw of ['0','1','0.01','1.1','100.01','1,25,050.75','1,000,000.5','99,99,99,999.99','१२,३४५.६७']){
  for(const l of ['en','hi'])test(()=>{const a=api.parseAmount(raw);assert.deepEqual(api.parseWords(api.formatWords(a,l)),a);});
}
for(let i=0;i<100;i++)for(const l of ['en','hi'])test(()=>{const a={whole:i*10000000+i*100000+i*1000+i,paise:i};assert.deepEqual(api.parseWords(api.formatWords(a,l)),a);});
for(const raw of ['','-1','1.001','100,00','1,2','1e3','1000000000','NaN','1.','1,00,00,0000'])test(()=>assert.throws(()=>api.parseAmount(raw)));
for(const raw of ['','hundred','one lakh one crore','one lakh one lakh','one hundred hundred','twenty eighteen','one hundred and','one crore lakh','one rupees and one hundred paise','one rupee rupee','पचास सौ','एक लाख एक करोड़'])test(()=>assert.throws(()=>api.parseWords(raw)));
test(()=>assert.equal(api.formatAmount(api.parseWords('one lakh twenty-five thousand rupees and fifty paise')),'₹1,25,000.50'));
test(()=>assert.equal(api.formatAmount(api.parseWords('एक लाख पच्चीस हजार रुपये और पचास पैसे मात्र')),'₹1,25,000.50'));
test(()=>assert.equal(api.formatWords(api.parseAmount('1.01'),'hi'),'एक रुपया और एक पैसा मात्र'));
console.log(cases+' INR conversion tests passed');
