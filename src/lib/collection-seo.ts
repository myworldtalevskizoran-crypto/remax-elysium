import {searchUrl, type SearchParams} from './search';

export const areaNotes: Record<string, {name:string; advice:string; rent:string; buy:string}> = {
  gzira: {name:'Gżira', advice:'The Strand and the streets behind it offer different daily routines. Walk from the entrance to your nearest bus stop and food shop, especially if you plan to live without a car.', rent:'Compare apartments on the waterfront with homes a few streets inland. Visit at the time you expect to get home to judge traffic and bedroom noise.', buy:'Check whether a harbour view belongs to the living room or only the balcony. Ask for the floor plan and compare usable internal space alongside the asking price.'},
  sliema: {name:'Sliema', advice:'The Ferries side faces Valletta, while Tower Road follows the open coast. Check which side works for your commute and how far the entrance is from the waterfront.', rent:'For a shared apartment, check the bed layout and whether both bedrooms have external windows. For a seafront let, ask about glazing and balcony exposure.', buy:'Compare the condition of common parts, lift access and regular building charges. A parking space and a garage sold separately can change the total purchase budget.'},
  msida: {name:'Msida', advice:'The marina and the approaches to the university serve different journeys. Test the route on foot at your usual hour and check road crossings from the actual building.', rent:'For university or hospital shifts, compare the earliest and latest bus connections. Confirm the lease term and whether the advertised layout suits everyone moving in.', buy:'Check entrances, parking and storage at street level. A floor plan helps compare a compact first home with a larger apartment when asking prices are close.'},
  'ta-xbiex': {name:'Ta’ Xbiex', advice:'Compare the yacht-marina frontage with streets further inland. Check walking access to Gżira and Msida as well as parking near the building.', rent:'For a work relocation, check the distance from the entrance to your office and ask which utilities and communal costs are billed separately.', buy:'At a waterfront viewing, ask about lift maintenance, common expenses and the exact boundary of any terrace or parking space.'},
  'st-julians': {name:'St Julian’s', advice:'Balluta, Spinola and the streets around Paceville feel different in the evening. Visit the street after work and compare the walk to shops and buses.', rent:'Check bedroom noise and the route home before committing to a long let.', buy:'Compare the outlook, building access and maintenance responsibilities for each apartment.'},
  swieqi: {name:'Swieqi', advice:'For access to St Julian’s, try the actual walking route from the door. A short distance on a map can include hills or busy crossings.', rent:'Ask about parking and whether the nearest bus suits your work hours.', buy:'Compare internal floor area, storage and garage access separately from outdoor space.'},
  'san-gwann': {name:'San Ġwann', advice:'Assess the route between the home, local shops and the university side of town. Check gradients if daily errands will be on foot.', rent:'Test bus connections at the beginning and end of your shift.', buy:'Check how the layout works for a spare room or home office and compare nearby parking.'},
  'st-pauls-bay': {name:'St Paul’s Bay', advice:'Ask whether a listing is in the old bay area, Buġibba or Qawra. They share a locality but the walk to the seafront and your bus route can differ.', rent:'Confirm whether the rent is for a year-round lease and check the route to work.', buy:'Compare the year-round use of the street and common areas as well as its summer appeal.'},
  'il-mellieha': {name:'Mellieħa', advice:'The village and the bay are at different elevations. Try the uphill return from shops or the bus stop before choosing a home.', rent:'Check connections for the hours you work and agree who pays common-area charges.', buy:'Compare road access, lift service and distance to everyday shops as well as the view.'},
  valletta: {name:'Valletta', advice:'Check steps between the building and your regular bus or ferry connection. In an older property, inspect stair access, daylight and delivery arrangements.', rent:'Ask about furnishing dimensions and carrying luggage to the front door.', buy:'Have a professional check the condition and any permissions needed for planned alterations.'},
  'in-naxxar': {name:'Naxxar', advice:'Ask which part of Naxxar the address falls in. A village-centre home and a coastal address in the wider locality serve quite different journeys.', rent:'Plan everyday errands and compare the walking route to the nearest stops.', buy:'Check the street and access at different times, particularly if off-street parking matters.'},
  pieta: {name:'Pietà', advice:'Compare the marina-facing streets and the climb inland. Visit at peak traffic time if you expect to walk or drive towards Valletta.', rent:'At a viewing, listen from the bedrooms with the windows open and closed.', buy:'Check internal floor space and common-area costs alongside the asking price.'},
  pembroke: {name:'Pembroke', advice:'Check the walking route to school, shops or work and compare access towards St Julian’s with the quieter residential streets.', rent:'Confirm your preferred move-in date and transport connections before arranging visits.', buy:'Assess how parking, access and the floor plan will work for the household.'},
  'kappara-san-gwann': {name:'Kappara', advice:'Check the gradient and crossings between the home and your usual destinations around San Ġwann or the university.', rent:'Inspect access from the bus stop and agree how outdoor areas will be maintained.', buy:'Ask how the parking, gardens or terraces are recorded on the property plans.'},
};

