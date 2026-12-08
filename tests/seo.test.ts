import {describe,expect,it} from 'vitest';
import {eligibleLanding,landingPages,landingPath,matchesLanding,minimumListings,resolveLanding} from '../src/lib/collection-seo';
import {referral} from '../src/lib/referral';
import {guideDirectory,guides} from '../src/lib/guides';
import {locations} from '../src/lib/taxonomy';
describe('commercial search discovery',()=>{
  it('resolves every sitemap candidate to exactly one canonical search',()=>{
    expect(new Set(landingPages.map(landingPath)).size).toBe(landingPages.length);
    for(const page of landingPages){
      const params=Object.fromEntries(Object.entries(page.filters).reverse());
      expect(resolveLanding(params)).toMatchObject({page,clean:true,canonical:landingPath(page)});
      if(page.filters.location)expect(locations.some(l=>l.slug===page.filters.location)).toBe(true);
    }
  });
  it('keeps low-value facets usable without making them editorial pages',()=>{
    expect(resolveLanding({transaction:'to-rent',location:'il-kalkara',type:'apartment'}).page).toBeUndefined();
    for(const params of [{sort:'newest'},{view:'list'},{type:['apartment','villa']},{page:'01'},{page:'-1'},{minPrice:'1500'},{utm_source:'google'}])expect(resolveLanding(params).clean).toBe(false);
  });
  it('normalises pagination and preserves independent page URLs',()=>{
    expect(resolveLanding({page:'1',transaction:'to-rent'}).canonical).toBe('/properties?transaction=to-rent');
    expect(resolveLanding({page:'2',transaction:'to-rent'}).canonical).toBe('/properties?transaction=to-rent&page=2');
  });
  it('requires inventory that matches every filter',()=>{
    const page=resolveLanding({transaction:'to-rent',type:'apartment',feature:'pet-friendly'}).page!;
    const row={transaction:'to-rent',type_slug:'apartment',location_slug:'gzira',feature_slugs:['pet-friendly'],commercial:false,investment:false};
    expect(minimumListings(page)).toBe(2);
    expect(matchesLanding(row,page)).toBe(true);
    expect(matchesLanding({...row,feature_slugs:null},page)).toBe(false);
    expect(matchesLanding({...row,transaction:'for-sale'},page)).toBe(false);
  });
  it('requires a distinct inventory for a local apartment subset',()=>{
    const page=resolveLanding({transaction:'to-rent',location:'sliema',type:'apartment'}).page!;
    expect(eligibleLanding(page,3,3)).toBe(false);
    expect(eligibleLanding(page,2,5)).toBe(false);
    expect(eligibleLanding(page,3,5)).toBe(true);
  });
  it('resolves every editorial guide link and uses unique guide slugs',()=>{
    const slugs=guideDirectory.map(g=>g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for(const page of landingPages)expect(slugs).toContain(page.guide);
    for(const guide of guides)expect(guide.sources.length).toBeGreaterThan(0);
  });
});
describe('enquiry attribution',()=>{
  it('retains only recognised labels, including international search domains',()=>{
    expect(referral('','https://www.google.it/search?q=private')).toEqual({source:'google',channel:'organic-search'});
    expect(referral('?utm_source=chatgpt.com&email=private','')).toEqual({source:'chatgpt',channel:'ai-referral'});
    expect(referral('','https://google.com.example.org/')).toBeNull();
  });
  it('distinguishes tagged advertising from unpaid search',()=>{
    expect(referral('?gclid=x','https://google.com/')).toEqual({source:'google',channel:'paid'});
    expect(referral('?utm_source=google','')?.channel).toBe('other');
  });
});
