import {describe,it,expect} from 'vitest';
import {parseSearch,searchUrl,removeFilter} from '@/lib/search';
import {slugify,locations} from '@/lib/taxonomy';
import {whatsappUrl,propertyMessage} from '@/lib/whatsapp';
describe('Search and enquiry contracts',()=>{
  it('parses repeated selections and shareable search URLs',()=>{
    const r=parseSearch({location:['sliema','gzira'],minPrice:'1000',maxPrice:'2500',feature:['sea-view','lift']});
    expect(r.success).toBe(true);
    if(r.success)expect(r.data.location).toEqual(['sliema','gzira']);
    expect(searchUrl({location:['sliema','gzira']})).toBe('/properties?location=sliema&location=gzira');
  });
  it('rejects inverted budgets, non-finite numbers, invalid dates and malformed slugs',()=>{
    for(const p of [{minPrice:'2000',maxPrice:'1000'},{maxPrice:'Infinity'},{page:'0'},{availableBy:'2026-99-99'},{location:'x),or=true'}])expect(parseSearch(p).success).toBe(false);
  });
  it('does not turn an empty price field into a zero budget',()=>{
    const r=parseSearch({maxPrice:''});expect(r.success).toBe(true);
    if(r.success)expect(r.data.maxPrice).toBeUndefined();
  });
  it('removes one chip and resets pagination without discarding other filters',()=>{
    expect(removeFilter({location:['sliema','gzira'],page:'3',maxPrice:'2000'},'location','sliema')).toBe('/properties?location=gzira&maxPrice=2000');
  });
  it('preserves Maltese names and uses distinct, safe slugs',()=>{
    expect(locations.find(x=>x.slug==='gzira')?.name).toBe('Gżira');
    expect(slugify('Baħar iċ-Ċagħaq')).toBe('bahar-ic-caghaq');
    expect(new Set(locations.map(x=>x.slug)).size).toBe(85);
  });
  it('encodes a WhatsApp enquiry with reference, price and canonical property URL',()=>{
    const message=propertyMessage({title:'TEST ONLY',price:1800,transaction:'to-rent',reference:'TEST-1',url:'https://example.test/properties/test'});
    const url=new URL(whatsappUrl('+356 7775 6076',message));
    expect(url.pathname).toBe('/35677756076');
    expect(url.searchParams.get('text')).toContain('TEST-1');
    expect(url.searchParams.get('text')).toContain('€1,800 / month');
    expect(()=>whatsappUrl('123','x')).toThrow();
  });
});

import {telephone} from '@/lib/lead';
it('requires an international telephone number for website leads',()=>{
  expect(telephone.parse('+356 7760 1936')).toBe('+35677601936');
  for(const invalid of ['','77601936','+035677601936','+12','call me'])expect(telephone.safeParse(invalid).success).toBe(false);
});
