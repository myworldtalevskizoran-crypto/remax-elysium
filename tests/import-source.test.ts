import {expect,it} from 'vitest';
import {reference,extract} from '../supabase/functions/property-import-worker/source';
const ref='240011172-1560';

it('resolves a reference and both public RE/MAX Malta URL formats to the same catalog key',()=>{
  expect(reference(ref)).toBe(ref);
  expect(reference('https://remax-malta.com/'+ref)).toBe(ref);
  expect(reference('https://remax-malta.com/listings/for-rent/apartment/sliema/'+ref)).toBe(ref);
  expect(()=>reference('https://example.org/'+ref)).toThrow();
});

it('uses source gallery order and leaves unspecified price, area and availability empty',()=>{
  const media='https://jade.uptech.mt/Image/Download/RemaxMalta/Fusion/Listings/HiRes/';
  const photos=[media+'B.jpg',media+'A.jpg'];
  const source={'@type':'RealEstateListing',name:'Apartment',mainEntity:{identifier:{value:ref}},description:'Original description'};
  const html='<script type="application/ld+json">'+JSON.stringify(source)+'</script>'
    +"<button class='listing-action--gallery' onclick='openFancybox("+JSON.stringify(photos)+", 0)'></button>";
  expect(extract(html,ref)).toMatchObject({reference:ref,description:'Original description',photos,price:null,total_area:null,status:null});
});
