/* Original IndiDesk general-purpose calculator catalogue. No external dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.IndiDeskExpansion=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const cats=[
    {id:'math',en:'Math & statistics',hi:'गणित और सांख्यिकी',color:'#334a80'},
    {id:'geometry',en:'Geometry & measurement',hi:'ज्यामिति और मापन',color:'#0e625b'},
    {id:'units',en:'Unit converters',hi:'इकाई रूपांतरण',color:'#6b4585'},
    {id:'time',en:'Date & time',hi:'तारीख और समय',color:'#8a5427'},
    {id:'everyday',en:'Everyday calculations',hi:'दैनिक गणना',color:'#365d86'},
    {id:'science',en:'Science & engineering',hi:'विज्ञान और इंजीनियरिंग',color:'#5b626e'}
  ];
  const tools=[], examples=[];
  const n=(k,l,lHi,v,min,max,step)=>({k,l,lHi,v,min,max,step:step||'any'});
  const pos=(k,l,h,v)=>n(k,l,h,v,0);
  const int=(k,l,h,v,min=0,max=1000000)=>n(k,l,h,v,min,max,1);
  const date=(k,l,lHi,v)=>({k,l,lHi,v,type:'date'});
  const sel=(k,l,lHi,v,opts)=>({k,l,lHi,v,type:'select',opts});
  const txt=(k,l,lHi,v)=>({k,l,lHi,v,type:'text',full:true});
  const num=(x)=>{if(!Number.isFinite(x))throw Error('invalid');return x;};
  const gt=(x)=>{if(!(x>0))throw Error('invalid');return x;};
  const requireThat=(ok)=>{if(!ok)throw Error('invalid');};
  const fmt=x=>typeof x==='number'?num(x).toLocaleString('en-IN',{maximumSignificantDigits:12}):String(x);
  const r=(value,unit='')=>({value,unit});
  function add(cat,id,en,hi,desc,descHi,fields,fn,expected){
    const tool={id,cat,en,hi,desc,descHi,fields,newTool:true,pageHref:'/calculators/'+id+'/',
      calculate(v){
        for(const f of fields){
          const x=v[f.k];
          if(f.type==='select'){requireThat(f.opts.some(o=>o[0]===x));}
          else if(f.type==='date'){requireThat(/^\d{4}-\d{2}-\d{2}$/.test(x)&&!x.startsWith('0000-')&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x);}
          else if(f.type==='text'){requireThat(typeof x==='string'&&x.trim().length>0&&x.length<=10000);}
          else {num(x);requireThat((f.min===undefined||x>=f.min)&&(f.max===undefined||x<=f.max)&&(f.step!==1||Number.isSafeInteger(x)));}
        }
        const out=fn(v);
        if(typeof out.value==='number')num(out.value);
        return out;
      },
      calc(v,lang='en'){
        const h=lang==='hi';
        try{const out=this.calculate(v);if(out.calendar)return datePresentation(out,lang);return {mainLbl:h?'परिणाम':'Result',mainVal:fmt(out.value)+(out.unit?' '+out.unit:''),stats:[],note:h?descHi:desc};}
        catch(e){return {mainLbl:h?'अमान्य मान':'Invalid input',mainVal:'—',stats:[],note:h?'सभी मान और उनकी सीमाएँ जाँचें।':'Check all values and their allowed ranges.'};}
      }};
    tools.push(tool);examples.push({id,expected});
  }
  const A=n('a','First number','पहली संख्या',12),B=n('b','Second number','दूसरी संख्या',3);
  const unary=(id,en,hi,desc,dh,value,fn,expected)=>add('math',id,en,hi,desc,dh,[n('x','Number','संख्या',value)],v=>r(fn(v.x)),expected);
  const binary=(id,en,hi,desc,dh,fn,expected,fields=[A,B],unit='')=>add('math',id,en,hi,desc,dh,fields,v=>r(fn(v.a,v.b),unit),expected);
  binary('addition','Addition','जोड़','Add two numbers.','दो संख्याओं का योग।',(a,b)=>a+b,15);
  binary('subtraction','Subtraction','घटाव','Subtract the second number from the first.','पहली संख्या से दूसरी घटाएँ।',(a,b)=>a-b,9);
  binary('multiplication','Multiplication','गुणा','Multiply two numbers.','दो संख्याओं का गुणनफल।',(a,b)=>a*b,36);
  binary('division','Division','भाग','Divide the first number by a nonzero second number.','पहली संख्या को गैर-शून्य दूसरी संख्या से भाग दें।',(a,b)=>{requireThat(b!==0);return a/b;},4);
  binary('power','Exponent / power','घात','Raise a base to an exponent.','आधार की घात निकालें।',(a,b)=>a**b,1728,[n('a','Base','आधार',12),n('b','Exponent','घात',3)]);
  unary('square-root','Square root','वर्गमूल','Principal real square root of a nonnegative number.','गैर-ऋणात्मक संख्या का वर्गमूल।',144,Math.sqrt,12);
  unary('cube-root','Cube root','घनमूल','Real cube root, including negative inputs.','ऋणात्मक सहित वास्तविक घनमूल।',-27,Math.cbrt,-3);
  unary('natural-log','Natural logarithm','प्राकृतिक लघुगणक','Logarithm to base e for positive numbers.','धनात्मक संख्या का आधार e लघुगणक।',Math.E,x=>Math.log(gt(x)),1);
  unary('common-log','Base 10 logarithm','आधार 10 लघुगणक','Logarithm to base 10 for positive numbers.','धनात्मक संख्या का आधार 10 लघुगणक।',1000,x=>Math.log10(gt(x)),3);
  unary('absolute-value','Absolute value','निरपेक्ष मान','Distance from zero on the number line.','संख्या रेखा पर शून्य से दूरी।',-12,Math.abs,12);
  unary('round-number','Round to nearest integer','निकटतम पूर्णांक','Round to nearest integer; ties away from zero.','निकटतम पूर्णांक; आधे पर शून्य से दूर।',-3.5,x=>Math.sign(x)*Math.round(Math.abs(x)),-4);
  unary('floor-number','Floor','निचला पूर्णांक','Largest integer less than or equal to the number.','संख्या से छोटा या बराबर सबसे बड़ा पूर्णांक।',-3.2,Math.floor,-4);
  unary('ceiling-number','Ceiling','ऊपरी पूर्णांक','Smallest integer greater than or equal to the number.','संख्या से बड़ा या बराबर सबसे छोटा पूर्णांक।',3.2,Math.ceil,4);
  unary('reciprocal','Reciprocal','व्युत्क्रम','Find 1 divided by a nonzero number.','गैर-शून्य संख्या का व्युत्क्रम 1/x।',4,x=>1/x,0.25);
  const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;};
  const integerFields=[int('a','First integer','पहला पूर्णांक',24,-1000000),int('b','Second integer','दूसरा पूर्णांक',36,-1000000)];
  binary('greatest-common-divisor','GCD / HCF','महत्तम समापवर्तक','Greatest common divisor of two integers.','दो पूर्णांकों का महत्तम समापवर्तक।',gcd,12,integerFields);
  binary('least-common-multiple','LCM','लघुत्तम समापवर्त्य','Least common multiple; zero if either input is zero.','लघुत्तम समापवर्त्य; कोई मान शून्य हो तो शून्य।',(a,b)=>a&&b?Math.abs(a/gcd(a,b)*b):0,72,integerFields);
  binary('remainder','Integer remainder','शेषफल','Remainder with the sign of the dividend.','भाग देने पर शेषफल, भाज्य के चिह्न सहित।',(a,b)=>a%b,24,[int('a','Dividend','भाज्य',124,-1000000),int('b','Divisor','भाजक',50,-1000000)]);
  function factorial(x){let v=1;for(let i=2;i<=x;i++)v*=i;return v;}
  add('math','factorial','Factorial','क्रमगुणित','Compute n! for integers 0–170.','0–170 पूर्णांकों का n! निकालें।',[int('x','Integer','पूर्णांक',5,0,170)],v=>r(factorial(v.x)),120);
  const chooseFields=[int('a','Number of items (n)','वस्तुओं की संख्या (n)',10,0,170),int('b','Selected items (r)','चयनित वस्तुएँ (r)',3,0,170)];
  binary('permutations','Permutations','क्रमचय','Ordered selections without repetition, nPr.','बिना दोहराव के क्रमबद्ध चयन nPr।',(a,b)=>{requireThat(b<=a);let x=1;for(let i=0;i<b;i++)x*=a-i;return x;},720,chooseFields);
  binary('combinations','Combinations','संचय','Unordered selections without repetition, nCr.','बिना दोहराव के अक्रमबद्ध चयन nCr।',(a,b)=>{requireThat(b<=a);b=Math.min(b,a-b);let x=1;for(let i=1;i<=b;i++)x=x*(a-i+1)/i;return x;},120,chooseFields);
  const lists=[txt('x','Numbers (comma or space separated)','संख्याएँ (अल्पविराम या स्पेस से अलग)','2, 4, 4, 6, 9')];
  function list(s){let raw=s.trim();requireThat(!/^[,;]|[,;]$/.test(raw));let tokens=raw.split(/[,;\s]+/);requireThat(tokens.length>0&&tokens.length<=1000&&tokens.every(x=>/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(x)));let a=tokens.map(Number);requireThat(a.every(Number.isFinite));return a;}
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const variance=(a,sample=false)=>{requireThat(!sample||a.length>1);let m=mean(a);return a.reduce((s,x)=>s+(x-m)**2,0)/(a.length-(sample?1:0));};
  function stat(id,en,hi,d,dh,fn,expected){add('math',id,en,hi,d,dh,lists,v=>r(fn(list(v.x))),expected);}
  stat('mean','Arithmetic mean','अंकगणितीय माध्य','Sum divided by number of observations.','योग को प्रेक्षणों की संख्या से भाग दें।',mean,5);
  stat('median','Median','माध्यिका','Middle value of sorted observations.','क्रमबद्ध प्रेक्षणों का मध्य मान।',a=>{a.sort((x,y)=>x-y);let m=Math.floor(a.length/2);return a.length%2?a[m]:(a[m-1]+a[m])/2;},4);
  stat('mode','Mode','बहुलक','Most frequent values; reports ties.','सबसे अधिक बार आने वाले मान; बराबरी सहित।',a=>{let m=new Map;for(let x of a)m.set(x,(m.get(x)||0)+1);let max=Math.max(...m.values());return [...m].filter(x=>x[1]===max).map(x=>x[0]).sort((x,y)=>x-y).join(', ');},'4');
  stat('range','Statistical range','परास','Maximum minus minimum.','अधिकतम मान में से न्यूनतम घटाएँ।',a=>Math.max(...a)-Math.min(...a),7);
  stat('population-variance','Population variance','समष्टि प्रसरण','Mean squared deviation from the mean.','माध्य से वर्ग विचलनों का औसत।',a=>variance(a),5.6);
  stat('sample-standard-deviation','Sample standard deviation','नमूना मानक विचलन','Square root of sample variance, denominator n−1.','नमूना प्रसरण का वर्गमूल, हर n−1।',a=>Math.sqrt(variance(a,true)),Math.sqrt(7));
  stat('sum-list','Sum of numbers','संख्याओं का योग','Add all observations in a list.','सूची के सभी प्रेक्षण जोड़ें।',a=>a.reduce((s,x)=>s+x,0),25);
  stat('geometric-mean','Geometric mean','गुणोत्तर माध्य','Geometric mean of strictly positive values.','केवल धनात्मक मानों का गुणोत्तर माध्य।',a=>Math.exp(mean(a.map(x=>Math.log(gt(x))))),Math.pow(2*4*4*6*9,1/5));
  stat('harmonic-mean','Harmonic mean','हरात्मक माध्य','Reciprocal of the mean of reciprocals; positive values.','धनात्मक मानों के व्युत्क्रमों के औसत का व्युत्क्रम।',a=>1/mean(a.map(x=>1/gt(x))),1/((1/2+1/4+1/4+1/6+1/9)/5));
  const angle=n('x','Angle (degrees)','कोण (डिग्री)',30);
  [['sine','Sine','ज्या',Math.sin],['cosine','Cosine','कोज्या',Math.cos],['tangent','Tangent','स्पर्शज्या',Math.tan]].forEach(([id,en,hi,fn],i)=>add('math',id,en,hi,en+' of an angle in degrees.','डिग्री में कोण का त्रिकोणमितीय मान।',[angle],v=>{let a=v.x*Math.PI/180;if(id==='tangent')requireThat(Math.abs(Math.cos(a))>1e-12);return r(fn(a));},[.5,Math.sqrt(3)/2,1/Math.sqrt(3)][i]));
  add('math','quadratic-equation','Quadratic equation','द्विघात समीकरण','Real or complex roots of ax² + bx + c = 0; a must not be zero.','ax² + bx + c = 0 के वास्तविक या सम्मिश्र मूल; a गैर-शून्य हो।',[n('a','a','a',1),n('b','b','b',-5),n('c','c','c',6)],v=>{requireThat(v.a!==0);let d=v.b**2-4*v.a*v.c;return r(d>=0?fmt((-v.b+Math.sqrt(d))/(2*v.a))+', '+fmt((-v.b-Math.sqrt(d))/(2*v.a)):fmt(-v.b/(2*v.a))+' ± '+fmt(Math.sqrt(-d)/Math.abs(2*v.a))+'i');},'3, 2');
  add('math','linear-equation','Linear equation','रैखिक समीकरण','Solve ax + b = c for nonzero a.','गैर-शून्य a के लिए ax + b = c हल करें।',[n('a','a','a',5),n('b','b','b',3),n('c','c','c',23)],v=>r((v.c-v.b)/v.a),4);
  add('math','arithmetic-series','Arithmetic series sum','समान्तर श्रेणी योग','Sum n terms with first term a and common difference d.','प्रथम पद a और सार्व अंतर d के n पदों का योग।',[n('a','First term','प्रथम पद',2),n('d','Common difference','सार्व अंतर',3),int('n','Terms','पद',10,1)],v=>r(v.n*(2*v.a+(v.n-1)*v.d)/2),155);
  add('math','geometric-series','Geometric series sum','गुणोत्तर श्रेणी योग','Sum n terms with first term a and ratio q.','प्रथम पद a और अनुपात q के n पदों का योग।',[n('a','First term','प्रथम पद',2),n('q','Ratio','अनुपात',3),int('n','Terms','पद',5,1)],v=>r(v.q===1?v.a*v.n:v.a*(1-v.q**v.n)/(1-v.q)),242);
  add('math','fraction-simplifier','Simplify fraction','भिन्न सरलीकरण','Reduce an integer numerator and nonzero denominator to lowest terms.','पूर्णांक अंश और गैर-शून्य हर का सरलतम रूप।',[int('a','Numerator','अंश',24,-1000000),int('b','Denominator','हर',36,-1000000)],v=>{requireThat(v.b!==0);let g=gcd(v.a,v.b);return r((v.a/g*Math.sign(v.b))+'/'+Math.abs(v.b/g));},'2/3');
  add('math','fraction-add','Add fractions','भिन्नों का जोड़','Add two fractions and reduce to lowest terms.','दो भिन्न जोड़कर सरलतम रूप निकालें।',[int('a','First numerator','पहला अंश',1,-1000000),int('b','First denominator','पहला हर',3,-1000000),int('c','Second numerator','दूसरा अंश',1,-1000000),int('d','Second denominator','दूसरा हर',6,-1000000)],v=>{requireThat(v.b!==0&&v.d!==0);let a=v.a*v.d+v.c*v.b,b=v.b*v.d,g=gcd(a,b);return r(a/g*Math.sign(b)+'/'+Math.abs(b/g));},'1/2');
  add('math','weighted-average','Weighted average','भारित औसत','Average of two values using nonnegative weights.','गैर-ऋणात्मक भारों से दो मानों का औसत।',[n('a','First value','पहला मान',80),pos('b','First weight','पहला भार',2),n('c','Second value','दूसरा मान',90),pos('d','Second weight','दूसरा भार',3)],v=>r((v.a*v.b+v.c*v.d)/gt(v.b+v.d)),86);
  add('math','ratio','Ratio simplifier','अनुपात सरलीकरण','Reduce two nonnegative integers to a ratio.','दो गैर-ऋणात्मक पूर्णांकों का सरल अनुपात।',[int('a','First value','पहला मान',18),int('b','Second value','दूसरा मान',24)],v=>{let g=gt(gcd(v.a,v.b));return r(v.a/g+':'+v.b/g);},'3:4');
  // Geometry: all lengths are in metres and all results in matching SI units.
  const L=(k,l,h,v)=>pos(k,l+' (m)',h+' (मी)',v);
  const len=L('l','Length','लंबाई',8),wid=L('w','Width','चौड़ाई',5),height=L('h','Height','ऊँचाई',3),radius=L('r','Radius','त्रिज्या',4),side=L('s','Side','भुजा',5),base=L('b','Base','आधार',8);
  const geo=(id,en,hi,d,dh,fields,fn,expected,unit)=>add('geometry',id,en,hi,d,dh,fields,v=>r(fn(v),unit),expected);
  geo('rectangle-area','Rectangle area','आयत का क्षेत्रफल','Length × width.','लंबाई × चौड़ाई।',[len,wid],v=>v.l*v.w,40,'m²');
  geo('rectangle-perimeter','Rectangle perimeter','आयत का परिमाप','2 × (length + width).','2 × (लंबाई + चौड़ाई)।',[len,wid],v=>2*(v.l+v.w),26,'m');
  geo('rectangle-diagonal','Rectangle diagonal','आयत का विकर्ण','√(length² + width²).','√(लंबाई² + चौड़ाई²)।',[len,wid],v=>Math.hypot(v.l,v.w),Math.sqrt(89),'m');
  geo('square-area','Square area','वर्ग का क्षेत्रफल','Side squared.','भुजा का वर्ग।',[side],v=>v.s**2,25,'m²');
  geo('square-perimeter','Square perimeter','वर्ग का परिमाप','Four times the side.','भुजा का चार गुना।',[side],v=>4*v.s,20,'m');
  geo('circle-area','Circle area','वृत्त का क्षेत्रफल','π × radius².','π × त्रिज्या²।',[radius],v=>Math.PI*v.r**2,16*Math.PI,'m²');
  geo('circle-circumference','Circle circumference','वृत्त की परिधि','2π × radius.','2π × त्रिज्या।',[radius],v=>2*Math.PI*v.r,8*Math.PI,'m');
  geo('triangle-area','Triangle area','त्रिभुज का क्षेत्रफल','Base × perpendicular height ÷ 2.','आधार × लंबवत ऊँचाई ÷ 2।',[base,height],v=>v.b*v.h/2,12,'m²');
  const triangleSides=[L('a','Side A','भुजा A',3),L('b','Side B','भुजा B',4),L('c','Side C','भुजा C',5)];
  const triangle=v=>requireThat(v.a+v.b>v.c&&v.b+v.c>v.a&&v.c+v.a>v.b);
  geo('triangle-heron','Triangle area (Heron)','त्रिभुज क्षेत्रफल (हीरोन)','Heron’s formula from three valid side lengths.','तीन वैध भुजाओं से हीरोन का सूत्र।',triangleSides,v=>{triangle(v);let s=(v.a+v.b+v.c)/2;return Math.sqrt(s*(s-v.a)*(s-v.b)*(s-v.c));},6,'m²');
  geo('triangle-perimeter','Triangle perimeter','त्रिभुज का परिमाप','Sum of the three sides of a valid triangle.','वैध त्रिभुज की तीन भुजाओं का योग।',triangleSides,v=>{triangle(v);return v.a+v.b+v.c;},12,'m');
  geo('right-triangle-hypotenuse','Right triangle hypotenuse','समकोण त्रिभुज का कर्ण','Pythagoras: √(a²+b²) for perpendicular sides.','पाइथागोरस: लंबवत भुजाओं से √(a²+b²)।',triangleSides.slice(0,2),v=>Math.hypot(v.a,v.b),5,'m');
  geo('trapezium-area','Trapezium area','समलंब का क्षेत्रफल','Average of parallel sides × height.','समानांतर भुजाओं का औसत × ऊँचाई।',[L('a','Parallel side A','समानांतर भुजा A',4),L('b','Parallel side B','समानांतर भुजा B',8),height],v=>(v.a+v.b)*v.h/2,18,'m²');
  geo('parallelogram-area','Parallelogram area','समान्तर चतुर्भुज क्षेत्रफल','Base × perpendicular height.','आधार × लंबवत ऊँचाई।',[base,height],v=>v.b*v.h,24,'m²');
  geo('rhombus-area','Rhombus area','समचतुर्भुज क्षेत्रफल','Product of diagonals ÷ 2.','विकर्णों का गुणनफल ÷ 2।',[L('a','Diagonal A','विकर्ण A',6),L('b','Diagonal B','विकर्ण B',8)],v=>v.a*v.b/2,24,'m²');
  geo('ellipse-area','Ellipse area','दीर्घवृत्त क्षेत्रफल','π × semi-major axis × semi-minor axis.','π × अर्ध-दीर्घ अक्ष × अर्ध-लघु अक्ष।',[L('a','Semi-major axis','अर्ध-दीर्घ अक्ष',5),L('b','Semi-minor axis','अर्ध-लघु अक्ष',3)],v=>Math.PI*v.a*v.b,15*Math.PI,'m²');
  geo('sector-area','Circle sector area','वृत्तखंड क्षेत्रफल','Radius² × π × angle / 360.','त्रिज्या² × π × कोण / 360।',[radius,n('a','Central angle (°)','केंद्रीय कोण (°)',90,0,360)],v=>Math.PI*v.r**2*v.a/360,4*Math.PI,'m²');
  geo('arc-length','Arc length','चाप की लंबाई','Circumference × central angle / 360.','परिधि × केंद्रीय कोण / 360।',[radius,n('a','Central angle (°)','केंद्रीय कोण (°)',90,0,360)],v=>2*Math.PI*v.r*v.a/360,2*Math.PI,'m');
  geo('regular-polygon-area','Regular polygon area','समबहुभुज क्षेत्रफल','n × side² / (4 × tan(π/n)).','n × भुजा² / (4 × tan(π/n))।',[int('n','Sides','भुजाएँ',6,3,10000),side],v=>v.n*v.s**2/(4*Math.tan(Math.PI/v.n)),75*Math.sqrt(3)/2,'m²');
  geo('cube-volume','Cube volume','घन का आयतन','Side cubed.','भुजा का घन।',[side],v=>v.s**3,125,'m³');
  geo('cube-surface-area','Cube surface area','घन का पृष्ठीय क्षेत्रफल','Six times side squared.','भुजा के वर्ग का छह गुना।',[side],v=>6*v.s**2,150,'m²');
  geo('cuboid-volume','Cuboid volume','घनाभ का आयतन','Length × width × height.','लंबाई × चौड़ाई × ऊँचाई।',[len,wid,height],v=>v.l*v.w*v.h,120,'m³');
  geo('cuboid-surface-area','Cuboid surface area','घनाभ पृष्ठीय क्षेत्रफल','2 × (lw + lh + wh).','2 × (lw + lh + wh)।',[len,wid,height],v=>2*(v.l*v.w+v.l*v.h+v.w*v.h),158,'m²');
  geo('cylinder-volume','Cylinder volume','बेलन का आयतन','π × radius² × height.','π × त्रिज्या² × ऊँचाई।',[radius,height],v=>Math.PI*v.r**2*v.h,48*Math.PI,'m³');
  geo('cylinder-surface-area','Closed cylinder surface area','बेलन पृष्ठीय क्षेत्रफल','2πr(r+h), including both circular ends.','2πr(r+h), दोनों गोल सिरों सहित।',[radius,height],v=>2*Math.PI*v.r*(v.r+v.h),56*Math.PI,'m²');
  geo('sphere-volume','Sphere volume','गोले का आयतन','4πr³/3.','4πr³/3।',[radius],v=>4*Math.PI*v.r**3/3,256*Math.PI/3,'m³');
  geo('sphere-surface-area','Sphere surface area','गोले का पृष्ठीय क्षेत्रफल','4πr².','4πr²।',[radius],v=>4*Math.PI*v.r**2,64*Math.PI,'m²');
  geo('cone-volume','Cone volume','शंकु का आयतन','πr²h/3.','πr²h/3।',[radius,height],v=>Math.PI*v.r**2*v.h/3,16*Math.PI,'m³');
  geo('cone-surface-area','Closed cone surface area','शंकु पृष्ठीय क्षेत्रफल','πr(r + √(r²+h²)).','πr(r + √(r²+h²))।',[radius,height],v=>Math.PI*v.r*(v.r+Math.hypot(v.r,v.h)),36*Math.PI,'m²');
  geo('pyramid-volume','Rectangular pyramid volume','आयताकार पिरामिड आयतन','Base length × width × height / 3.','आधार लंबाई × चौड़ाई × ऊँचाई / 3।',[len,wid,height],v=>v.l*v.w*v.h/3,40,'m³');
  geo('annulus-area','Annulus area','वलय का क्षेत्रफल','π × (outer radius² − inner radius²).','π × (बाहरी त्रिज्या² − आंतरिक त्रिज्या²)।',[L('a','Outer radius','बाहरी त्रिज्या',5),L('b','Inner radius','आंतरिक त्रिज्या',3)],v=>{requireThat(v.a>=v.b);return Math.PI*(v.a**2-v.b**2);},16*Math.PI,'m²');
  // Multipliers express the amount of the base SI unit in one selected unit.
  function convert(id,en,hi,units,from,to,value,expected,allowNegative=false){
    const opts=units.map(u=>[u[0],u[1],u[2]||u[1]]),factors=new Map(units.map(u=>[u[0],u[3]]));
    add('units',id,en,hi,'Convert between compatible measurement units.','समान प्रकार की मापन इकाइयों में बदलें।',[n('x','Value','मान',value,allowNegative?undefined:0),sel('from','From unit','प्रारंभिक इकाई',from,opts),sel('to','To unit','लक्ष्य इकाई',to,opts)],v=>r(v.x*factors.get(v.from)/factors.get(v.to),v.to),expected);
  }
  convert('length-converter','Length converter','लंबाई रूपांतरण',[['m','Metre','मीटर',1],['km','Kilometre','किलोमीटर',1000],['cm','Centimetre','सेंटीमीटर',.01],['mm','Millimetre','मिलीमीटर',.001],['in','Inch','इंच',.0254],['ft','Foot','फुट',.3048],['yd','Yard','गज',.9144],['mi','Mile','मील',1609.344]],'km','m',2,2000);
  convert('area-converter','Area converter','क्षेत्रफल रूपांतरण',[['m²','Square metre','वर्ग मीटर',1],['km²','Square kilometre','वर्ग किलोमीटर',1000000],['ft²','Square foot','वर्ग फुट',.09290304],['yd²','Square yard','वर्ग गज',.83612736],['acre','Acre','एकड़',4046.8564224],['ha','Hectare','हेक्टेयर',10000]],'ha','m²',2,20000);
  convert('mass-converter','Mass converter','द्रव्यमान रूपांतरण',[['kg','Kilogram','किलोग्राम',1],['g','Gram','ग्राम',.001],['mg','Milligram','मिलीग्राम',.000001],['t','Metric tonne','मीट्रिक टन',1000],['lb','Pound','पाउंड',.45359237],['oz','Ounce','औंस',.028349523125]],'kg','g',2,2000);
  convert('volume-converter','Volume converter','आयतन रूपांतरण',[['L','Litre','लीटर',1],['mL','Millilitre','मिलीलीटर',.001],['m³','Cubic metre','घन मीटर',1000],['gal US','US gallon','अमेरिकी गैलन',3.785411784],['gal UK','Imperial gallon','ब्रिटिश गैलन',4.54609],['cup US','US customary cup','अमेरिकी कप',.2365882365]],'L','mL',2,2000);
  convert('duration-converter','Duration converter','समयावधि रूपांतरण',[['s','Second','सेकंड',1],['ms','Millisecond','मिलीसेकंड',.001],['min','Minute','मिनट',60],['h','Hour','घंटा',3600],['d','Day (24 h)','दिन (24 घंटे)',86400],['wk','Week','सप्ताह',604800]],'h','min',2,120);
  convert('speed-converter','Speed converter','गति रूपांतरण',[['m/s','Metres/sec','मीटर/सेकंड',1],['km/h','Km/hour','किमी/घंटा',1/3.6],['mph','Miles/hour','मील/घंटा',.44704],['kn','Knot','नॉट',1852/3600]],'km/h','m/s',36,10);
  convert('pressure-converter','Pressure converter','दाब रूपांतरण',[['Pa','Pascal','पास्कल',1],['kPa','Kilopascal','किलोपास्कल',1000],['bar','Bar','बार',100000],['atm','Standard atmosphere','मानक वायुदाब',101325],['psi','Pound per square inch','पाउंड/वर्ग इंच',6894.757293168]],'atm','Pa',1,101325);
  convert('energy-converter','Energy converter','ऊर्जा रूपांतरण',[['J','Joule','जूल',1],['kJ','Kilojoule','किलोजूल',1000],['Wh','Watt-hour','वाट-घंटा',3600],['kWh','Kilowatt-hour','किलोवाट-घंटा',3600000]],'kWh','J',2,7200000);
  convert('power-converter','Power converter','शक्ति रूपांतरण',[['W','Watt','वाट',1],['kW','Kilowatt','किलोवाट',1000],['MW','Megawatt','मेगावाट',1000000],['hp','Mechanical horsepower','यांत्रिक अश्वशक्ति',745.6998715822702]],'kW','W',2,2000);
  convert('angle-converter','Angle converter','कोण रूपांतरण',[['deg','Degree','डिग्री',Math.PI/180],['rad','Radian','रेडियन',1],['turn','Turn','पूर्ण घूर्णन',2*Math.PI],['grad','Gradian','ग्रेडियन',Math.PI/200]],'deg','rad',180,Math.PI,true);
  convert('digital-storage-converter','Digital storage converter','डिजिटल स्टोरेज रूपांतरण',[['bit','Bit','बिट',.125],['B','Byte','बाइट',1],['kB','Kilobyte (1000 B)','किलोबाइट (1000 B)',1000],['MB','Megabyte','मेगाबाइट',1e6],['GB','Gigabyte','गीगाबाइट',1e9],['KiB','Kibibyte (1024 B)','किबिबाइट (1024 B)',1024],['MiB','Mebibyte','मेबिबाइट',1048576],['GiB','Gibibyte','गिबिबाइट',1073741824]],'MiB','KiB',2,2048);
  convert('frequency-converter','Frequency converter','आवृत्ति रूपांतरण',[['Hz','Hertz','हर्ट्ज़',1],['kHz','Kilohertz','किलोहर्ट्ज़',1000],['MHz','Megahertz','मेगाहर्ट्ज़',1e6],['GHz','Gigahertz','गीगाहर्ट्ज़',1e9],['rpm','Revolutions/minute','चक्कर/मिनट',1/60]],'kHz','Hz',2,2000);
  convert('density-converter','Density converter','घनत्व रूपांतरण',[['kg/m³','Kilogram/cubic metre','किग्रा/घन मीटर',1],['g/cm³','Gram/cubic centimetre','ग्राम/घन सेमी',1000],['g/L','Gram/litre','ग्राम/लीटर',1]],'g/cm³','kg/m³',2,2000);
  convert('acceleration-converter','Acceleration converter','त्वरण रूपांतरण',[['m/s²','Metres/sec²','मीटर/सेकंड²',1],['cm/s²','Centimetres/sec²','सेमी/सेकंड²',.01],['ft/s²','Feet/sec²','फुट/सेकंड²',.3048],['g₀','Standard gravity','मानक गुरुत्व',9.80665]],'g₀','m/s²',1,9.80665,true);
  convert('flow-rate-converter','Volume flow converter','आयतन प्रवाह रूपांतरण',[['L/min','Litres/min','लीटर/मिनट',1/60000],['L/s','Litres/sec','लीटर/सेकंड',.001],['m³/s','Cubic metres/sec','घन मीटर/सेकंड',1],['m³/h','Cubic metres/hour','घन मीटर/घंटा',1/3600]],'L/s','L/min',2,120);
  convert('force-converter','Force converter','बल रूपांतरण',[['N','Newton','न्यूटन',1],['kN','Kilonewton','किलोन्यूटन',1000],['kgf','Kilogram-force','किलोग्राम-बल',9.80665],['lbf','Pound-force','पाउंड-बल',4.4482216152605]],'kN','N',2,2000,true);
  convert('torque-converter','Torque converter','आघूर्ण रूपांतरण',[['N·m','Newton metre','न्यूटन मीटर',1],['N·cm','Newton centimetre','न्यूटन सेमी',.01],['lbf·ft','Pound-force foot','पाउंड-बल फुट',1.3558179483314]],'N·m','N·cm',2,200,true);
  convert('data-rate-converter','Data transfer rate converter','डेटा गति रूपांतरण',[['bps','Bits/sec','बिट/सेकंड',1],['kbps','Kilobits/sec','किलोबिट/सेकंड',1000],['Mbps','Megabits/sec','मेगाबिट/सेकंड',1e6],['Gbps','Gigabits/sec','गीगाबिट/सेकंड',1e9],['MB/s','Megabytes/sec','मेगाबाइट/सेकंड',8e6]],'Mbps','MB/s',80,10);
  const tempOpts=[['C','Celsius','सेल्सियस'],['F','Fahrenheit','फ़ारेनहाइट'],['K','Kelvin','केल्विन']];
  add('units','temperature-converter','Temperature converter','तापमान रूपांतरण','Convert °C, °F and K. Temperatures below absolute zero are invalid.','°C, °F और K में बदलें। परम शून्य से कम तापमान अमान्य है।',[n('x','Temperature','तापमान',100),sel('from','From','से','C',tempOpts),sel('to','To','में','F',tempOpts)],v=>{let c=v.from==='C'?v.x:v.from==='F'?(v.x-32)*5/9:v.x-273.15;requireThat(c>=-273.15-1e-10);return r(v.to==='C'?c:v.to==='F'?c*9/5+32:Math.max(0,c+273.15),v.to==='K'?'K':'°'+v.to);},212);
  const fuelOpts=[['km/L','Kilometres/litre','किमी/लीटर'],['L/100km','Litres/100 km','लीटर/100 किमी'],['mpg US','Miles/US gallon','मील/अमेरिकी गैलन']];
  add('units','fuel-economy-converter','Fuel economy converter','ईंधन दक्षता रूपांतरण','Convert positive fuel economy values; L/100 km is inverse efficiency.','धनात्मक ईंधन दक्षता बदलें; लीटर/100 किमी व्युत्क्रम दक्षता है।',[pos('x','Value','मान',20),sel('from','From','से','km/L',fuelOpts),sel('to','To','में','L/100km',fuelOpts)],v=>{let x=gt(v.x),k=v.from==='km/L'?x:v.from==='L/100km'?100/x:x*1.609344/3.785411784;return r(v.to==='km/L'?k:v.to==='L/100km'?100/k:k*3.785411784/1.609344,v.to);},5);
  // UTC date arithmetic avoids daylight-saving changes. Day counts exclude the start.
  const day=86400000,dt=s=>Date.parse(s),iso=x=>{const s=new Date(x).toISOString();requireThat(/^\d{4}-/.test(s)&&!s.startsWith('0000-'));return s.slice(0,10);};
  const dates=[date('a','Start date','प्रारंभ की तारीख','2024-02-28'),date('b','End date','अंत की तारीख','2024-03-02')];
  const days=(a,b)=>(dt(b)-dt(a))/day;
  // Date duration is based on actual calendar months, clamped to the last
  // day of the destination month when the start day does not exist there.
  function monthAnchor(start,months){
    const d=new Date(start),dayOfMonth=d.getUTCDate();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth()+months);
    const last=new Date(d);
    last.setUTCMonth(last.getUTCMonth()+1,0);
    d.setUTCDate(Math.min(dayOfMonth,last.getUTCDate()));
    return d.getTime();
  }
  function dateDuration(a,b){
    const value=days(a,b),total=Math.abs(value),start=Math.min(dt(a),dt(b)),end=Math.max(dt(a),dt(b));
    const first=new Date(start),last=new Date(end);
    let months=(last.getUTCFullYear()-first.getUTCFullYear())*12+last.getUTCMonth()-first.getUTCMonth();
    if(monthAnchor(start,months)>end)months--;
    const remainingDays=(end-monthAnchor(start,months))/day;
    return {value,unit:'d',calendar:{weeks:Math.floor(total/7),weekDays:total%7,months,remainingDays,years:Math.floor(months/12),yearMonths:months%12}};
  }
  function datePresentation(out,lang){
    const hi=lang==='hi',c=out.calendar,negative=out.value<0;
    const unit=(value,one,many,hindi)=>fmt(value)+' '+(hi?hindi:value===1?one:many);
    const D=v=>unit(v,'day','days','दिन'),W=v=>unit(v,'week','weeks','सप्ताह'),M=v=>unit(v,'month','months','महीने'),Y=v=>unit(v,'year','years','वर्ष');
    const signed=parts=>negative?'−('+parts.join(', ')+')':parts.join(', ');
    const mainLbl=hi?'कुल दिन':'Total days';
    const mainVal=(negative?'−':'')+D(Math.abs(out.value));
    const stats=[
      [hi?'कुल सप्ताह':'Total weeks',signed([W(c.weeks),D(c.weekDays)])],
      [hi?'कैलेंडर महीने':'Calendar months',signed([M(c.months),D(c.remainingDays)])],
      [hi?'कैलेंडर वर्ष':'Calendar years',signed([Y(c.years),M(c.yearMonths),D(c.remainingDays)])]
    ];
    const basis=hi?'प्रारंभ की तारीख नहीं गिनी जाती। छोटे महीने में अंतिम वैध तारीख ली जाती है।':'Start date excluded. For shorter months, the last valid date is used.';
    const note=negative?(hi?'अंतिम तारीख प्रारंभ से पहले है; इसलिए अंतर ऋणात्मक है। ':'End date is before the start date, so the duration is negative. ')+basis:basis;
    return {mainLbl,mainVal,stats,note,copyText:[[mainLbl,mainVal],...stats].map(([k,v])=>k+': '+v).join('\n')};
  }
  add('time','days-between','Days between dates','दो तारीखों के बीच दिन','Calculate total days, full weeks with remaining days, calendar months and calendar years between two dates.','दो तारीखों के बीच कुल दिन, पूरे सप्ताह और शेष दिन, कैलेंडर महीने और वर्ष की गणना करें।',dates,v=>dateDuration(v.a,v.b),3);
  add('time','weeks-between','Weeks between dates','दो तारीखों के बीच सप्ताह','Calendar day difference divided by seven.','कैलेंडर दिन अंतर को सात से भाग दें।',dates,v=>r(days(v.a,v.b)/7,'wk'),3/7);
  add('time','add-days','Add days to date','तारीख में दिन जोड़ें','Add a signed number of calendar days.','तारीख में धनात्मक या ऋणात्मक दिन जोड़ें।',[dates[0],int('n','Days to add','जोड़ने के दिन',2,-365000,365000)],v=>r(iso(dt(v.a)+v.n*day)),'2024-03-01');
  add('time','weekday','Day of week','सप्ताह का दिन','Find the weekday for a calendar date.','कैलेंडर तारीख का सप्ताह दिन जानें।',[dates[0]],v=>r(['Sun / रविवार','Mon / सोमवार','Tue / मंगलवार','Wed / बुधवार','Thu / गुरुवार','Fri / शुक्रवार','Sat / शनिवार'][new Date(v.a).getUTCDay()]),'Wed / बुधवार');
  add('time','leap-year','Leap year','अधिवर्ष','Gregorian year divisible by 4, except centuries not divisible by 400.','ग्रेगोरियन वर्ष 4 से विभाज्य; शताब्दी में 400 से विभाज्य होना चाहिए।',[int('y','Year','वर्ष',2024,1,9999)],v=>r(v.y%4===0&&(v.y%100!==0||v.y%400===0)?'Yes / हाँ':'No / नहीं'),'Yes / हाँ');
  add('time','workdays-between','Weekdays between dates','कार्यदिवस गणना','Count Mon–Fri after start through end; no holiday exclusions.','प्रारंभ के बाद अंत तक सोमवार–शुक्रवार गिनें; छुट्टियाँ नहीं घटतीं।',dates,v=>{let d=days(v.a,v.b);requireThat(d>=0);let count=Math.floor(d/7)*5;for(let i=1;i<=d%7;i++){let k=new Date(dt(v.a)+i*day).getUTCDay();if(k!==0&&k!==6)count++;}return r(count,'d');},2);
  add('time','day-of-year','Day of year','वर्ष का दिन क्रमांक','January 1 is day 1.','1 जनवरी वर्ष का पहला दिन है।',[dates[0]],v=>r(1+days(v.a.slice(0,4)+'-01-01',v.a)),59);
  add('time','days-in-month','Days in month','महीने में दिन','Days in a Gregorian calendar month.','ग्रेगोरियन कैलेंडर के महीने में दिनों की संख्या।',[date('a','Date within month','महीने की कोई तारीख','2024-02-10')],v=>{let d=new Date(v.a);d.setUTCMonth(d.getUTCMonth()+1,0);return r(d.getUTCDate(),'d');},29);
  add('time','clock-duration','Clock time difference','घड़ी समय अंतर','Elapsed hours across midnight if end is earlier; equal times mean zero.','अंत पहले हो तो मध्यरात्रि पार का अंतर; बराबर समय पर शून्य।',[int('a','Start hour (0–23)','प्रारंभ घंटा',22,0,23),int('b','Start minute','प्रारंभ मिनट',30,0,59),int('c','End hour (0–23)','अंत घंटा',1,0,23),int('d','End minute','अंत मिनट',15,0,59)],v=>r(((v.c*60+v.d-v.a*60-v.b+1440)%1440)/60,'h'),2.75);
  add('time','unix-timestamp','Unix timestamp converter','यूनिक्स टाइमस्टैम्प','Convert seconds since 1970-01-01 UTC into a UTC date/time.','1970-01-01 UTC से सेकंड को UTC तारीख/समय में बदलें।',[int('x','Unix seconds','यूनिक्स सेकंड',1704067200,-62135596800,253402300799)],v=>r(new Date(v.x*1000).toISOString()),'2024-01-01T00:00:00.000Z');
  // Everyday tools use user-entered prices, assumptions and rates, not statutory or live rates.
  const ceilCount=x=>{const nearest=Math.round(x);return nearest>0&&Math.abs(x-nearest)<=Number.EPSILON*Math.max(1,x)*4?nearest:Math.ceil(x);};
  const ev=(id,en,hi,d,dh,f,fn,expected,unit)=>add('everyday',id,en,hi,d,dh,f,v=>r(fn(v),unit),expected);
  const money=(k,l,h,v)=>pos(k,l+' (₹)',h+' (₹)',v);
  const percentage=(k,l,h,v)=>n(k,l+' (%)',h+' (%)',v,0,100);
  ev('discount-amount','Discount amount','छूट की राशि','Price × discount percentage.','मूल्य × छूट प्रतिशत।',[money('p','List price','सूची मूल्य',2000),percentage('d','Discount','छूट',15)],v=>v.p*v.d/100,300,'₹');
  ev('sale-price','Sale price after discount','छूट के बाद मूल्य','List price minus percentage discount.','सूची मूल्य में से प्रतिशत छूट घटाएँ।',[money('p','List price','सूची मूल्य',2000),percentage('d','Discount','छूट',15)],v=>v.p*(1-v.d/100),1700,'₹');
  ev('unit-price','Unit price comparison','प्रति इकाई मूल्य','Total cost divided by quantity in the same units.','कुल मूल्य को समान इकाई की मात्रा से भाग दें।',[money('p','Total cost','कुल मूल्य',240),pos('q','Quantity','मात्रा',3)],v=>v.p/gt(v.q),80,'₹/unit');
  ev('bill-split','Bill split','बिल बाँटें','Split a bill including an optional tip equally.','वैकल्पिक टिप सहित बिल बराबर बाँटें।',[money('p','Bill','बिल',1200),percentage('t','Tip','टिप',10),int('n','People','लोग',4,1)],v=>v.p*(1+v.t/100)/v.n,330,'₹');
  ev('tip-amount','Tip amount','टिप की राशि','Bill × user-selected tip percentage.','बिल × चुना गया टिप प्रतिशत।',[money('p','Bill','बिल',1200),percentage('t','Tip','टिप',10)],v=>v.p*v.t/100,120,'₹');
  ev('fuel-cost','Journey fuel cost','यात्रा ईंधन खर्च','Distance divided by km/L, multiplied by fuel price.','दूरी ÷ किमी/लीटर × ईंधन मूल्य।',[pos('d','Distance (km)','दूरी (किमी)',300),pos('e','Efficiency (km/L)','दक्षता (किमी/लीटर)',15),money('p','Price per litre','प्रति लीटर मूल्य',100)],v=>v.d/gt(v.e)*v.p,2000,'₹');
  ev('travel-time','Travel time','यात्रा समय','Distance / average speed; excludes stops.','दूरी ÷ औसत गति; ठहराव शामिल नहीं।',[pos('d','Distance (km)','दूरी (किमी)',180),pos('s','Average speed (km/h)','औसत गति (किमी/घंटा)',60)],v=>v.d/gt(v.s),3,'h');
  ev('average-speed','Average speed','औसत गति','Distance / elapsed time.','दूरी ÷ बीता समय।',[pos('d','Distance (km)','दूरी (किमी)',180),pos('t','Elapsed hours','समय (घंटे)',3)],v=>v.d/gt(v.t),60,'km/h');
  ev('fuel-used','Fuel used','ईंधन की मात्रा','Distance / fuel economy.','दूरी ÷ ईंधन दक्षता।',[pos('d','Distance (km)','दूरी (किमी)',300),pos('e','Efficiency (km/L)','दक्षता (किमी/लीटर)',15)],v=>v.d/gt(v.e),20,'L');
  ev('electricity-units','Electricity consumption','बिजली खपत','Power in watts × hours × days / 1000.','वाट × घंटे × दिन / 1000।',[pos('w','Power (W)','शक्ति (वाट)',1000),n('h','Hours per day','प्रतिदिन घंटे',4,0,24),int('d','Days','दिन',30)],v=>v.w*v.h*v.d/1000,120,'kWh');
  ev('electricity-cost','Electricity cost estimate','बिजली खर्च अनुमान','Energy usage × flat unit price; excludes slabs and extra charges.','खपत × समान इकाई दर; स्लैब और अतिरिक्त शुल्क शामिल नहीं।',[pos('k','Energy (kWh)','ऊर्जा (kWh)',120),money('p','Price per kWh','प्रति kWh दर',8)],v=>v.k*v.p,960,'₹');
  ev('download-time','Download time estimate','डाउनलोड समय अनुमान','Decimal MB × 8 / Mbps; ideal sustained speed, no overhead.','दशमलव MB × 8 / Mbps; आदर्श गति, अतिरिक्त भार नहीं।',[pos('m','File size (MB)','फ़ाइल आकार (MB)',500),pos('s','Speed (Mbps)','गति (Mbps)',20)],v=>v.m*8/gt(v.s),200,'s');
  ev('storage-required','Storage required','आवश्यक स्टोरेज','Number of equal-sized files × size in MB.','समान आकार की फ़ाइलों की संख्या × MB आकार।',[int('n','Files','फ़ाइलें',500),pos('s','MB per file','प्रति फ़ाइल MB',4)],v=>v.n*v.s,2000,'MB');
  ev('paint-quantity','Paint quantity estimate','पेंट मात्रा अनुमान','Paintable area × coats / coverage. Verify the product’s coverage.','पेंट क्षेत्र × कोट ÷ कवरेज। उत्पाद का कवरेज जाँचें।',[pos('a','Area (m²)','क्षेत्र (वर्ग मी)',60),int('n','Coats','कोट',2,1,10),pos('c','Coverage (m²/L)','कवरेज (वर्ग मी/ली)',10)],v=>v.a*v.n/gt(v.c),12,'L');
  ev('tile-quantity','Tile quantity estimate','टाइल संख्या अनुमान','Round up area including waste divided by tile area.','अपव्यय सहित क्षेत्र ÷ टाइल क्षेत्र, ऊपर पूर्णांक।',[pos('a','Floor area (m²)','फ़र्श क्षेत्र (वर्ग मी)',20),pos('l','Tile length (m)','टाइल लंबाई (मी)',.5),pos('w','Tile width (m)','टाइल चौड़ाई (मी)',.5),percentage('p','Waste','अपव्यय',10)],v=>ceilCount(v.a*(100+v.p)/100/gt(v.l*v.w)),88,'tiles');
  ev('wallpaper-rolls','Wallpaper rolls estimate','वॉलपेपर रोल अनुमान','Area including waste / usable roll area, rounded up; verify pattern repeats.','अपव्यय सहित क्षेत्र ÷ उपयोगी रोल क्षेत्र, ऊपर पूर्णांक; पैटर्न जाँचें।',[pos('a','Wall area (m²)','दीवार क्षेत्र (वर्ग मी)',30),pos('r','Usable roll area (m²)','रोल का उपयोगी क्षेत्र',5),percentage('w','Waste','अपव्यय',10)],v=>ceilCount(v.a*(100+v.w)/100/gt(v.r)),7,'rolls');
  ev('rectangular-tank','Rectangular tank capacity','आयताकार टंकी क्षमता','Internal length × width × water depth × 1000 litres.','भीतरी लंबाई × चौड़ाई × पानी गहराई × 1000 लीटर।',[len,wid,height],v=>v.l*v.w*v.h*1000,120000,'L');
  ev('cylindrical-tank','Cylindrical tank capacity','बेलनाकार टंकी क्षमता','Vertical cylindrical tank: π × radius² × water depth × 1000 litres.','खड़ी बेलनाकार टंकी: π × त्रिज्या² × पानी गहराई × 1000 लीटर।',[radius,height],v=>Math.PI*v.r**2*v.h*1000,48000*Math.PI,'L');
  ev('recipe-scaling','Recipe scaling','रेसिपी मात्रा परिवर्तन','Original ingredient amount × desired servings / original servings.','मूल सामग्री × वांछित परोस ÷ मूल परोस।',[pos('q','Ingredient amount','सामग्री की मात्रा',200),pos('a','Original servings','मूल परोस',4),pos('b','Desired servings','वांछित परोस',6)],v=>v.q*v.b/gt(v.a),300,'');
  ev('reading-time','Reading time','पढ़ने का समय','Word count divided by your estimated reading speed.','शब्द संख्या ÷ अनुमानित पठन गति।',[int('w','Word count','शब्द संख्या',1500),pos('s','Words per minute','शब्द प्रति मिनट',250)],v=>v.w/gt(v.s),6,'min');
  ev('typing-speed','Typing speed','टाइपिंग गति','Count typed words / elapsed minutes.','टाइप किए शब्द ÷ बीते मिनट।',[int('w','Words typed','टाइप शब्द',300),pos('m','Minutes','मिनट',5)],v=>v.w/gt(v.m),60,'wpm');
  ev('exam-required-marks','Required exam marks','आवश्यक परीक्षा अंक','Target overall marks minus earned marks; target must be achievable.','लक्ष्य कुल अंक से प्राप्त अंक घटाएँ; लक्ष्य सम्भव होना चाहिए।',[pos('e','Marks already earned','प्राप्त अंक',60),pos('t','Total available overall','कुल उपलब्ध अंक',200),percentage('p','Target overall percent','लक्ष्य प्रतिशत',70),pos('r','Remaining marks available','शेष उपलब्ध अंक',100)],v=>{requireThat(v.r<=v.t&&v.e<=v.t-v.r);let x=Math.max(0,v.t*v.p/100-v.e);requireThat(x<=v.r);return x;},80,'');
  ev('attendance','Attendance percentage','उपस्थिति प्रतिशत','Attended classes / total classes × 100.','उपस्थित कक्षाएँ ÷ कुल कक्षाएँ × 100।',[int('a','Classes attended','उपस्थित कक्षाएँ',45),int('t','Total classes','कुल कक्षाएँ',60,1)],v=>{requireThat(v.a<=v.t);return v.a/v.t*100;},75,'%');
  ev('screen-aspect-ratio','Screen aspect ratio','स्क्रीन अनुपात','Reduce integer pixel dimensions to width:height.','पूर्णांक पिक्सेल आयामों का सरल चौड़ाई:ऊँचाई अनुपात।',[int('w','Width (pixels)','चौड़ाई (पिक्सेल)',1920,1),int('h','Height (pixels)','ऊँचाई (पिक्सेल)',1080,1)],v=>{let g=gcd(v.w,v.h);return v.w/g+':'+v.h/g;},'16:9','');
  ev('pixel-density','Pixel density','पिक्सेल घनत्व','Diagonal pixel count / screen diagonal in inches.','विकर्ण पिक्सेल संख्या ÷ स्क्रीन विकर्ण (इंच)।',[int('w','Width pixels','चौड़ाई पिक्सेल',1920,1),int('h','Height pixels','ऊँचाई पिक्सेल',1080,1),pos('d','Diagonal (inches)','विकर्ण (इंच)',24)],v=>Math.hypot(v.w,v.h)/gt(v.d),Math.hypot(1920,1080)/24,'ppi');
  // Educational science calculations; ideal models, not equipment sizing or safety guidance.
  const sc=(id,en,hi,d,dh,f,fn,expected,unit)=>add('science',id,en,hi,d,dh,f,v=>r(fn(v),unit),expected);
  const mass=pos('m','Mass (kg)','द्रव्यमान (किग्रा)',5),velocity=n('v','Velocity (m/s)','वेग (मी/से)',4),acc=n('a','Acceleration (m/s²)','त्वरण (मी/से²)',2),time=pos('t','Time (s)','समय (सेकंड)',3);
  sc('force-newton','Newton’s second law','न्यूटन का दूसरा नियम','Net force = mass × acceleration.','कुल बल = द्रव्यमान × त्वरण।',[mass,acc],v=>v.m*v.a,10,'N');
  sc('momentum','Momentum','संवेग','Mass × velocity in one dimension.','एक आयाम में द्रव्यमान × वेग।',[mass,velocity],v=>v.m*v.v,20,'kg·m/s');
  sc('kinetic-energy','Kinetic energy','गतिज ऊर्जा','Classical kinetic energy = ½mv².','शास्त्रीय गतिज ऊर्जा = ½mv²।',[mass,velocity],v=>v.m*v.v**2/2,40,'J');
  sc('potential-energy','Gravitational potential energy','गुरुत्वीय स्थितिज ऊर्जा','mgh relative to a chosen height, using g = 9.80665 m/s².','चुनी ऊँचाई के सापेक्ष mgh, g = 9.80665 मी/से²।',[mass,height],v=>v.m*9.80665*v.h,147.09975,'J');
  sc('final-velocity','Final velocity','अंतिम वेग','v = u + at, constant acceleration.','v = u + at, स्थिर त्वरण।',[velocity,acc,time],v=>v.v+v.a*v.t,10,'m/s');
  sc('motion-displacement','Motion displacement','गति विस्थापन','s = ut + ½at², constant acceleration.','s = ut + ½at², स्थिर त्वरण।',[velocity,acc,time],v=>v.v*v.t+v.a*v.t**2/2,21,'m');
  sc('work-done','Mechanical work','यांत्रिक कार्य','Force × displacement when aligned.','एक दिशा में बल × विस्थापन।',[n('f','Force (N)','बल (N)',20),n('d','Displacement (m)','विस्थापन (मी)',3)],v=>v.f*v.d,60,'J');
  sc('average-power','Average mechanical power','औसत यांत्रिक शक्ति','Work divided by elapsed seconds.','कार्य ÷ बीते सेकंड।',[n('w','Work (J)','कार्य (J)',600),pos('t','Time (s)','समय (से)',5)],v=>v.w/gt(v.t),120,'W');
  sc('density-formula','Density from mass and volume','द्रव्यमान और आयतन से घनत्व','Mass / volume.','द्रव्यमान ÷ आयतन।',[mass,pos('v','Volume (m³)','आयतन (घन मी)',2)],v=>v.m/gt(v.v),2.5,'kg/m³');
  sc('pressure-formula','Pressure from force and area','बल और क्षेत्र से दाब','Perpendicular force divided by area.','लंबवत बल ÷ क्षेत्रफल।',[pos('f','Force (N)','बल (N)',100),pos('a','Area (m²)','क्षेत्रफल (वर्ग मी)',2)],v=>v.f/gt(v.a),50,'Pa');
  sc('ohms-law-voltage','Ohm’s law voltage','ओम नियम वोल्टेज','V = IR for ideal resistor.','आदर्श प्रतिरोधक के लिए V = IR।',[n('i','Current (A)','धारा (A)',2),pos('r','Resistance (Ω)','प्रतिरोध (Ω)',6)],v=>v.i*v.r,12,'V');
  sc('ohms-law-current','Ohm’s law current','ओम नियम धारा','I = V/R for a positive ideal resistance.','धनात्मक आदर्श प्रतिरोध के लिए I = V/R।',[n('v','Voltage (V)','वोल्टेज (V)',12),pos('r','Resistance (Ω)','प्रतिरोध (Ω)',6)],v=>v.v/gt(v.r),2,'A');
  sc('electrical-resistance','Ohm’s law resistance','ओम नियम प्रतिरोध','R = V/I for nonzero current; passive resistance only.','गैर-शून्य धारा के लिए R = V/I; निष्क्रिय प्रतिरोध।',[pos('v','Voltage (V)','वोल्टेज (V)',12),pos('i','Current (A)','धारा (A)',2)],v=>v.v/gt(v.i),6,'Ω');
  sc('electrical-power','Electrical DC power','विद्युत DC शक्ति','P = VI for DC.','DC में P = VI।',[pos('v','Voltage (V)','वोल्टेज (V)',12),pos('i','Current (A)','धारा (A)',2)],v=>v.v*v.i,24,'W');
  sc('series-resistance','Series resistance','श्रेणी प्रतिरोध','Sum of two resistances in series.','श्रेणी में दो प्रतिरोधों का योग।',[pos('a','Resistance A (Ω)','प्रतिरोध A (Ω)',6),pos('b','Resistance B (Ω)','प्रतिरोध B (Ω)',3)],v=>v.a+v.b,9,'Ω');
  sc('parallel-resistance','Parallel resistance','समांतर प्रतिरोध','Two ideal positive resistors in parallel: R₁R₂/(R₁+R₂).','दो धनात्मक आदर्श समांतर प्रतिरोध: R₁R₂/(R₁+R₂)।',[pos('a','Resistance A (Ω)','प्रतिरोध A (Ω)',6),pos('b','Resistance B (Ω)','प्रतिरोध B (Ω)',3)],v=>gt(v.a)*gt(v.b)/(v.a+v.b),2,'Ω');
  sc('wave-speed','Wave speed','तरंग गति','Wave speed = frequency × wavelength.','तरंग गति = आवृत्ति × तरंगदैर्ध्य।',[pos('f','Frequency (Hz)','आवृत्ति (Hz)',50),pos('l','Wavelength (m)','तरंगदैर्ध्य (मी)',2)],v=>v.f*v.l,100,'m/s');
  sc('wave-period','Wave period','तरंग आवर्तकाल','Period = 1 / frequency.','आवर्तकाल = 1 / आवृत्ति।',[pos('f','Frequency (Hz)','आवृत्ति (Hz)',50)],v=>1/gt(v.f),.02,'s');
  sc('specific-heat-energy','Sensible heat energy','संवेदी ऊष्मा ऊर्जा','Q = mcΔT, assuming constant specific heat and no phase change.','Q = mcΔT, स्थिर विशिष्ट ऊष्मा और अवस्था परिवर्तन नहीं।',[mass,pos('c','Specific heat (J/kg·K)','विशिष्ट ऊष्मा (J/kg·K)',4200),n('t','Temperature change (K)','तापमान परिवर्तन (K)',10)],v=>v.m*v.c*v.t,210000,'J');
  sc('spring-force','Hooke’s law force','हुक नियम बल','Magnitude of force = spring constant × extension.','बल का परिमाण = स्प्रिंग नियतांक × विस्तार।',[pos('k','Spring constant (N/m)','स्प्रिंग नियतांक (N/m)',100),pos('x','Extension (m)','विस्तार (मी)',.05)],v=>v.k*v.x,5,'N');
  return {cats,tools,examples};
});
