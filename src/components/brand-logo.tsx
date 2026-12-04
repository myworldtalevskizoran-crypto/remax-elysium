import Image from 'next/image';

export function BrandLogo({footer=false}:{footer?:boolean}){
  return <Image className="official-logo" src="/brand/35850.png" alt="RE/MAX Elysium"
    width={1920} height={875} priority={!footer} unoptimized/>;
}
