import Link from 'next/link';
import Image from 'next/image';
import {guideDirectory} from '@/lib/guides';
export const metadata={title:'Malta property knowledge centre',description:'Guides for buyers, tenants and property investors in Malta, with links to official sources.',alternates:{canonical:'/guides'}};
export default function Guides() {
  return <section className="container import-page"><h1>Malta property knowledge centre</h1>
    <div className="guide-grid">{guideDirectory.map(guide => <Link key={guide.slug} href={'/guides/'+guide.slug}>
      {'image' in guide && <Image src={guide.image} width={guide.width} height={guide.height}
        sizes="(max-width:700px) 94vw, 33vw" alt={guide.alt} style={{width:'100%',height:'auto',marginBottom:12}}/>}
      <p className="eyebrow">{guide.category}</p><h2>{guide.title}</h2><p>{guide.intro}</p>
    </Link>)}</div>
  </section>;
}
