import type {Metadata} from 'next';
import {ReferralSource} from '@/components/referral-source';
import {Header} from '@/components/header';
import {FloatingContact} from '@/components/floating-contact';
import {whatsappUrl} from '@/lib/whatsapp';
import {Footer} from '@/components/footer';
import {siteUrl,indexingEnabled} from '@/lib/env';
import {getCompany} from '@/lib/settings';
import './globals.css';
export const metadata:Metadata={
  metadataBase:new URL(siteUrl()),title:{default:'Property for Sale & Rent in Malta | RE/MAX Elysium',template:'%s | RE/MAX Elysium'},
  description:'Explore property for sale and rent in Malta with RE/MAX Elysium, part of the RE/MAX Malta network. Apartments, houses and commercial property.',
  verification:{other:{'msvalidate.01':'672EF3E9F5E71BFFF6F041C1D2CA4EB3'}},
  robots:{index:indexingEnabled(),follow:indexingEnabled()},
  openGraph:{siteName:'RE/MAX Elysium',locale:'en_MT',type:'website',images:[{url:'/images/valletta-1600.webp',alt:'Valletta seen from Sliema, Malta'}]},
};
export default async function RootLayout({children}:{children:React.ReactNode}) {
  const c=await getCompany();
  const structured={'@context':'https://schema.org','@type':'RealEstateAgent','@id':siteUrl()+'/#agency',name:c.name,url:`https://${c.domain}`,email:c.email,hasMap:c.mapsUrl,contactPoint:[{'@type':'ContactPoint',contactType:'WhatsApp',url:whatsappUrl(c.whatsapp)}],telephone:c.phone,slogan:c.slogan,
    address:{'@type':'PostalAddress',addressLocality:c.officeLocality,addressCountry:'MT',...(c.address?{streetAddress:c.address}:{})},areaServed:{'@type':'Country',name:'Malta'},subjectOf:{'@type':'Article',url:'https://remax-malta.com/blog/remax-elysium-new-franchise-malta-2026',publisher:{'@type':'Organization',name:'RE/MAX Malta',url:'https://remax-malta.com/'}},logo:siteUrl()+'/brand/35850.png'};
  return <html lang="en"><body><ReferralSource/><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main">{children}</main><Footer/><FloatingContact href={whatsappUrl(c.whatsapp)}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@graph':[structured,{'@type':'WebSite','@id':siteUrl()+'/#website',url:siteUrl(),name:c.name,publisher:{'@id':siteUrl()+'/#agency'},inLanguage:'en'}]}).replace(/</g,'\\u003c')}}/></body></html>;
}
