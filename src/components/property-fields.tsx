type Option={id:string;name:string};
type Values=Record<string,string|number|boolean|string[]|null|undefined>;
export function PropertyFields({p,locations,types,agents,features,locked=false}:{p:Values;locations:Option[];types:Option[];agents:{id:string;full_name:string}[];features:Option[];locked?:boolean}){
 const val=(key:string)=>String(p[key]??'');
 return <>
 <input type="hidden" name="editor_version" value={val('updated_at')}/>
 <div className="form-grid">
 <label>Reference<input name="reference" readOnly={locked} required maxLength={80} defaultValue={val('reference')}/></label>
 <label>URL slug<input name="slug" placeholder="Generated from title and reference" readOnly={locked&&!!p.id} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={val('slug')}/></label>
 <label>Transaction<select name="transaction" required defaultValue={val('transaction')}><option value="">Choose</option><option value="for-sale">Sale</option><option value="to-rent">Rent</option></select></label>
 <label>Location<select name="location_id" required defaultValue={val('location_id')}><option value="">Choose location</option>{locations.map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
 <label>Property type<select name="property_type_id" required defaultValue={val('property_type_id')}><option value="">Choose type</option>{types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
 <label>Asking price (€)<input type="number" min="0.01" step="0.01" name="price" required defaultValue={val('price')}/></label></div>
 <label>Title<input name="title" placeholder="Generated from property type and location" minLength={5} maxLength={200} defaultValue={val('title')}/></label>
 <label>Property description<textarea name="description" rows={6} maxLength={30000} defaultValue={val('description')}/></label>
 <label>Elysium marketing notes for publication<textarea name="marketing_copy" maxLength={15000} defaultValue={val('marketing_copy')}/></label>
 <div className="form-grid">
 {Object.entries({bedrooms:'Bedrooms',bathrooms:'Bathrooms',internal_area:'Internal area (m²)',external_area:'External area (m²)',total_area:'Total area (m²)'}).map(([key,label])=><label key={key}>{label}<input type="number" min="0" step={key.endsWith('area')?'0.01':'1'} name={key} defaultValue={val(key)}/></label>)}
 <label>Furnishing<select name="furnishing" defaultValue={val('furnishing')}><option value="">Unknown</option>{['furnished','partly-furnished','unfurnished'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Availability<select name="status" defaultValue={!p.status||p.status==='draft'?'available':val('status')}>{['draft','available','reserved','under-offer','sold','rented','temporarily-unavailable','archived'].map(s=><option key={s}>{s}</option>)}</select></label>
 <label>Assigned Elysium agent<select name="assigned_agent_id" defaultValue={val('assigned_agent_id')}><option value="">Office administrator</option>{agents.map(a=><option key={a.id} value={a.id}>{a.full_name}</option>)}</select></label></div>
 <fieldset><legend>Searchable amenities</legend><div className="editor-checks">{features.map(f=><label key={f.id}><input type="checkbox" name="features" value={f.id} defaultChecked={Array.isArray(p.feature_ids)&&p.feature_ids.includes(f.id)}/>{f.name}</label>)}</div></fieldset>
 <label>Additional source amenities (one per line)<textarea name="source_features" defaultValue={Array.isArray(p.source_features)?p.source_features.join('\n'):''}/></label>
 <label>Condition<select name="condition" defaultValue={val('condition')}><option value="">Unknown</option>{['shell','unconverted','partly-finished','finished','luxury','brand-new','renovated'].map(x=><option key={x}>{x}</option>)}</select></label>
 <details><summary>Commercial property details</summary><div className="form-grid">
 <label>Documented permit classification<input name="permit_class" maxLength={80} defaultValue={val('permit_class')}/></label>
 <label>Floor level<input name="floor_level" maxLength={50} defaultValue={val('floor_level')}/></label>
 {Object.entries({street_frontage:'Street frontage (m)',key_money:'Premium / key money (€)',annual_rent:'Annual rent (€)'}).map(([key,label])=><label key={key}>{label}<input name={key} type="number" min="0" step=".01" defaultValue={val(key)}/></label>)}</div></details>
 <div className="editor-checks">{Object.entries({exclusive:'Exclusive',sole_agency:'Sole agency',investment:'Investment opportunity'}).map(([key,label])=><label key={key}><input type="checkbox" name={key} defaultChecked={p[key]===true}/>{label}</label>)}</div>
 <label><input type="checkbox" name="featured" defaultChecked={p.featured===true}/> Feature this property</label>

 </>;
}
