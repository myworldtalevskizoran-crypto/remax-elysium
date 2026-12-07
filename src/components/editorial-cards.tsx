import Image from 'next/image';
import Link from 'next/link';
import {residencyGuide} from '@/lib/residency-guide';

const topics=[
  {title:'Buying a home in Malta',summary:'From choosing a notary to getting the keys.',href:'/guides/buying-property-in-malta',image:'https://upload.wikimedia.org/wikipedia/commons/5/59/Valletta_Street.jpg',alt:'Maltese balconies overlooking a Valletta street',links:[['First-time buyers','/guides/first-time-buyer-deposit'],['Study the market','/guides/understanding-malta-property-statistics']]},
  {title:'Moving to the islands',summary:'Check your right to buy and plan the practical side of your move.',href:'/guides/international-buyers-aip',image:'/images/valletta-800.webp',alt:'Valletta overlooking Marsamxett Harbour',links:[['Renting a home','/guides/renting-a-home-in-malta'],['Explore locations','/locations']]},
  {title:'For owners and investors',summary:'Prepare your property, discuss a valuation or plan your next acquisition.',href:'/contact?intent=valuation',image:'https://upload.wikimedia.org/wikipedia/commons/1/1e/Streets_of_Mdina_1.jpg',alt:'Limestone façades along a street in Mdina',links:[['List your property with us','/contact?intent=sell'],['Commercial property','/properties?collection=commercial'],['Careers at RE/MAX Elysium','/careers']]},
  {title:residencyGuide.title,summary:residencyGuide.intro,href:residencyGuide.path,image:residencyGuide.image,alt:residencyGuide.alt,width:residencyGuide.width,height:residencyGuide.height,links:[['Read the residency guide',residencyGuide.path]]},
];
export function EditorialCards() {
  return <section className="container editorial">
    <div className="section-heading"><h2>Property guides &amp; island life</h2><Link className="text-link" href="/guides">All guides</Link></div>
    <div className="editorial-grid">{topics.map(topic => <article key={topic.title}>
      <Link href={topic.href} className="editorial-cover" style={topic.width && topic.height ? {aspectRatio:topic.width/topic.height} : undefined}>
        <Image sizes="(max-width:700px) 94vw, 30vw" width={topic.width ?? 640} height={topic.height ?? 420}
          loading="lazy" decoding="async" src={topic.image} alt={topic.alt}/>
      </Link>
      <h3><Link href={topic.href}>{topic.title}</Link></h3><p>{topic.summary}</p>
      <ul>{topic.links.map(([label,path]) => <li key={path}><Link className="text-link" href={path}>{label}</Link></li>)}</ul>
    </article>)}</div>
  </section>;
}
