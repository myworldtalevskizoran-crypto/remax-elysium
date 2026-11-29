import Link from 'next/link';
export default function NotFound() {
  return <div className="container content-narrow"><p className="eyebrow">LET’S FIND YOUR WAY</p><h1>This page is<br/><em>out of view.</em></h1><p>The page may have moved or the property may no longer be published.</p><Link href="/properties" className="button primary" style={{marginTop:30}}>Explore properties</Link></div>;
}
