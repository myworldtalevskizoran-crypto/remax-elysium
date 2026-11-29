import Link from 'next/link';
export const metadata={title:'About us',alternates:{canonical:'/about'}};
export default function About() {
  return <article className="container content-narrow"><p className="eyebrow">RE/MAX ELYSIUM · GŻIRA, MALTA</p><h1>The Art<br/>of <em>Living.</em></h1><p>Every property search begins with a life in mind. At RE/MAX Elysium, we take the time to understand yours.</p><h2>Rooted in Malta.</h2><p>From our Gżira office, we work with people looking to buy, rent, sell and let property in Malta. Our focus starts close to home, in Gżira, Sliema, Msida and Ta’ Xbiex, and follows your needs across the islands.</p><h2>A personal conversation.</h2><p>Tell us about your plans, your priorities and what makes a place feel right. We will discuss your requirements and confirm availability with you before arranging the next step.</p><Link href="/contact" className="button primary" style={{marginTop:35}}>Speak with our team</Link></article>;
}
