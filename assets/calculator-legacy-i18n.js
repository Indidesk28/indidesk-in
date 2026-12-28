/* Hindi vocabulary for the original finance/calculation catalogue. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.IndiDeskLegacyI18n=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const pairs=`
HRA|मकान किराया भत्ता (HRA)
DA|महंगाई भत्ता (DA)
Amount Returned|प्राप्त राशि
Starting Monthly SIP|प्रारंभिक मासिक SIP
Monthly Employee PF|मासिक कर्मचारी PF
Monthly Prof. Tax|मासिक पेशा कर
Prof. Tax|पेशा कर
Special / Other Allowances|विशेष / अन्य भत्ते
Previous Salary|पिछला वेतन
Total Sales|कुल बिक्री
Total Annual Tax Liability|कुल वार्षिक कर देयता
Real Return After Inflation|महंगाई के बाद वास्तविक प्रतिफल
Rent, Staff & Other Costs|किराया, कर्मचारी और अन्य लागत
Monthly Fixed Costs|मासिक निश्चित लागत
Revenue Generated|अर्जित राजस्व
Monthly Operating Cost|मासिक संचालन लागत
Registration Fee|पंजीकरण शुल्क
Months of Cover|सुरक्षा के महीने
Total Loans & Debt|कुल ऋण और कर्ज़
Portfolio Value|पोर्टफोलियो मूल्य
Total Projected Wealth|कुल अनुमानित संपत्ति
Total You Invest|कुल निवेश राशि
Regular EMI|नियमित EMI
New Monthly Pay|नया मासिक भुगतान
Tenure Reduced By|अवधि में कमी
Monthly EPF (You + Emp 3.67%)|मासिक EPF (आप + नियोक्ता 3.67%)
Monthly Equivalent|मासिक समतुल्य
Annual Take-Home|वार्षिक हाथ में वेतन
Annualized Jump|वार्षिक परिवर्तन
Exempt HRA / Year|वार्षिक कर-मुक्त HRA
Taxable HRA|कर योग्य HRA
Est. After 20% TDS|20% TDS के बाद अनुमान
Monthly Avg Value|औसत मासिक मूल्य
Total Payout (Base + Comm)|कुल भुगतान (मूल + कमीशन)
Estimated Gratuity|अनुमानित ग्रेच्युटी
Tax-Free Cap (Pvt)|निजी क्षेत्र की कर-मुक्त सीमा
Employer EPF|नियोक्ता EPF
Employer EPS (Pension)|नियोक्ता EPS (पेंशन)
Best Choice|बेहतर विकल्प
CGST / SGST Split|CGST / SGST विभाजन
Invoice Total|कुल बिल
Short-Term Gain|अल्पकालीन लाभ
Post-Tax Profit|कर के बाद लाभ
By 15 Jun|15 जून तक
By 15 Sep|15 सितम्बर तक
By 15 Dec|15 दिसम्बर तक
By 15 Mar|15 मार्च तक
Annuity Fund|वार्षिकी कोष
Your FIRE Number|आपका FIRE लक्ष्य
Annual Cost Then|उस समय वार्षिक खर्च
Total Outflow|कुल जावक
Ideal Utilization|आदर्श उपयोग
Combined Debt|संयुक्त कर्ज़
High-Cost Debt (Card+Pers)|महँगा कर्ज़ (कार्ड + व्यक्तिगत)
Secured Debt (Home+Car)|सुरक्षित ऋण (घर + कार)
Annual Run Rate|अनुमानित वार्षिक राजस्व
Total Launch Capital|कुल शुरुआती पूंजी
Total Govt Charges|कुल सरकारी शुल्क
Half-Yearly Estimate|अर्धवार्षिक अनुमान
Still Needed|अब भी आवश्यक
Base Estimate|मूल अनुमान
Total Days Lived|कुल बीते दिन
single|एकल
joint|संयुक्त
last|पिछले
rule|नियम
Employee|कर्मचारी
Employer|नियोक्ता
Gratuity|ग्रेच्युटी
Estimate|अनुमान
Expected Return|अपेक्षित प्रतिफल
Costs|लागत
Loans|ऋण
Take-Home|हाथ में वेतन
Fund|कोष
Fee|शुल्क
Prev.|पिछला
Special|विशेष
Other|अन्य
Liability|देयता
Govt|सरकारी
Charges|शुल्क
Operating|संचालन
None|कोई नहीं
Annualized CAGR|वार्षिकीकृत CAGR
Approx. Annual XIRR|अनुमानित वार्षिक XIRR
Return on Investment|निवेश पर प्रतिफल
Net Profit / Loss|शुद्ध लाभ / हानि
Net Gain After Tax|कर के बाद शुद्ध लाभ
Monthly Basic + DA|मासिक मूल वेतन + DA
Annual Basic + DA|वार्षिक मूल वेतन + DA
Last Monthly Basic + DA|अंतिम मासिक मूल वेतन + DA
Monthly Basic Pay|मासिक मूल वेतन
Basic Pay|मूल वेतन
Monthly Net Income|मासिक शुद्ध आय
Monthly Gross Income|मासिक सकल आय
Annual Gross Income|वार्षिक सकल आय
Gross Annual Income|सकल वार्षिक आय
Monthly Take-Home Income|मासिक हाथ में आय
Current Annual Salary|वर्तमान वार्षिक वेतन
Current Monthly Expense|वर्तमान मासिक खर्च
Current Portfolio Value|वर्तमान पोर्टफोलियो मूल्य
Total Outstanding Debt|कुल बकाया कर्ज़
Gross Capital Gain|सकल पूंजीगत लाभ
Tax-Free Maturity|कर-मुक्त परिपक्वता
Tax-Free Interest|कर-मुक्त ब्याज
Tax-Free Cap|कर-मुक्त सीमा
Tax-Free Lump Sum|कर-मुक्त एकमुश्त राशि
Maturity Principal Return|परिपक्वता पर मूलधन वापसी
Maturity Value|परिपक्वता राशि
Estimated Maturity Value|अनुमानित परिपक्वता राशि
Projected EPF Corpus|अनुमानित EPF कोष
Total NPS Corpus|कुल NPS कोष
Monthly Take-Home|मासिक हाथ में वेतन
Est. Monthly In-Hand|अनुमानित मासिक हाथ में वेतन
New Regime|नई कर व्यवस्था
Old Regime|पुरानी कर व्यवस्था
New Taxable Income|नई व्यवस्था में कर योग्य आय
Old Taxable Income|पुरानी व्यवस्था में कर योग्य आय
Pick New Regime|नई व्यवस्था चुनें
Pick Old Regime|पुरानी व्यवस्था चुनें
Both regimes equal|दोनों व्यवस्थाओं में समान कर
Taxable Income|कर योग्य आय
Taxable Gain|कर योग्य लाभ
Net Advance Tax Due|देय शुद्ध अग्रिम कर
LTCG Tax|दीर्घकालीन पूंजीगत लाभ कर
STCG Tax|अल्पकालीन पूंजीगत लाभ कर
Equity LTCG|इक्विटी दीर्घकालीन लाभ
Equity STCG|इक्विटी अल्पकालीन लाभ
Salaried / Pensioner|वेतनभोगी / पेंशनभोगी
Self-Employed / Business|स्वरोज़गार / व्यवसाय
Self-Employed|स्वरोज़गार
Income Tax|आयकर
Annual Interest APR|वार्षिक ब्याज APR
Rate per sq.ft.|प्रति वर्ग फुट दर
Built-Up Area|निर्मित क्षेत्रफल
Rent - 10% Basic|किराया - मूल वेतन का 10%
Home Affordability|घर खरीदने की क्षमता
Credit Health Score|क्रेडिट स्वास्थ्य स्कोर
Oldest Account Age|सबसे पुराने खाते की आयु
On-Time History Weight|समय पर भुगतान का महत्व
Late Payments|विलंबित भुगतान
Essential Monthly Expenses|आवश्यक मासिक खर्च
Emergency Fund|आपातकालीन निधि
Monthly Cash Inflow|मासिक नकदी आवक
Monthly Cash Outflow|मासिक नकदी जावक
Net Monthly Cash Flow|शुद्ध मासिक नकदी प्रवाह
Fixed Base Pay|निश्चित मूल वेतन
Cost of Goods Sold|बेचे गए माल की लागत
Variable Cost / Unit|प्रति इकाई परिवर्ती लागत
Selling Price / Unit|प्रति इकाई बिक्री मूल्य
Contribution / Unit|प्रति इकाई योगदान
Profit / Unit|प्रति इकाई लाभ
Cost Multiplier|लागत गुणक
Break-Even|लागत-वसूली
Net Rental Yield|शुद्ध किराया प्रतिफल
Gross Yield|सकल प्रतिफल
Annual Rental Value|वार्षिक किराया मूल्य
Annual Maintenance & Tax|वार्षिक रखरखाव और कर
One-Time Part Payment|एकमुश्त आंशिक भुगतान
One-Time Setup / Equipment|एकमुश्त स्थापना / उपकरण
Runway Months Buffer|संचालन के लिए आरक्षित महीने
Operating Runway|संचालन हेतु आरक्षित राशि
One-Time Costs|एकमुश्त लागत
Licenses / Branding / Tech|लाइसेंस / ब्रांडिंग / तकनीक
Combined Household Income|संयुक्त घरेलू आय
Rent / EMI / Bills / School|किराया / EMI / बिल / स्कूल
Groceries / Travel / Misc|किराना / यात्रा / विविध
Flights / Train / Fuel|विमान / ट्रेन / ईंधन
Hotel / Stay Total|होटल / ठहरने का कुल खर्च
Food & Local Activities|भोजन और स्थानीय गतिविधियाँ
Contingency Buffer|आकस्मिक खर्च की राशि
Target / Exit Price|लक्ष्य / बिक्री मूल्य
Buy Price / Share|प्रति शेयर खरीद मूल्य
Sell Price / Share|प्रति शेयर बिक्री मूल्य
Annual Dividend / Share|प्रति शेयर वार्षिक लाभांश
Shares Held|शेयरों की संख्या
Number of Shares|शेयरों की संख्या
Credit Card Dues|क्रेडिट कार्ड बकाया
Unpaid Card Balance|बकाया कार्ड राशि
Card Utilization|कार्ड उपयोग
Avg Buy Price|औसत खरीद मूल्य
Avg Order Value|औसत ऑर्डर मूल्य
Orders / Customers per Month|प्रति माह ऑर्डर / ग्राहक
Age As On Date|इस तारीख को आयु
Date of Birth|जन्म तिथि
Age Group|आयु वर्ग
Obtained / Part Value|प्राप्त / आंशिक मान
Total / Base Value|कुल / आधार मान
Of Number|दी गई संख्या
X is what % of Y?|X, Y का कितना प्रतिशत है?
P% of N|N का P%
% Change|प्रतिशत परिवर्तन
20% (No PAN)|20% (PAN नहीं)
Contractor Ind.|व्यक्तिगत ठेकेदार
Contractor Co.|कंपनी ठेकेदार
Prof. Fees / Interest|पेशेवर शुल्क / ब्याज
Commission/Rent|कमीशन / किराया
12% on Full Basic|पूरे मूल वेतन का 12%
Capped at ₹15,000 Basic|मूल वेतन ₹15,000 तक
Salaried?|वेतनभोगी?
Yes|हाँ
No|नहीं
Below 60|60 से कम
Senior|वरिष्ठ
Metro|महानगर
Non-Metro|गैर-महानगर
Add GST|GST जोड़ें
Remove GST|GST घटाएँ
Inclusive|सहित
Exclusive|रहित
Excl.|रहित
incl.|सहित
GST-Inclusive Price|GST सहित मूल्य
Base Price|आधार मूल्य
GST Extracted|निकाला गया GST
GST Added|जोड़ा गया GST
GST Rate|GST दर
TDS Already Deducted|पहले से काटा गया TDS
TDS Deducted|काटा गया TDS
TDS Rate|TDS दर
80C Investments|80C निवेश
80D Health Insurance|80D स्वास्थ्य बीमा
Your Tax Slab|आपकी कर श्रेणी
Old Regime Deductions|पुरानी व्यवस्था की कटौतियाँ
Gross P&L|सकल लाभ / हानि
Gross Profit|सकल लाभ
Net Profit|शुद्ध लाभ
Profit Margin|लाभ मार्जिन
Gross Bonus|सकल बोनस
Net Margin|शुद्ध मार्जिन
Markup|लागत पर लाभ प्रतिशत
Annualized|वार्षिकीकृत
Est.|अनुमानित
Estimated|अनुमानित
Illustrative|उदाहरणात्मक
Annual|वार्षिक
Yearly|वार्षिक
Monthly|मासिक
Quarterly|तिमाही
Half-Yearly|अर्धवार्षिक
Years|वर्ष
Year|वर्ष
yrs|वर्ष
Months|महीने
months|महीने
mo|माह
days|दिन
Age|आयु
Retirement|सेवानिवृत्ति
Retire|सेवानिवृत्ति
Current|वर्तमान
Original|मूल
Remaining|शेष
Existing|मौजूदा
Expected|अपेक्षित
Future|भविष्य
Today|आज
Total|कुल
Initial|प्रारंभिक
Final|अंतिम
Net|शुद्ध
Gross|सकल
New|नया
Old|पुराना
All-In Cost|समस्त लागत
All|सभी
Your|आपका
Amount|राशि
Value|मूल्य
Rate|दर
Interest|ब्याज
Return|प्रतिफल
Returns|प्रतिफल
Gain|लाभ
Gains|लाभ
Profit|लाभ
Loss|हानि
Investment|निवेश
Investments|निवेश
Invested|निवेशित
Capital|पूंजी
Corpus|कोष
Deposit|जमा
Deposited|जमा
Principal|मूलधन
Payment|भुगतान
Payments|भुगतान
Repayment|चुकौती
Repaid|चुकाया
Payable|देय
Paid|भुगतान किया
Received|प्राप्त
Salary|वेतन
Basic|मूल
Bonus|बोनस
Variable|परिवर्ती
Allowance|भत्ता
Allowances|भत्ते
Contribution|योगदान
Deduction|कटौती
Deductions|कटौतियाँ
Tax|कर
Taxes|कर
Cess|उपकर
Exemption|छूट
Eligible|पात्र
Eligibility|पात्रता
Annuity|वार्षिकी
Pension|पेंशन
Payout|भुगतान
Withdrawal|निकासी
Compounding|चक्रवृद्धि
Simple|साधारण
Effective|प्रभावी
Wealth|संपत्ति
Multiple|गुना
Step-Up|वार्षिक बढ़ोतरी
Lumpsum|एकमुश्त
Lump Sum|एकमुश्त
Loan|ऋण
Debt|कर्ज़
Balance|शेष राशि
Tenure|अवधि
Duration|अवधि
Time Horizon|समय अवधि
Time Period|समय अवधि
Time|समय
Share|हिस्सा
Shares|शेयर
Buy|खरीद
Sell|बिक्री
Selling|बिक्री
Purchase|खरीद
Sale|बिक्री
Target|लक्ष्य
Goal|लक्ष्य
Required|आवश्यक
Needed|आवश्यक
Affordability|वहन क्षमता
Affordable|वहनीय
Max|अधिकतम
max|अधिकतम
min|न्यूनतम
Min|न्यूनतम
Savings|बचत
Saved|बचत
Ready|तैयार
Already|पहले से
So Far|अब तक
Spent|खर्च
Expense|खर्च
Expenses|खर्च
Income|आय
Revenue|राजस्व
Cost|लागत
Price|मूल्य
Fixed|निश्चित
Buffer|अतिरिक्त राशि
Approvals|स्वीकृतियाँ
Materials|सामग्री
Labour|श्रम
Construction|निर्माण
Property|संपत्ति
Assets|संपत्तियाँ
Liabilities|देनदारियाँ
Rent|किराया
Rental|किराया
Maintenance|रखरखाव
Municipal|नगरपालिका
Registration|पंजीकरण
Stamp Duty|स्टाम्प शुल्क
Business|व्यवसाय
Project|परियोजना
Ad|विज्ञापन
Commission|कमीशन
Cash|नकद
Bank|बैंक
Gold|सोना
Stocks|शेयर
Personal|व्यक्तिगत
Car|कार
Bike|बाइक
Home|घर
Household|घरेलू
Family|परिवार
Budget|बजट
Travel|यात्रा
Trip|यात्रा
Surplus|अधिशेष
Deficit|घाटा
Financial|वित्तीय
Health|स्वास्थ्य
Score|स्कोर
Range|सीमा
Ratio|अनुपात
Utilization|उपयोग
History|इतिहास
Weight|महत्व
Moderate|मध्यम
High Risk|उच्च जोखिम
Healthy|संतुलित
Excellent|उत्कृष्ट
Good|अच्छा
Fair|सामान्य
Needs Improvement|सुधार आवश्यक
Needs Focus|ध्यान आवश्यक
Strong|मजबूत
Average|औसत
Status|स्थिति
Base|आधार
Multiplier|गुणक
Difference|अंतर
Inflation-Adjusted|महंगाई समायोजित
Inflation|महंगाई
Yield|प्रतिफल
Dividend|लाभांश
Brokerage|दलाली
Quantity|मात्रा
Product|उत्पाद
Orders|ऑर्डर
Customers|ग्राहक
Service|सेवा
Wage Cap|वेतन सीमा
City Type|शहर का प्रकार
Holding Type|धारण का प्रकार
Gain Type|लाभ का प्रकार
Employment Type|रोज़गार का प्रकार
Calculation Mode|गणना का प्रकार
Mode|प्रकार
Type|प्रकार
Percent|प्रतिशत
Percentage|प्रतिशत
Rec.|अनु.
rec.|अनु.
Full|पूरा
Standard|मानक
Std Ded|मानक कटौती
Premium|प्रीमियम
Capped|सीमित
Group|वर्ग
Number|संख्या
Date|तारीख
Down Payment|अग्रिम भुगतान
Extra|अतिरिक्त
One-Time|एकमुश्त
First|प्रथम
Month|माह
Increase|वृद्धि
Hike|वृद्धि
Increment|वृद्धि
Decrease|कमी
Drop|कमी
Free|मुक्त
Clear|चुकाना
Gap|अंतर
Setup|स्थापना
Runway|संचालन अवधि
Needs|आवश्यकताएँ
Wants|इच्छाएँ
Lifestyle|जीवनशैली
Bills|बिल
Food|भोजन
Emergency|आपातकाल
Exact|सटीक
Simple Interest|साधारण ब्याज
Doubles In|दोगुना होने का समय
Doubled|दोगुनी
Absolute|कुल
Assumed|मान्य
Earned|अर्जित
Spent|व्यय
Spent|व्यय
Cap|सीमा
Saved|बचाया
Used|प्रयुक्त
Kept|शेष
Spent|व्यय
Return on Investment|निवेश प्रतिफल
Recommended|उदाहरणात्मक
Under|से कम
Above|से अधिक
Below|से कम
Higher|अधिक
Smaller|छोटा
Larger|बड़ा
First|पहला
Second|दूसरा
Years Ahead|आने वाले वर्ष
Years Invested|निवेश के वर्ष
Years Remaining|शेष वर्ष
Years to Goal|लक्ष्य तक वर्ष
Years to Retire|सेवानिवृत्ति तक वर्ष
Years in Retirement|सेवानिवृत्ति के वर्ष
Your Net Worth|आपकी शुद्ध संपत्ति
Net Worth|शुद्ध संपत्ति
Financial Health|वित्तीय स्थिति
Paid Off|चुकाया गया
Never Paid Off|चुकौती संभव नहीं
Payment Too Low|भुगतान बहुत कम
Pay More|भुगतान बढ़ाएँ
Increase Payment|भुगतान बढ़ाएँ
Increase EMI|EMI बढ़ाएँ
Raise Budget|बजट बढ़ाएँ
Too Low|बहुत कम
Select Dates|तारीखें चुनें
Invalid Dates|अमान्य तारीखें
Invalid input|अमान्य मान
No Break-Even|लागत-वसूली संभव नहीं
units|इकाइयाँ
each|प्रत्येक
p.a.|वार्षिक
per annum|वार्षिक
sq.ft.|वर्ग फुट
for|के लिए
on|पर
per|प्रति
to|तक
at|पर
of|का
and|और
with|सहित
after|के बाद
before|से पहले
in|में
over|के दौरान
by|तक
By|तक
cum.|संचयी
vs|बनाम
`.trim().split('\n').filter(s=>s.includes('|')).map(s=>s.split('|'));
 const map=new Map(pairs);
 const escape=s=>s.replace(/[.*+?^$\x7B\x7D()|[\]\\]/g,'\\$&');
 const re=new RegExp('(^|[^A-Za-z])('+[...map.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|')+')(?=$|[^A-Za-z])','gi');
 const lower=new Map([...map].map(([k,v])=>[k.toLowerCase(),v]));
 function label(s){return String(s).replace(re,(_,pre,v)=>pre+lower.get(v.toLowerCase()));}
 function resultText(s){return label(s).replace(/(\d+)y\s+(\d+)m\s+(\d+)d/g,'$1 वर्ष $2 माह $3 दिन');}
 const categoryNotes={
  invest:['Projection only; returns may be positive or negative, and fees and taxes are not included unless entered.','यह केवल अनुमान है; प्रतिफल लाभ या हानि हो सकता है। दर्ज न होने पर शुल्क और कर शामिल नहीं हैं।'],
  loan:['Illustrative reducing-balance loan estimate; actual lender schedules, fees and payment dates may differ.','यह घटती शेष राशि पर ऋण का अनुमान है; बैंक का भुगतान क्रम, शुल्क और तारीखें अलग हो सकती हैं।'],
  bank:['Illustrative calculation using the selected deposit amount, term and rate. Verify scheme rules and future rates.','चुनी गई जमा राशि, अवधि और ब्याज दर पर आधारित अनुमान। योजना के नियम और भविष्य की दरें जाँचें।'],
  salary:['Estimate of the entered salary components only. Payroll and tax rules can change; verify with your employer.','दर्ज वेतन घटकों का अनुमान। पेरोल और कर नियम बदल सकते हैं; नियोक्ता से पुष्टि करें।'],
  tax:['Illustrative tax calculation for stated assumptions; it is not a filing calculation. Verify eligibility, exemptions and current rules.','बताई गई मान्यताओं पर कर का उदाहरणात्मक अनुमान है, रिटर्न की गणना नहीं। पात्रता, छूट और वर्तमान नियम जाँचें।'],
  retire:['Illustrative planning scenario. Rates and withdrawals are assumptions, not guaranteed income.','योजना का उदाहरणात्मक अनुमान है। प्रतिफल और निकासी मान्यताएँ हैं, गारंटीकृत आय नहीं।'],
  credit:['Educational estimate; actual account statements, fees and eligibility can differ.','शैक्षिक अनुमान; वास्तविक खाते का विवरण, शुल्क और पात्रता अलग हो सकती है।'],
  biz:['Estimate based on your entered business figures; additional costs and taxes are excluded unless entered.','दर्ज व्यावसायिक आँकड़ों पर आधारित अनुमान; दर्ज न होने पर अतिरिक्त खर्च और कर शामिल नहीं।'],
  prop:['Use the entered property amounts and rates; verify the local actual charges separately.','दर्ज संपत्ति राशि और दरों का उपयोग करें; वास्तविक स्थानीय शुल्क अलग से सत्यापित करें।'],
  plan:['Planning estimate based on the amounts entered; adjust assumptions to your situation.','दर्ज राशियों पर योजना का अनुमान; अपनी परिस्थिति के अनुसार मान्यताएँ बदलें।']
 };
 const noteOverrides={
  sip:['Monthly contributions at the beginning of each month, compounded using the entered nominal annual rate divided by 12.','हर माह के आरंभ में निवेश; दर्ज वार्षिक दर को 12 से भाग देकर मासिक चक्रवृद्धि।'],
  'credit-score':['A custom educational heuristic, not an official credit bureau score or eligibility decision.','यह एक शैक्षिक अनुमान है, आधिकारिक क्रेडिट ब्यूरो स्कोर या पात्रता निर्णय नहीं।'],
  'financial-health':['Custom planning score, not professional advice or an eligibility decision.','यह योजना के लिए बनाया गया स्कोर है, पेशेवर सलाह या पात्रता निर्णय नहीं।'],
  'debt-snowball':['Approximation combining both balances at an assumed 14% annual rate; actual snowball schedules need individual APRs and minimum payments.','दोनों ऋणों को 14% की मान्य वार्षिक दर पर मिलाकर अनुमान। वास्तविक क्रम के लिए दोनों की अलग दर और न्यूनतम भुगतान चाहिए।'],
  'retirement-age':['Assumes 11% nominal annual growth and beginning-of-month contributions; horizon limited to 50 years.','11% मान्य वार्षिक वृद्धि और माह के आरंभ में निवेश; अधिकतम अवधि 50 वर्ष।'],
  'retirement':['Uses a 25× annual expense target and an assumed 11% return for the SIP illustration.','वार्षिक खर्च का 25 गुना लक्ष्य और SIP उदाहरण के लिए 11% मान्य प्रतिफल।'],
  'nps-pension':['Illustrative 40% annuity allocation and 6% annuity payout; actual exit rules and annuity vary.','40% वार्षिकी आवंटन और 6% भुगतान का उदाहरण; वास्तविक निकासी नियम और वार्षिकी अलग हो सकते हैं।'],
  'nps':['Illustration using entered annuity share and assumed 6% annual payout. Actual exit rules and pension vary.','दर्ज वार्षिकी हिस्से और 6% मान्य वार्षिक भुगतान पर उदाहरण। वास्तविक नियम और पेंशन अलग हो सकते हैं।'],
  'loan-eligibility':['Assumes total monthly instalments capped at 50% of net income, not a lender approval decision.','मासिक शुद्ध आय का 50% कुल किस्तों की मान्य सीमा है; यह ऋणदाता का अनुमोदन नहीं।'],
  'home-affordability':['Assumes a monthly EMI equal to 45% of net income and excludes transaction fees.','मासिक शुद्ध आय का 45% EMI मानकर अनुमान; लेनदेन शुल्क शामिल नहीं।'],
  'credit-card-interest':['Interest only on a declining balance; excludes taxes, fees and new spending.','घटती शेष राशि पर केवल ब्याज; कर, शुल्क और नई खरीद शामिल नहीं।'],
  'retirement-corpus':['Present value of fixed end-of-month withdrawals at the entered real return; not a guarantee.','दर्ज वास्तविक प्रतिफल पर माह के अंत में निश्चित निकासी का वर्तमान मूल्य; गारंटी नहीं।'],
  'xirr':['Approximate annualized internal return for equally spaced beginning-of-month contributions; not a dated-cash-flow XIRR.','समान अंतराल पर माह के आरंभ में निवेश की अनुमानित वार्षिक आंतरिक प्रतिफल दर; तारीख आधारित XIRR नहीं।'],
  'advance-tax':['Illustrative cumulative instalments; verify the applicable deadline, threshold and statutory exceptions.','संचयी किस्तों का उदाहरण; लागू समय सीमा, सीमा राशि और वैधानिक अपवाद जाँचें।'],
  'gratuity':['Illustrative 15/26 formula, before applicable caps and eligibility rules; confirm actual entitlement with employer and current law.','लागू सीमा और पात्रता नियमों से पहले 15/26 सूत्र का अनुमान; वास्तविक पात्रता नियोक्ता और वर्तमान कानून से जाँचें।'],
  'compound-interest':['Compounds at the selected frequency with a constant rate; returns may be negative.','चुनी गई आवृत्ति और स्थिर दर पर चक्रवृद्धि; प्रतिफल ऋणात्मक हो सकता है।'],
  age:['Calendar months use the last valid day of shorter months; verify the exact rule in the relevant exam notice.','छोटे महीने में अंतिम वैध दिन लिया जाता है; संबंधित परीक्षा सूचना में नियम जाँचें।'],
  percentage:['Part ÷ base × 100; percentage of a number and change from base. Base must not be zero.','भाग ÷ आधार × 100; संख्या का प्रतिशत और आधार से परिवर्तन। आधार शून्य नहीं होना चाहिए।'],
  'simple-interest':['Principal × annual rate × years ÷ 100, without compounding.','मूलधन × वार्षिक दर × वर्ष ÷ 100, चक्रवृद्धि के बिना।'],
  'income-tax':['Resident individual, tax year 2026–27, normal-rate income only. Special-rate income and individual credits are excluded.','निवासी व्यक्ति, कर वर्ष 2026–27, केवल सामान्य दर वाली आय। विशेष दर आय और व्यक्तिगत कर क्रेडिट शामिल नहीं।'],
  'old-tax-regime':['Resident individual, tax year 2026–27, normal-rate income only; verify deductions and eligibility.','निवासी व्यक्ति, कर वर्ष 2026–27, सामान्य दर वाली आय। कटौतियों और पात्रता की पुष्टि करें।'],
  'new-tax-regime':['Resident individual, tax year 2026–27, normal-rate income only; includes applicable rebate and surcharge relief.','निवासी व्यक्ति, कर वर्ष 2026–27, सामान्य दर वाली आय। लागू छूट और अधिभार राहत शामिल है।'],
  'old-vs-new-tax':['Illustrative comparison for a resident salaried individual under normal-rate income assumptions.','सामान्य दर वाली आय मानकर निवासी वेतनभोगी व्यक्ति का उदाहरणात्मक तुलना।'],
  'tax-saving':['Marginal-rate estimate on entered eligible deductions; not an entitlement determination.','दर्ज पात्र कटौतियों पर सीमांत दर का अनुमान; पात्रता का निर्णय नहीं।'],
  'capital-gains':['Illustrative listed-equity tax: entered gain, modeled annual exemption and cess; excludes other gains, surcharge and losses set-off.','सूचीबद्ध इक्विटी कर का उदाहरण: दर्ज लाभ, वार्षिक छूट और उपकर; अन्य लाभ, अधिभार और हानि समायोजन शामिल नहीं।'],
  'capital-gains-tax':['Illustrative listed-equity gain tax, excluding surcharge, other gains and losses set-off.','सूचीबद्ध इक्विटी लाभ कर का उदाहरण; अधिभार, अन्य लाभ और हानि समायोजन शामिल नहीं।'],
  ltcg:['Listed equity illustration with modeled annual exemption; excludes surcharge and other gains/losses.','सूचीबद्ध इक्विटी का उदाहरण, मान्य वार्षिक छूट सहित; अधिभार और अन्य लाभ/हानि शामिल नहीं।'],
  stcg:['Listed equity illustration, excluding surcharge, other gains and losses set-off.','सूचीबद्ध इक्विटी का उदाहरण; अधिभार, अन्य लाभ और हानि समायोजन शामिल नहीं।'],
  'kvp':['At the entered annual compounded rate, estimated mathematical time to double. Actual scheme maturity follows issue terms.','दर्ज वार्षिक चक्रवृद्धि दर पर राशि दोगुनी होने का गणितीय अनुमान। वास्तविक योजना अवधि जारी करने की शर्तों पर निर्भर है।'],
  'gst':['Illustrates total tax and equal CGST/SGST split for intra-state supply; use total GST for IGST. Verify applicable rate.','राज्य के भीतर आपूर्ति हेतु कुल कर और समान CGST/SGST विभाजन; IGST के लिए कुल GST। लागू दर जाँचें।']
 };
 function notes(t){return noteOverrides[t.id]||categoryNotes[t.cat];}
 return {label,resultText,notes};
});
