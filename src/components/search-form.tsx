import {Search,SlidersHorizontal} from 'lucide-react';
import {locations,propertyTypes,features,conditions,furnishings} from '@/lib/taxonomy';
import type {SearchFilters} from '@/lib/search';
import {MultiSelect} from './multi-select';
export function SearchForm({filters,hero=false,modal=false}:{filters?:SearchFilters;hero?:boolean;modal?:boolean}) {
  const advancedCount=filters?filters.feature.length+[filters.minPrice,filters.bedrooms,filters.bathrooms,filters.reference,filters.condition,filters.furnishing,filters.availableBy,filters.minArea,filters.maxArea,filters.collection].filter(v=>v!==undefined&&v!=='').length:0;
  return <form action="/properties" method="get" className={`search-form ${hero?'hero-search':''} ${modal?'dialog-search-form':''}`}>
    <div className={modal?'dialog-search-fields':undefined}>
    <fieldset className="transaction-tabs"><legend className="sr-only">Transaction type</legend>
      {modal&&<label><input type="radio" name="transaction" value="" defaultChecked={!filters?.transaction}/><span>All</span></label>}
      <label><input type="radio" name="transaction" value="for-sale" defaultChecked={(!modal&&!filters?.transaction)||filters?.transaction==='for-sale'}/><span>For Sale</span></label>
      <label><input type="radio" name="transaction" value="to-rent" defaultChecked={filters?.transaction==='to-rent'}/><span>To Rent</span></label>
    </fieldset>
    <div className="primary-filters">
      <div className="filter-field"><span className="field-label">Location</span><MultiSelect name="location" label="Anywhere in Malta" options={locations} selected={filters?.location}/></div>
      <div className="filter-field"><span className="field-label">Property type</span><MultiSelect name="type" label="All property types" options={propertyTypes} selected={filters?.type}/></div>
      <label className="filter-field"><span className="field-label">Maximum price</span><input type="number" name="maxPrice" min="0" step="1" defaultValue={filters?.maxPrice} placeholder="No maximum" inputMode="numeric"/></label>
      {!modal&&<button className="button primary search-button" type="submit"><Search size={18} aria-hidden="true"/>Search properties</button>}
    </div>
    <details id="detailed-search" className="advanced-filters" open={modal?undefined:!hero&&Boolean(filters)||advancedCount>0}>
      <summary><SlidersHorizontal size={16} aria-hidden="true"/>More filters{advancedCount>0&&` (${advancedCount})`}</summary>
      <div className="advanced-panel">
        <div className="form-grid">
          <label>Minimum price (€)<input name="minPrice" type="number" min="0" defaultValue={filters?.minPrice} placeholder="No minimum"/></label>
          <label>Bedrooms<select name="bedrooms" defaultValue={filters?.bedrooms??''}><option value="">Any bedrooms</option>{[0,1,2,3,4,5,6].map(n=><option key={n} value={n}>{n===0?'Studio / any':`${n}+ bedrooms`}</option>)}</select></label>
          <label>Bathrooms<select name="bathrooms" defaultValue={filters?.bathrooms??''}><option value="">Any bathrooms</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}+ bathrooms</option>)}</select></label>
          <label>Minimum size (m²)<input name="minArea" type="number" min="0" defaultValue={filters?.minArea} placeholder="No minimum"/></label>
          <label>Maximum size (m²)<input name="maxArea" type="number" min="0" defaultValue={filters?.maxArea} placeholder="No maximum"/></label>
          <label>Condition<select name="condition" defaultValue={filters?.condition??''}><option value="">Any condition</option>{conditions.map(x=><option key={x} value={x}>{x.replaceAll('-',' ')}</option>)}</select></label>
          <label>Furnishing<select name="furnishing" defaultValue={filters?.furnishing??''}><option value="">Any furnishing</option>{furnishings.map(x=><option key={x} value={x}>{x.replaceAll('-',' ')}</option>)}</select></label>
          <label>Available by<input name="availableBy" type="date" defaultValue={filters?.availableBy}/></label>
          <label>Property reference<input name="reference" maxLength={80} defaultValue={filters?.reference} placeholder="Enter reference"/></label>
          <label>Collection<select name="collection" defaultValue={filters?.collection??''}><option value="">All properties</option><option value="reduced">Recently reduced</option><option value="popular">Most viewed this month</option><option value="featured">Featured properties</option><option value="exclusive">Exclusive properties</option><option value="luxury">Luxury properties</option><option value="investment">Investment opportunities</option><option value="commercial">Commercial properties</option></select></label>
        </div>
        <fieldset className="feature-options"><legend>Make it yours</legend><div>{features.map(x=><label key={x.slug}><input type="checkbox" name="feature" value={x.slug} defaultChecked={filters?.feature.includes(x.slug)}/><span>{x.name}</span></label>)}</div></fieldset>
        {!modal&&<button className="button primary" type="submit">Apply filters</button>}
      </div>
    </details>
    </div>
    {modal&&<div className="dialog-search-actions"><button className="button primary" type="submit"><Search size={18} aria-hidden="true"/>Apply filters</button></div>}
    {filters&&<input type="hidden" name="sort" value={filters.sort}/>}
    {filters&&<input type="hidden" name="view" value={filters.view}/>}
  </form>;
}
