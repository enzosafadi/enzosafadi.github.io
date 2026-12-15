// Business Intelligence Scanner V2: pure scoring, no network or personal data.
export const VERSION = '2.1';
export const QUESTIONS = [
['industry','What industry does your company operate in?',['Manufacturing','Distribution / logistics','Retail','Real estate','Financial services','Professional services','Healthcare','Other']],
['size','How many employees does your company have?',['1–9','10–49','50–249','250+']],
['departments','Which department most needs improvement?',['Operations','Finance','Sales / service','IT / data','Supply chain','HR','Other']],
['objective','What is your primary business objective?',['Reduce costs','Increase revenue','Reduce risk','Improve decisions','Save employee time','Improve customer experience']],
['process','Are core workflows documented and standardized?',['Not in place','Partly','Established']],
['bottlenecks','How frequently do operational bottlenecks occur?',['Often','Sometimes','Rarely']],
['manual','How much employee time goes to repetitive tasks?',['More than 30%','10–30%','Less than 10%']],
['errors','How frequently do errors require manual correction?',['Often','Sometimes','Rarely']],
['losses','Can management measure operational losses?',['No','Partly','Yes']],
['systems','Which business systems do you primarily use?',['ERP','CRM','Spreadsheets','Multiple platforms','Paper / manual','Other']],
['integration','Do existing systems exchange information effectively?',['No','Partly','Yes']],
['quality','How reliable and complete is your business data?',['Poor','Mixed','Reliable']],
['duplicates','How frequently do you encounter inconsistent or duplicate data?',['Often','Sometimes','Rarely']],
['visibility','Can management access reliable, timely performance indicators?',['No','Partly','Yes']],
['motivation','What would most motivate your company to adopt AI?',['Cost reduction','Revenue growth','Faster decisions','Risk reduction','Workload reduction','Customer experience','No current need']],
['tasks','Which task would you most like AI to perform?',['Document processing','Reporting','Customer support','Workflow execution','Forecasting','Data verification','Other','None']],
['target','Which applications would you most like AI to integrate with?',['ERP','CRM','Email / documents','Spreadsheets','Custom applications','Multiple systems','None']],
['forecast','Would intelligent forecasting improve your decisions?',['No','Possibly','Yes']],
['documents','Would automated document processing reduce your workload?',['No','Possibly','Yes']],
['monitoring','Would continuous monitoring and anomaly detection benefit operations?',['No','Possibly','Yes']],
['agents','Would AI agents executing workflows with human approval benefit you?',['No','Possibly','Yes']],
['adoption','Does your company currently use AI solutions?',['No','Piloting','In regular use']],
['barrier','What is your main obstacle to AI adoption?',['Cost','Data quality','Security / privacy','Skills','Integration complexity','Unclear ROI','No obstacle','Not interested']],
['history','Is historical business data accessible for analysis?',['No','Partly','Yes']],
['security','Are sensitive data and system permissions properly controlled?',['No','Partly','Yes']],
['staff','Are employees prepared to adopt new technology?',['No','Partly','Yes']],
['age','How long has your company been operating?',['Less than 2 years','2–5 years','6–10 years','11–20 years','More than 20 years']],
['outcome','What measurable result would justify investing in AI?',['Hours saved','Cost reduction','Revenue increase','Fewer errors','Lower risk','Faster decisions','Not sure']],
['budget','What is your anticipated implementation budget (CAD)?',['Under $2,500','$2,500–$10,000','$10,000–$50,000','Over $50,000','Undecided','Prefer not to say']],
['timeline','When would you like to implement a solution?',['Within 30 days','1–3 months','3–6 months','Later','Exploring only','Prefer not to say']]
].map(([id,prompt,options],i)=>({id,prompt,options,optional:i>=27}));
const maturity=['process','bottlenecks','manual','errors','losses','integration','quality','duplicates','visibility'];
const readiness=['quality','integration','history','security','staff'];
const opportunities=['forecast','documents','monitoring','agents'];
function average(a,keys){const values=keys.map(k=>a[k]).filter(Number.isInteger);return values.length?Math.round(50*values.reduce((s,v)=>s+v,0)/values.length):null;}
export function assess(a){
 if(!a||typeof a!=='object')throw Error('Answers required');
 for(const q of QUESTIONS){const v=a[q.id];if(q.optional&&v==null)continue;if(!Number.isInteger(v)||v<0||v>=q.options.length)throw Error('Invalid answer: '+q.id);}
 const businessMaturity=average(a,maturity),aiReadiness=average(a,readiness),aiOpportunity=average(a,opportunities);
 const recommendations=[];
 if(a.quality<2||a.duplicates<2||a.history<2||a.tasks===5)recommendations.push('Data verification and preparation (VERIDADE — planned solution)');
 if(a.security<2)recommendations.push('Review permissions, privacy and human approval before AI deployment');
 if(a.integration<2||a.target<6)recommendations.push('ERP / CRM and application integration discovery');
 if(a.forecast>0||a.tasks===4)recommendations.push('Forecasting and predictive analytics');
 if(a.documents>0||a.tasks===0)recommendations.push('Document processing automation');
 if(a.monitoring>0)recommendations.push('Operational monitoring and anomaly detection');
 if(a.agents>0||a.tasks===3)recommendations.push('Human-approved workflow automation');
 if(a.manual<2||a.errors<2)recommendations.push('Process improvement and repetitive-task analysis');
 if(a.tasks===1)recommendations.push('Reporting and decision intelligence');
 if(a.tasks===2)recommendations.push('Customer support workflow discovery');
 return {version:VERSION,businessMaturity,aiReadiness,aiOpportunity,recommendations:[...new Set(recommendations)],deploymentGate:a.security<2||a.quality<2||a.history<2?'Validate foundations first':'Evaluate a controlled pilot',answers:Object.fromEntries(QUESTIONS.map(q=>[q.id,a[q.id]==null?null:q.options[a[q.id]]]))};
}
