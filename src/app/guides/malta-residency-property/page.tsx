import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {siteUrl} from '@/lib/env';
import {residencyGuide as guide, residencyFaqs, residencySources as sources} from '@/lib/residency-guide';
import {whatsappUrl} from '@/lib/whatsapp';
import styles from './article.module.css';

const base = siteUrl();
const url = base + guide.path;
const jpeg = base + guide.socialImage;
const office = {'@id': base + '/#agency'};
const whatsapp = whatsappUrl('+356 7775 6076', 'Hello, I am interested in finding a property in Malta for my residency application. Could you please assist me?');
const rent = '/properties?transaction=to-rent';
const sale = '/properties?transaction=for-sale';
const enquiry = '/contact?guide=' + guide.slug;

export const metadata: Metadata = {
  title: {absolute: guide.seoTitle}, description: guide.description,
  alternates: {canonical: url},
  openGraph: {
    type: 'article', siteName: 'RE/MAX Elysium', locale: 'en_MT', url,
    title: guide.seoTitle, description: guide.description, section: 'Malta property guides',
    publishedTime: guide.date, modifiedTime: guide.updated,
    images: [{url: jpeg, type: 'image/jpeg', width: guide.width, height: guide.height, alt: guide.alt}],
  },
  twitter: {card: 'summary_large_image', title: guide.seoTitle, description: guide.description,
    images: [{url: jpeg, alt: guide.alt}]},
};

const crumbs = [
  {name: 'Home', path: '/'},
  {name: 'Property guides', path: '/guides'},
  {name: 'Malta residency property', path: guide.path},
];
const structured = {
  '@context': 'https://schema.org',
  '@graph': [
    {'@type': 'Article', '@id': url + '#article', mainEntityOfPage: url, url,
      headline: guide.title, description: guide.description, image: {'@id': url + '#photo'},
      author: office, publisher: office, datePublished: guide.date, dateModified: guide.updated,
      inLanguage: 'en-GB', articleSection: 'Malta property guides', citation: Object.values(sources).map(([,href]) => href)},
    {'@type': 'ImageObject', '@id': url + '#photo', url: jpeg, contentUrl: jpeg, width: guide.width,
      height: guide.height, encodingFormat: 'image/jpeg', description: guide.alt},
    {'@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem', position: i + 1, name: crumb.name, item: base + crumb.path,
    }))},
    {'@type': 'FAQPage', '@id': url + '#questions', inLanguage: 'en-GB',
      mainEntity: residencyFaqs.map(([name, text]) => ({'@type': 'Question', name, acceptedAnswer: {'@type': 'Answer', text}}))},
  ],
};

function Source({id, children}: {id: keyof typeof sources; children: React.ReactNode}) {
  return <a className="text-link" href={sources[id][1]}>{children}</a>;
}

