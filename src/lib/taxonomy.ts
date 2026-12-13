import official from './data/localities-official.json' with {type:'json'};

export function slugify(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ħ/g,'h').replace(/Ħ/g,'h')
    .toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}
const common: Record<string, [string, string, string[]]> = {
  'Il-Gżira':['Gżira','gzira',['Gzira']],
  'Tas-Sliema':['Sliema','sliema',[]],
  'San Ġiljan':["St Julian’s",'st-julians',["St. Julian's",'Saint Julians','San Giljan']],
  "Ta' Xbiex":['Ta’ Xbiex','ta-xbiex',["Ta Xbiex"]],
  'L-Imsida':['Msida','msida',[]],
  'Il-Belt Valletta':['Valletta','valletta',[]],
  'Is-Swieqi':['Swieqi','swieqi',[]],
  'Tal-Pietà':['Pietà','pieta',['Pieta']],
  'San Pawl il-Baħar':['St Paul’s Bay','st-pauls-bay',["St. Paul's Bay"]],
  'Ir-Rabat (Għawdex)':['Victoria (Gozo)','victoria-gozo',['Rabat Gozo','Victoria']],
  'Il-Birgu':['Birgu','birgu',['Vittoriosa']],
  'L-Isla':['Senglea','senglea',['Isla']],
  'Bormla':['Bormla','bormla',['Cospicua']],
};
export const locations = official.map(row => {
  const [name, slug, aliases] = common[row.name] ?? [row.name,slugify(row.name),[]];
  const displayName=common[row.name]?name:name.replace(/^(?:Il-|Ir-|Is-|It-|Ix-|Iż-|Id-|In-|L-|Ħal\s+)/i,'');
  return {...row,name:displayName,slug,officialName:row.name,isCouncil:row.name===row.council,aliases:[...aliases,row.name]};
}).sort((a,b)=>a.name.localeCompare(b.name,'en'));

export const commercialNames=['Commercial Property','Office','Retail Space','Restaurant','Warehouse','Garage','Land','Development Site',
  'Shop','Bar and Café','Takeaway','Industrial Property','Showroom','Hotel','Guesthouse','Commercial Building','Business Premises'];
export const propertyTypes = [
  'Apartment','Penthouse','Maisonette','Duplex','Villa','Semi-detached Villa','Detached Villa',
  'Townhouse','Terraced House','House of Character','Farmhouse','Studio Apartment','Palazzo','Entire Residential Block',
  ...commercialNames,
].map(name=>({name,slug:slugify(name),commercial:commercialNames.includes(name)}));

export const features = [
  'Sea view','Seafront','Swimming pool','Private pool','Communal pool','Terrace','Balcony','Garden',
  'Backyard','Garage','Car space','Lift','Air conditioning','Pet friendly','Fully furnished','Unfurnished',
  'Brand new','Luxury finish','Penthouse','Jacuzzi','Roof terrace','Country views','Freehold',
  'Special Designated Area (SDA)','Wheelchair accessibility',
].map(name=>({name,slug:slugify(name)}));

export const conditions = ['shell','unconverted','partly-finished','finished','luxury','brand-new','renovated'] as const;
export const furnishings = ['furnished','partly-furnished','unfurnished'] as const;
