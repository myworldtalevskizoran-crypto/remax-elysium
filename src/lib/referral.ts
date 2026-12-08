const origins:Record<string,string>={
  'chatgpt.com':'chatgpt','chat.openai.com':'chatgpt','claude.ai':'claude','perplexity.ai':'perplexity','gemini.google.com':'gemini',
  'copilot.microsoft.com':'copilot','grok.com':'grok','manus.im':'manus','kimi.com':'kimi','bing.com':'bing','facebook.com':'facebook',
};
export const channels=['organic-search','ai-referral','social','paid','other'] as const;
const googleHosts=new Set(['google.com','google.com.mt','google.co.uk','google.de','google.it','google.fr','google.se','google.ae']);
function source(value:string){
  const host=value.toLowerCase().trim().replace(/^www\./,'');
  if(googleHosts.has(host)||host==='google')return 'google';
  return origins[host]??(Object.values(origins).includes(host)?host:'');
}
export function referral(query:string,referrer:string){
  const params=new URLSearchParams(query);
  let host='';
  try{host=new URL(referrer).hostname;}catch{}
  const tagged=source(params.get('utm_source')??'');
  const referring=source(host), label=tagged||referring;
  if(!label)return null;
  const medium=params.get('utm_medium')?.toLowerCase();
  const paid=['gclid','msclkid','gbraid','wbraid'].some(k=>params.has(k))||['cpc','paid','ppc','paidsearch','paid-social','paid_social'].includes(medium??'');
  const search=label==='google'||label==='bing';
  const channel=paid?'paid':search?(medium==='organic'||(!medium&&referring===label)?'organic-search':'other'):label==='facebook'?'social':'ai-referral';
  return {source:label,channel};
}
