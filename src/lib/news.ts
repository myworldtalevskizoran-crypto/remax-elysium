export type NewsArticle = { slug:string; title:string; description:string; publishedAt:string; updatedAt:string; category:string; author:string; image:string; imageAlt:string; imageCredit:string; sources:{label:string;url:string}[]; sections:{heading:string;text:string}[]; published:boolean };
export const newsArticles:NewsArticle[] = [{
slug:'identita-malta-rental-agreement-verification',
title:'Identità Malta: Rental Agreement Verification and Residence Permits',
description:'What tenants and landlords should check when preparing accommodation documents for residence applications in Malta.',
publishedAt:'2026-12-13',updatedAt:'2026-12-13',category:'Malta Regulations',author:'RE/MAX Elysium',
image:'',imageAlt:'Identità Malta',imageCredit:'',
published:false,
sources:[{label:'Identità',url:'https://identita.gov.mt/'},{label:'Housing Authority',url:'https://housingauthority.gov.mt/'}],
sections:[{heading:'Preparing your accommodation documents',text:'Before submitting a residence application, check the current requirements with Identità and ensure your rental agreement and address details are accurate.'},{heading:'For tenants and landlords',text:'Keep your lease registration documentation available and contact the Housing Authority if you need help with registration records.'},{heading:'Finding accommodation in Malta',text:'RE/MAX Elysium can help you find rental accommodation. Residence permit decisions remain with the competent authorities.'}]
}];
export const publishedNews=()=>newsArticles.filter(a=>a.published&&a.image).sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
