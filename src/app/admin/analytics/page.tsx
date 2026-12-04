import {requireAdmin} from '@/lib/auth';
export const dynamic='force-dynamic';
export const metadata={title:'Property analytics',robots:{index:false,follow:false}};
const aiSources=['chatgpt','claude','perplexity','gemini','copilot','grok','manus','kimi'];
export default async function Analytics(){
 const {db}=await requireAdmin();
 const since=new Date(Date.now()-30*86400000).toISOString();
 const [{data,error},...counts]=await Promise.all([
   db.rpc('listing_analytics'),
   ...aiSources.map(source=>db.from('enquiries').select('id',{count:'exact',head:true}).eq('source','website-contact').eq('lead_details->>source',source).gte('created_at',since))
 ]);
 const failed=counts.some(row=>row.error);
 return <section className="container import-page"><h1>Property analytics</h1>
 <h2>AI-referred website enquiries — last 30 days</h2>
 <p>Recognized referral or UTM sources only. Unattributed visits and direct calls or WhatsApp messages are not included.</p>
 {failed?<p role="alert">Referral analytics could not be loaded.</p>:<><p>Total attributed AI enquiries: {counts.reduce((sum,row)=>sum+(row.count??0),0)}</p><div className="table-scroll"><table><thead><tr><th>Source</th><th>Enquiries</th></tr></thead><tbody>{aiSources.map((source,i)=><tr key={source}><td>{source}</td><td>{counts[i].count??0}</td></tr>)}</tbody></table></div></>}
 <h2>Listing performance</h2><p>Views and contact clicks count once per property, visitor and day.</p>
 {error?<p role="alert">Analytics could not be loaded.</p>:<div className="table-scroll"><table><thead><tr>{['Reference','Total views','7 days','30 days','WhatsApp','Calls','Enquiries'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{(data??[]).map((row:Record<string,string|number>)=><tr key={row.reference}>{['reference','total_views','week_views','month_views','whatsapp_clicks','phone_clicks','enquiries'].map(k=><td key={k}>{row[k]}</td>)}</tr>)}</tbody></table></div>}</section>;
}