type Criteria={transaction?:'to-rent'|'for-sale';location?:string;type?:string;collection?:string;feature?:string};
export type Landing={filters:Criteria;title:string;intro:string;advice:string;guide:string;guideLabel:string};
const rentGuide=['renting-a-home-in-malta','Renting a home in Malta'];
const buyGuide=['buying-property-in-malta','Purchase costs and the buying process'];
function landing(filters:Criteria,title:string,intro:string,advice:string,guide=filters.transaction==='to-rent'?rentGuide:buyGuide):Landing {
  return {filters,title,intro,advice,guide:guide[0],guideLabel:guide[1]};
}
export const landingPages:Landing[]=[
  landing({},'Property for Sale and Rent in Malta','Compare homes and commercial premises currently available through our Gżira office. Choose a transaction and locality to see asking prices, photographs and viewing details.','For a useful shortlist, tell us where you need to be on a weekday and the total budget available.'),
  landing({transaction:'to-rent'},'Property for Rent in Malta','Explore available rentals across Malta. Compare the quoted rental period, ask which bills are separate and send your move-in date to arrange viewings.','Looking for a long-term rental? Tell us the length of lease you need. Check the rental period on each listing, particularly for commercial premises.'),
  landing({transaction:'for-sale'},'Property for Sale in Malta','Browse current properties for sale in Malta. Compare asking prices and floor areas, then arrange a viewing with the Gżira office.','When comparing asking prices, check the finish, tenure and whether parking or outdoor space forms part of the price.'),
  landing({transaction:'to-rent',type:'apartment'},'Apartments for Rent in Malta','Find an apartment to rent in Malta by locality, bedroom layout and monthly budget. View original photos and ask about your preferred lease dates.','For a long let, compare the rent with utilities, building charges and move-in costs. Ask for the bed configuration if two couples or colleagues will share.'),
  landing({transaction:'for-sale',type:'apartment'},'Apartments for Sale in Malta','Shortlist apartments for sale in Malta by price, internal area and locality. Arrange a viewing and ask what the quoted finish includes.','Compare like with like. A terrace adds outdoor space, while a separately priced garage affects how much cash you need to complete.'),
  landing({transaction:'for-sale',type:'penthouse'},'Penthouses for Sale in Malta','Compare available Maltese penthouses, terrace layouts and asking prices. Request a floor plan or arrange a viewing with RE/MAX Elysium.','Check terrace orientation and privacy, lift access and how the roof and airspace are described on the plans. Ask your notary to verify the title.'),
  landing({collection:'commercial'},'Commercial Property in Malta','Explore commercial premises to rent or buy in Malta. Compare use, frontage, floor space and quoted price before arranging a site visit.','Describe the business activity, required access and fit-out budget. Ask an architect to check permitted use before agreeing terms.'),
  landing({collection:'investment'},'Investment Property in Malta','Review available properties flagged for investment and compare the purchase budget, likely running costs and intended use.','Ask for evidence of achievable rent and include vacancy, maintenance and common expenses in your calculation.',['malta-property-investment','Calculating rental yield in Malta']),
  landing({collection:'luxury'},'Luxury Property in Malta','Explore available homes listed with a luxury finish. Compare layouts, views, privacy and building services, then request a private viewing.','Check the specification and condition of the particular home. Ask which shared facilities have a separate service charge.'),
  landing({transaction:'to-rent',type:'apartment',feature:'pet-friendly'},'Pet-Friendly Apartments for Rent in Malta','Browse available apartments marked pet friendly. Share your pet’s details and preferred lease dates so the team can check the terms with the owner.','Clarify any size or number limits and ask for the agreed permission in writing before reserving.'),
  ...(['to-rent','for-sale'] as const).map(transaction=>landing({transaction,type:'apartment',feature:'seafront'},'Seafront Apartments '+(transaction==='to-rent'?'for Rent':'for Sale')+' in Malta','Browse seafront apartments '+(transaction==='to-rent'?'to rent':'to buy')+' in Malta. Compare the outlook from the living room, balcony access and the road outside.','Visit when you expect to use the outdoor space and check wind exposure, traffic noise and the condition of glazing.')),
  ...[
    ['gzira','Compare available apartments to rent in Gżira, from the Strand to inland streets. Ask about bed layouts, monthly rent and the earliest move-in date.','If you work near Manoel Island or the waterfront, check your walk from the front door. For a shared flat, ask who can use the balcony and whether both bedrooms have air conditioning.'],
    ['sliema','Browse apartments for rent in Sliema and compare the Ferries, Tower Road and streets between them. Ask the office to confirm the lease terms for your shortlist.','Give us your preferred side of the peninsula. A balcony facing the street and a bedroom at the back can feel very different in the same apartment. Check each room at a viewing.'],
    ['msida','Find apartments to rent in Msida and compare the route to the university, Mater Dei or the marina. Check the bedrooms, furnishing and move-in costs.','For a shift worker, the return journey after a late finish matters as much as the morning commute. Ask for the nearest stop and whether the bedroom faces a main road.'],
    ['ta-xbiex','Compare apartments for rent in Ta’ Xbiex near the marina and inland streets. Ask about lease dates, furnishing and the walk to your workplace.','For a waterfront apartment, check the outlook from inside the living room and which communal expenses fall to the tenant.'],
  ].map(([location,intro,advice])=>landing({transaction:'to-rent',location,type:'apartment'},'Apartments for Rent in '+areaNotes[location].name+', Malta',intro,advice)),
  ...Object.entries(areaNotes).flatMap(([location,area])=>(['to-rent','for-sale'] as const).map(transaction=>landing({transaction,location},'Property for '+(transaction==='to-rent'?'Rent':'Sale')+' in '+area.name+', Malta',transaction==='to-rent'?area.rent:area.buy,area.advice))),
];
export const minimumListings=(page:Landing)=>page.filters.location&&page.filters.type?3:Object.keys(page.filters).length===0?1:2;
export function broaderLocalPath(page:Landing){
  const {transaction,location,type}=page.filters;
  return location&&type?searchUrl({transaction,location}):undefined;
}
export function eligibleLanding(page:Landing,count:number,parentCount?:number){
  return count>=minimumListings(page)&&(!broaderLocalPath(page)||(parentCount??0)>count);
}
export const landingPath=(page:Landing)=>searchUrl(page.filters);
const paths=new Map(landingPages.map(page=>[landingPath(page),page]));
export function resolveLanding(params:SearchParams){
  const filters:SearchParams={};
  for(const key of ['transaction','location','type','collection','feature'])if(typeof params[key]==='string')filters[key]=params[key];
  const page=paths.get(searchUrl(filters));
  const pagination=typeof params.page==='string' && /^[1-9]\d*$/.test(params.page)?Number(params.page):1;
  const clean=Object.entries(params).every(([key,v])=>
    key==='page'?String(pagination)===v:
    ['transaction','location','type','collection','feature'].includes(key)&&typeof v==='string'&&v.length>0);
  return {page,clean,pagination,canonical:searchUrl(page?.filters??filters,pagination>1&&clean?{page:String(pagination)}:{})};
}
type Inventory={transaction:string;location_slug:string;type_slug:string;feature_slugs:string[]|null;commercial:boolean;investment:boolean};
export function matchesLanding(row:Inventory,{filters:f}:Landing){
  return (!f.transaction||row.transaction===f.transaction)&&(!f.location||row.location_slug===f.location)&&(!f.type||row.type_slug===f.type)&&(!f.feature||!!row.feature_slugs?.includes(f.feature))&&
    (!f.collection||(f.collection==='commercial'?row.commercial:f.collection==='investment'?row.investment:!!row.feature_slugs?.includes('luxury-finish')));
}