export default function ResidencyPropertyGuide() {
  return <article className={`container content-narrow import-page guide ${styles.article}`}>
    <nav aria-label="Breadcrumb"><ol className={styles.crumbs}>
      {crumbs.map((crumb,i) => <li key={crumb.path}>{i < crumbs.length - 1
        ? <Link className="text-link" href={crumb.path}>{crumb.name}</Link>
        : <span aria-current="page">{crumb.name}</span>}</li>)}
    </ol></nav>
    <p className="eyebrow">{guide.category}</p>
    <h1>{guide.title}</h1>
    <p>For a new Malta Permanent Residence Programme (MPRP) application, you can rent a home in Malta or Gozo for at least <strong>€14,000 a year</strong> or buy one for at least <strong>€375,000</strong>. Either route can meet the property requirement. The home must also suit your household, and the qualifying property obligation runs for five years from the date Residency Malta Agency issues your certificate.</p>
    <p className="small">By RE/MAX Elysium · Published <time dateTime={guide.date}>{guide.dateLabel}</time> · Last reviewed <time dateTime={guide.updated}>8 December 2026</time></p>
    <Image className={styles.photo} src={guide.image} width={guide.width} height={guide.height} sizes="(max-width: 800px) 94vw, 760px" alt={guide.alt} preload/>
    <p>If you are deciding between a lease in Sliema and a purchase near your children’s school, start with two questions. What will your licensed agent need to submit, and which home would you actually want to live in? This guide covers both decisions. <Source id="programme">Read the official MPRP requirements.</Source></p>

    <section id="rent-or-buy">
      <h2>MPRP property requirements at a glance</h2>
      <table className={styles.comparison}>
        <caption>Property conditions for new applications in Malta and Gozo</caption>
        <thead><tr><th scope="col">Condition</th><th scope="col">Rent</th><th scope="col">Buy</th></tr></thead>
        <tbody>
          <tr><th scope="row">Minimum</th><td>€14,000 annual rent</td><td>€375,000 purchase price</td></tr>
          <tr><th scope="row">Monthly equivalent</th><td>About €1,166.67. The annual sum governs.</td><td>No monthly equivalent</td></tr>
          <tr><th scope="row">Location</th><td colSpan={2}>The same thresholds apply throughout Malta and Gozo.</td></tr>
          <tr><th scope="row">First five years</th><td>Hold a qualifying lease or an approved replacement.</td><td>Hold a qualifying purchase or an approved replacement purchase.</td></tr>
          <tr><th scope="row">After year five</th><td colSpan={2}>Continue to hold a residential property in Malta or Gozo under a title permitted by the regulations.</td></tr>
        </tbody>
      </table>
      <p>Use annual rent when comparing listings. An apartment at €1,150 per month comes to €13,800 a year. A €100 monthly allowance for electricity and water may bring the household bill above €14,000, but it does not turn €13,800 into €14,000 of rent. Ask for the rent, deposit, utilities, parking and common charges to be itemised before you reserve the home.</p>
      <p>The regulations also require a home that meets health and safety standards and is appropriate for a comparable family in Malta. A price filter cannot make that assessment. Give your licensed agent the floor plan, household size and proposed lease or sale terms for the individual property. <Source id="regulations">See regulations 3 and 12 of S.L. 217.26.</Source></p>
      <p><Link className="text-link" href={rent}>Browse Malta rentals</Link> · <Link className="text-link" href={sale}>Browse properties for sale</Link></p>
    </section>

    <section>
      <h2>Who can apply, and what else does the MPRP cost?</h2>
      <p>The MPRP grants permanent residence in Malta to approved third-country nationals and eligible family members. The main applicant must be at least 18. EU, EEA and Swiss nationals fall outside the scheme. Nationality restrictions, participation in certain other schemes and the definitions of eligible dependants can affect an application. Check these with an agent on Residency Malta’s register before paying to reserve a property.</p>
      <p>Applicants undergo due diligence, including criminal-record and security checks. They must show regular resources to support their household and meet one of two asset tests. The first is at least €500,000 in capital assets, including €150,000 in financial assets. The second is at least €650,000, including €75,000 in financial assets. The regulations require the qualifying capital to be maintained for five years. Valid travel documents and appropriate health cover are also required.</p>
      <p>Prepare a separate programme budget. The Agency lists a €60,000 non-refundable administration fee for the main applicant, a €37,000 government contribution and a €2,000 donation to an eligible voluntary organisation. Dependant and card fees can also apply. None of these sums pays the landlord or seller. Ask your licensed agent for a written breakdown for your household, then add your property, moving and professional costs. <Source id="programme">Check the Agency’s fees and eligibility criteria.</Source></p>
    </section>

    <section>
      <h2>Renting a suitable home and keeping the lease in order</h2>
      <p>Renting can suit a family learning the island, someone waiting for a school place, or a buyer who wants to experience a neighbourhood before committing capital. Write down the maximum annual rent you can sustain as well as the programme minimum. A seafront flat with an extra bedroom can be an attractive viewing and still be the wrong long-term choice if its running costs leave little room in your budget.</p>
      <p>Ask for a draft lease showing the full address, parties, term, annual rent or payment schedule and agreed use. Check who can sign for the property, how renewal and notice work, who handles repairs and whether furnishings, parking and common-area costs are included. Record the inventory and meter readings at handover. Keep receipts that identify the payment, period and property.</p>
      <p>For a qualifying private primary-residence lease covered by Maltese registration rules, the landlord must register it with the Housing Authority within 30 days of commencement. Request the confirmation. Your licensed agent can identify which contract, payment evidence and supporting documents Residency Malta needs at your particular stage. <Source id="registration">Housing Authority registration guidance</Source> · <Source id="handbook">MPRP agent handbook</Source>.</p>
      <h3>Must I stay with the same landlord for five years?</h3>
      <p>The five years run from the residence certificate, which can be later than the date on your lease. During that period Residency Malta can consent to replacing a qualifying rental with another qualifying rental or a qualifying purchase. Agree a transition with your licensed agent before giving notice. Align the outgoing and incoming titles so the family retains qualifying accommodation throughout. A landlord’s willingness to end a lease does not settle the programme requirements.</p>
      <p>After the first five years the regulations still require a residential property in Malta or Gozo, held by ownership, lease or emphyteusis (a form of property title). Have your adviser check the next contract and compliance date even if you intend to stay in the same home. <Source id="regulations">Read the continuing obligations under regulation 12.</Source></p>
      <h3>Why do some landlords welcome residency applicants?</h3>
      <p>An owner who values continuity may welcome a tenant planning an established home in Malta. An agreed renewal timetable, documented ability to pay and one point of contact for paperwork can make a tenancy easier to manage. For a family, an owner willing to provide rent receipts and registration confirmation promptly can be just as important as the asking rent.</p>
      <p>Those advantages depend on the tenant and the written agreement. An MPRP application promises neither advance payment nor a particular level of occupancy, and the tenant may move during the qualifying period with the Agency’s consent. Discuss who will live there, how often rent falls due and how each party can give notice before either side commits.</p>
    </section>

    <section>
      <h2>Buying in Malta as a non-EU national</h2>
      <p>Buying may appeal if you know where you want to settle and can fund both the purchase and the costs of ownership. Ask a notary to review your citizenship, residence history, existing Maltese property, proposed ownership and intended use before you sign a promise of sale, known as a <em>konvenju</em>. Give the notary the exact unit and its plan. A development name alone is insufficient to identify what you would acquire.</p>
      <p>Non-EU purchasers generally require an Acquisition of Immovable Property (AIP) permit outside a Special Designated Area (SDA), unless an exemption applies. A permit normally restricts the use of the home. An SDA can permit acquisition without the usual AIP restrictions within its legally drawn boundaries. Your notary should check the address against the statutory plan and advise on any intended letting. Residency Malta has separate rules concerning the use of a qualifying home. <Source id="aip">MTCA purchase conditions</Source> · <Source id="zones">Chapter 246 and its designated areas</Source>.</p>
      <p>Obtain a breakdown of the price of the dwelling and any furniture or separately priced extras. Ask your notary for a completion budget covering duty, searches, fees and any permit, and have an architect check the plans and condition. Discuss conditions protecting you if a required approval or financing is outstanding. Before the final deed, send the property particulars to your licensed agent so the purchase timetable and programme timetable fit together.</p>
      <p>During the first five years the regulations allow the Agency to consent to replacing a qualifying purchase with another qualifying purchase. Do not budget on an immediate switch from ownership back to renting. For the transaction itself, see our <Link className="text-link" href="/guides/buying-property-in-malta">guide from offer to final deed</Link> and <Link className="text-link" href="/guides/international-buyers-aip">international buyer’s guide to AIP permits</Link>.</p>
    </section>

    <section>
      <h2>Where to look for a residency property in Malta</h2>
      <p>Choose your weekday route before choosing your view. Try the school run, walk from the front door to a grocery shop and visit again in the evening. A flat one street inland can give a family better access to everyday services than a waterfront address with a difficult entrance or distant parking.</p>
      <h3>Sliema, Gżira and Ta’ Xbiex</h3>
      <p>Sliema works well for residents who want shops, a long seafront promenade and access to the Valletta ferry. Around Tigné Point and Fort Cambridge, compare the actual walking route to the ferry, lift access and service charges. Gżira gives access to the waterfront opposite Manoel Island and the neighbouring Sliema retail district. Ta’ Xbiex is worth exploring for its marina setting and proximity to offices around the harbour. <Link className="text-link" href={rent + '&location=sliema'}>Rentals in Sliema</Link> · <Link className="text-link" href="/properties?location=gzira">Gżira properties</Link> · <Link className="text-link" href="/properties?location=ta-xbiex">Ta’ Xbiex properties</Link>.</p>
      <h3>St Julian’s and Swieqi</h3>
      <p>St Julian’s offers bayfront living, restaurants and access to the business and entertainment district. Around the Portomaso marina and Pendergardens, compare evening noise, pedestrian entrances, garage access and the cost of communal services. In neighbouring Swieqi, consider residential streets if a family wants to stay near St Julian’s while choosing a different setting for evenings. <Link className="text-link" href={rent + '&location=st-julians'}>Find homes to rent in St Julian’s</Link>.</p>
      <h3>Msida, Valletta and Gozo</h3>
      <p>Msida can suit someone commuting towards the university or the central harbour districts. Valletta offers cultural venues and access to bus and ferry connections. In a historic building, check stairs and lift access with luggage or a pushchair. If you are considering Gozo, try the ferry journey at the time you would normally travel. A home can meet the same MPRP price threshold while giving you a very different working week. <Link className="text-link" href="/properties?location=msida">Explore Msida</Link> · <Link className="text-link" href="/locations">Browse all Maltese and Gozitan localities</Link>.</p>
      <p>The First Schedule to Chapter 246 identifies mapped land at Portomaso, Manoel Island/Tigné Point, Fort Cambridge and the Pender Place and Mercury House site, including specified extensions. If an apartment is marketed as Pendergardens, have the notary match the unit to the legal plan. Neither a whole town nor every property next to a named development inherits its SDA status. <Source id="zones">Check the statutory designations.</Source></p>
    </section>

    <section>
      <h2>Permanent residence, temporary residence and citizenship</h2>
      <p>Searches for a “Malta Golden Visa” often lead to the MPRP. Its outcome is the right to reside permanently in Malta while the applicable conditions continue to be met. A temporary route serves a different purpose. For example, Identità’s Single Permit allows an eligible third-country national to reside and work in Malta for the employment and period authorised. The MPRP also has its own optional temporary residence process for applicants. A temporary document is distinct from the final permanent residence certificate. <Source id="single">Identità’s Single Permit guidance</Source> · <Source id="programme">Residency Malta’s MPRP overview</Source>.</p>
      <p>Another programme involving a qualifying property is the Global Residence Programme. MTCA administers it as a special tax regime for eligible people from outside the EU, EEA and Switzerland. Ask a tax adviser about its own property conditions and tax treatment before using any figures in a relocation budget. MTCA also excludes long-term residents from the GRP. Its official page lists authorised mandatories and application guidance. If you intend to work in Malta, check the separate work-permit requirements. Give your adviser the exact address, lease term and annual rent or purchase price before agreeing to reserve a home. The MPRP figures in the table apply specifically to permanent residence. <Source id="tax">Read MTCA’s Global Residence Programme guidance.</Source></p>
      <h3>What happened to the “Golden Passport” programme?</h3>
      <p>On 29 April 2025 the Court of Justice of the European Union ruled against Malta’s investor citizenship scheme in Commission v Malta. Malta subsequently discontinued its citizenship-by-investment programme. An advert offering citizenship in exchange for renting an apartment or purchasing a €375,000 home misstates the position. <Source id="court">Court judgment summary, C-181/23</Source> · <Source id="discontinued">Maltese Citizenship (Amendment) Act 2025</Source>.</p>
      <h3>How does citizenship by merit treat housing?</h3>
      <p>Naturalisation on the basis of merit is discretionary. It concerns exceptional service, contribution or exceptional interest to Malta. A proposal goes through assessment and due diligence. Community Malta’s guidance explains that, after approval in principle, a formal application includes evidence of at least eight months’ residence in Malta and title to adequate residential property. Buying or leasing a home supplies no substitute for the merit assessment. Direct citizenship questions to the Agency or qualified legal counsel. <Source id="merit">Community Malta’s merit guidance</Source> · <Source id="meritLaw">S.L. 188.06</Source>.</p>
    </section>

    <section>
      <h2>How to organise your property search</h2>
      <ol className={styles.steps}>
        <li><strong>Confirm the route.</strong> Appoint a licensed MPRP agent to establish eligibility, the documents required and when proof of accommodation is due. <Source id="agents">Find a licensed agent.</Source></li>
        <li><strong>Send a property brief.</strong> Include the household size, rent or purchase budget, target dates, preferred areas, pets, parking or step-free access. An annual rent figure helps the team compare like with like.</li>
        <li><strong>View a shortlist.</strong> Ask RE/MAX Elysium to check availability and arrange in-person or remote viewings. Request the floor plan and a written breakdown of costs for the two or three homes you would genuinely choose.</li>
        <li><strong>Check before committing.</strong> Give the preferred home’s particulars to your licensed agent. Ask the notary or legal adviser to review the draft, any applicable permits, payment conditions and handover date.</li>
        <li><strong>Keep the evidence together.</strong> Retain the signed lease or deed, receipts, relevant registration confirmations and the dates for renewals and compliance reviews. Tell your licensed agent about a planned move before ending your existing arrangement.</li>
      </ol>
    </section>
    <section id="questions">
      <h2>Frequently asked questions</h2>
      {residencyFaqs.map(([question, answer]) => <div key={question}><h3>{question}</h3><p>{answer}</p></div>)}
    </section>
    <section>
      <h2>Find your residency property in Malta</h2>
      <p>RE/MAX Elysium helps international families, investors, lawyers and licensed residency agents source homes, compare terms and arrange viewings. Tell our Gżira office where you want to live and what your adviser needs to see. Your licensed agent handles the MPRP application and the responsible authority decides it.</p>
      <div className={styles.actions}><a className="button primary" href={whatsapp}>Discuss your search on WhatsApp</a>
        <Link className="text-link" href={enquiry + '&intent=rent'}>Request a rental shortlist</Link>
        <Link className="text-link" href={enquiry + '&intent=buy'}>Discuss a purchase</Link></div>
      <address>RE/MAX Elysium · The Art of Living<br/>84 Triq Sir Patrick Stuart, Gżira, Malta<br/>
        <a href="tel:+35677601935">+356 7760 1935</a> · <a href={whatsapp}>WhatsApp +356 7775 6076</a><br/>
        <a href="mailto:zoran@remax.com.mt">zoran@remax.com.mt</a> · <Link href="/">remax-elysium.com</Link>
      </address>
    </section>
    <section><h2>Official sources</h2><ul>{Object.values(sources).map(([label,href]) => <li key={href}><a className="text-link" href={href}>{label}</a></li>)}</ul></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
  </article>;
}
