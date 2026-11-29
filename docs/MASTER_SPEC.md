# RE/MAX ELYSIUM — PREMIUM REAL ESTATE PLATFORM

Permanent project specification supplied by the owner on 29 November 2026. This is the single source of truth throughout development. Implementation status is tracked separately in PROJECT_STATUS.md; a pending item is not permission to remove it. Changes to scope or previously implemented functionality require explicit owner approval.

Act as a senior full-stack developer, UI/UX designer, database architect, SEO specialist and digital marketing expert.

Build a complete, production-ready, premium real estate website and property management platform for RE/MAX Elysium, a real estate agency based in Gżira, Malta.

Do not create just a visual mockup or static landing page. Build a fully functional, scalable website with a real database, secure authentication, property management, lead management and a complete administration dashboard.

## 1. Brand Identity

- Company name: RE/MAX Elysium
- Slogan: The Art of Living
- Primary market: Malta
- Office location: Gżira, Malta
- Primary domain: remax-elysium.com
- WhatsApp: +356 7775 6076
- Primary language: English
- Currency: EUR (€)
- Measurement units: square metres (m²)

Use exclusively the original RE/MAX Elysium logo provided by me. Never recreate, modify, recolour or generate an alternative version of the logo.

All company details, contact information, social media links, office address, business hours and branding assets must be editable from the administration dashboard.

## 2. Design Philosophy

Create an exceptionally modern, sophisticated, minimalist and premium visual experience.

The website should communicate trust, professionalism, exclusivity and Mediterranean lifestyle.

Design requirements:

- Mobile-first architecture.
- Fully responsive desktop and tablet versions.
- Elegant typography.
- Generous white space.
- Clean white and soft neutral backgrounds.
- Dark, sophisticated text.
- Subtle RE/MAX red and blue accents.
- Large, high-quality property photography.
- Refined micro-interactions.
- Smooth, subtle transitions.
- Minimal borders and shadows.
- Clear visual hierarchy.
- No unnecessary decorative elements.
- No excessive gradients or animations.
- No generic real estate template appearance.
- No intrusive pop-ups.
- Excellent accessibility and readability.

The design should feel like a combination of a luxury international real estate brand and a modern technology platform.

## 3. Homepage

Create a visually impressive homepage featuring a full-width, high-quality panoramic photograph of Malta, preferably overlooking Valletta, Sliema, Marsamxett Harbour or the Mediterranean coastline.

Use a real, properly licensed photograph of Malta.

Overlay the hero section with:

Find Your Place in Malta.

Discover exceptional properties with RE/MAX Elysium.

Include a prominent, elegant property search interface directly within the hero section.

The homepage should contain:

- Premium navigation header.
- Hero image and property search.
- Featured properties.
- Latest properties for sale.
- Latest properties for rent.
- Explore properties by location.
- Luxury and exclusive properties.
- Investment opportunities.
- Property request section.
- Sell or rent your property section.
- About RE/MAX Elysium.
- Contact information and office location.
- Professional footer.

All homepage sections must be configurable from the admin dashboard.

## 4. Advanced Property Search

Build a powerful, fast and intuitive property search system.

Primary transaction tabs:

- For Sale
- To Rent

Search filters:

- Location — multiple locations selectable.
- Property type — multiple types selectable.
- Minimum price.
- Maximum price.
- Number of bedrooms.
- Number of bathrooms.
- Minimum property size.
- Maximum property size.
- Property condition.
- Furnishing status.
- Availability date.
- Property reference number.

Additional features:

- Sea view.
- Seafront.
- Swimming pool.
- Private pool.
- Communal pool.
- Terrace.
- Balcony.
- Garden.
- Backyard.
- Garage.
- Car space.
- Lift.
- Air conditioning.
- Pet friendly.
- Fully furnished.
- Unfurnished.
- Brand new.
- Luxury finish.
- Penthouse.
- Jacuzzi.
- Roof terrace.
- Country views.
- Freehold.
- Special Designated Area (SDA).
- Wheelchair accessibility.

Property types should include:

- Apartment
- Penthouse
- Maisonette
- Duplex
- Villa
- Semi-detached Villa
- Detached Villa
- Townhouse
- Terraced House
- House of Character
- Farmhouse
- Studio Apartment
- Palazzo
- Commercial Property
- Office
- Retail Space
- Restaurant
- Warehouse
- Garage
- Land
- Development Site
- Entire Residential Block

Include all official Maltese and Gozitan localities, with correct spelling and support for Maltese characters.

Search functionality must include:

- Real database-driven filtering.
- Search autocomplete.
- Dynamic result count.
- Removable filter chips.
- Clear all filters.
- Sorting by newest, price ascending, price descending and featured properties.
- Grid and list views.
- Optional map view.
- Shareable search URLs.
- Mobile-friendly advanced filter drawer.
- Sticky search and filter controls where appropriate.

Keep the initial search interface simple. Place secondary filters inside an elegant More Filters panel.

## 5. Property Listing Cards

Each property card should include:

- Main property photograph.
- Property location.
- Property type.
- Price.
- Sale or rental status.
- Number of bedrooms.
- Number of bathrooms.
- Property size, if available.
- Selected key features.
- Property reference number.
- Favourite button.
- Featured, New Listing or Exclusive badge when applicable.
- View Property button.
- WhatsApp enquiry button.

Keep cards visually clean and photography-focused.

Only use original property photographs uploaded by the administrator. Never generate, replace or invent property images.

## 6. Individual Property Pages

Every property must have a dedicated, SEO-friendly page with its own permanent URL.

Example:

`/properties/to-rent/sliema/2-bedroom-seafront-apartment-240011172-1560`

Each property page should include:

- Large professional photo gallery.
- Full-screen image viewer.
- Swipeable mobile gallery.
- Property title.
- Location.
- Price.
- Property reference.
- Bedrooms.
- Bathrooms.
- Internal area.
- External area.
- Total area.
- Property description.
- Property features.
- Furnishing and condition.
- Availability information.
- Floor plans, when uploaded.
- Video or virtual tour, when available.
- Approximate or exact map location, configurable by the administrator.
- Similar properties.
- Share property functionality.
- Favourite functionality.
- Property enquiry form.
- Request a viewing button.
- Direct WhatsApp enquiry.

Do not expose private landlord information, internal notes or confidential property details.

On mobile devices, include an elegant sticky bottom contact bar with WhatsApp and Request Viewing buttons.

## 7. WhatsApp Integration

Every property must have a direct WhatsApp enquiry button connected to the agency's WhatsApp number.

Automatically generate a personalised message containing the property information.

Example:

```text
Hello, I'm interested in this property advertised by RE/MAX Elysium.

Property: 2-bedroom apartment in Sliema
Price: €1,800/month
Reference: 240011172-1560
Link: [Property URL]

Is this property still available?
```

Use the official wa.me URL format and correctly encode the message.

Allow the administrator to configure the default WhatsApp number and message templates.

Track WhatsApp button clicks for analytics purposes without claiming that a message was successfully sent.

## 8. Client Request and Lead Generation System

Create a prominent section titled:

How Can We Help You?

Allow visitors to select one of four options:

- I want to buy a property.
- I want to rent a property.
- I want to sell my property.
- I want to let my property.

Display a dynamic form based on the selected option.

For buyers and tenants, include:

- Full name.
- Email address.
- Phone / WhatsApp number.
- Preferred locations.
- Property type.
- Minimum and maximum budget.
- Bedrooms.
- Bathrooms.
- Preferred features.
- Preferred move-in or purchase date.
- Additional requirements.

For property owners, include:

- Full name.
- Email address.
- Phone / WhatsApp number.
- Property location.
- Property type.
- Expected selling price or monthly rent.
- Bedrooms and bathrooms.
- Property description.
- Optional property photo upload.
- Preferred contact method.

Include GDPR-compliant privacy information, validation, spam protection and clear submission confirmation.

All submissions must be stored securely in the database and displayed in the admin dashboard.

Send an email notification to the administrator when a new enquiry is received, using a configurable email service.

Do not require visitors to create an account to submit enquiries.

## 9. Administration Dashboard

Build a secure, private administration dashboard accessible through `/admin`.

The public website must not display an admin registration option.

Initially, there should be one administrator account controlled by the business owner.

Implement secure authentication, server-side authorisation and protected admin routes.

### Overview

- Total properties.
- Active properties.
- Properties for sale.
- Properties for rent.
- Reserved properties.
- Sold properties.
- Rented properties.
- New enquiries.
- Property views.
- WhatsApp clicks.
- Most viewed properties.
- Recent activity.

### Property Management

Allow the administrator to:

- Create properties.
- Edit properties.
- Duplicate properties.
- Delete or archive properties.
- Save drafts.
- Publish and unpublish properties.
- Upload multiple original photographs.
- Drag and drop to reorder photographs.
- Select the main property image.
- Upload floor plans.
- Add video and virtual tour links.
- Set property reference numbers.
- Set property prices.
- Manage property descriptions.
- Select locations and features.
- Add private internal notes.
- Mark properties as featured or exclusive.
- Manage property availability.
- Record the last availability verification date.
- Preview listings before publishing.

Property statuses:

- Draft
- Available
- Reserved
- Under Offer
- Sold
- Rented
- Temporarily Unavailable
- Archived

Unavailable properties must not appear in active search results.

### Lead Management

Create a lightweight CRM within the dashboard.

Each enquiry should include:

- Client contact details.
- Enquiry type.
- Requested property.
- Budget and requirements.
- Date received.
- Lead source.
- Internal notes.
- Follow-up date.
- Lead status.

Lead statuses:

- New
- Contacted
- Qualified
- Viewing Scheduled
- Negotiation
- Closed
- Lost

Allow searching, filtering and exporting leads to CSV.

Where possible, automatically suggest matching available properties based on client requirements.

### Website Management

Allow the administrator to manage:

- Homepage content.
- Hero photograph.
- Featured properties.
- Locations.
- Property categories.
- Property features.
- Company information.
- Contact details.
- Social media links.
- WhatsApp settings.
- SEO settings.
- Legal pages.
- Email notification settings.
- Website analytics settings.

The administrator must be able to manage everyday website operations without editing source code.

## 10. SEO — Search Engine Optimisation

Implement comprehensive technical and on-page SEO from the beginning.

Requirements:

- Server-rendered or pre-rendered indexable pages.
- Unique page titles.
- Unique meta descriptions.
- Canonical URLs.
- Clean semantic HTML.
- Proper H1, H2 and H3 hierarchy.
- SEO-friendly URLs.
- Automatically generated XML sitemap.
- Robots.txt.
- Open Graph metadata.
- Social media sharing previews.
- Image alt text.
- Breadcrumb navigation.
- Internal linking.
- Structured data using valid Schema.org vocabulary.
- Automatic redirects when property URLs change.
- Correct handling of sold, rented and archived properties.
- Google Search Console integration readiness.
- Google Analytics 4 integration readiness.
- Bing Webmaster Tools readiness.

Generate dedicated landing pages for relevant locations and transaction types.

Examples:

- `/properties/to-rent/sliema`
- `/properties/for-sale/sliema`
- `/properties/to-rent/gzira`
- `/properties/for-sale/gzira`
- `/properties/to-rent/st-julians`
- `/properties/for-sale/ta-xbiex`
- `/luxury-properties-malta`
- `/investment-properties-malta`

Avoid thin, duplicated or automatically generated low-quality location pages.

Allow manual editing of SEO titles, descriptions, slugs and social sharing images for every property and important page.

## 11. ChatGPT and AI Search Optimisation

Optimise the website for discovery and accurate interpretation by AI-powered search engines and assistants, including ChatGPT Search, Google AI Overviews, Gemini, Perplexity and Microsoft Copilot.

Implement:

- Generative Engine Optimisation (GEO).
- Answer Engine Optimisation (AEO).
- Machine-readable property information.
- Clear and consistent company identity.
- Accurate property availability.
- Visible last-updated information.
- Structured property attributes.
- Descriptive location pages.
- Helpful, factual FAQ sections.
- Semantic HTML.
- Crawlable content without mandatory JavaScript execution.
- Publicly accessible property pages.
- Consistent company name, address and phone information.
- Valid structured data for RealEstateAgent, Organization, RealEstateListing, Offer, appropriate residence types and BreadcrumbList where applicable.
- Appropriate crawler permissions, including OAI-SearchBot for ChatGPT Search discovery.
- Separate configurable policies for AI search crawlers and AI training crawlers.
- Optional llms.txt as a supplementary discovery resource, without relying on it for indexing.

Create useful content answering questions such as:

- How to rent a property in Malta.
- How to buy property in Malta.
- Where to live in Malta.
- Renting in Sliema and Gżira.
- Buying property as a foreign national.
- Property investment opportunities in Malta.

All legal, financial and market-related content must be fact-checked before publication.

Never invent market statistics, reviews, testimonials, awards or property availability.

The objective is to make RE/MAX Elysium discoverable and understandable by search engines and AI systems, without promising guaranteed rankings or recommendations.

## 12. Website Pages

Create the following pages:

- Home
- Properties for Sale
- Properties to Rent
- Luxury Properties
- Commercial Properties
- Investment Opportunities
- Explore Locations
- Sell Your Property
- Let Your Property
- Find Me a Property
- About RE/MAX Elysium
- Contact Us
- Property Guides
- Privacy Policy
- Cookie Policy
- Terms and Conditions

Keep the main navigation minimalist. Group secondary pages logically.

## 13. Mobile Experience

Prioritise mobile users throughout the development process.

Requirements:

- Fast loading on mobile networks.
- Thumb-friendly navigation.
- Large touch targets.
- Swipeable property galleries.
- Mobile search filters.
- Sticky property enquiry buttons.
- Easy WhatsApp communication.
- No horizontal scrolling.
- Responsive typography.
- Mobile-friendly forms.
- Optimised image loading.
- Minimal visual clutter.

Desktop layouts should take advantage of larger screens without compromising the minimalist design.

## 14. Technology and Architecture

Use a modern, reliable and scalable technology stack.

Preferred stack:

- Next.js with App Router.
- TypeScript.
- Tailwind CSS.
- Supabase.
- PostgreSQL database.
- Supabase Authentication.
- Supabase Storage for property photographs.
- Server-side rendering.
- Vercel-compatible deployment.

If an alternative stack is necessary, explain the reason before changing it.

Create a proper relational database architecture for:

- Properties.
- Property photographs.
- Property types.
- Locations.
- Features.
- Property-feature relationships.
- Enquiries.
- Client requirements.
- Administrator accounts.
- Website settings.
- SEO metadata.
- Activity logs.

Prepare the architecture for future expansion to multiple agents, agent profiles, role-based permissions and external property feed integrations.

Initially, all properties will be added manually through the admin dashboard.

Do not require an external RE/MAX property feed or API for the initial version.

## 15. Security and GDPR

Implement:

- Secure administrator authentication.
- Role-based access control.
- Database row-level security.
- Server-side input validation.
- Secure file uploads.
- File type and size validation.
- Protection against SQL injection and XSS.
- Rate limiting.
- Spam protection.
- Secure environment variables.
- HTTPS-ready deployment.
- GDPR-compliant personal data handling.
- Configurable data retention.
- Cookie consent for non-essential tracking.
- Lead deletion and export functionality.
- Database backup and recovery procedures.

Never expose private API keys or database service credentials in frontend code.

Never use browser localStorage as the primary database for properties or client enquiries.

## 16. Performance

Optimise the website for excellent Core Web Vitals.

Use:

- Responsive image sizes.
- WebP or AVIF image delivery.
- Lazy loading below the fold.
- Efficient database queries.
- Database indexes.
- Server-side caching.
- Minimal JavaScript.
- Optimised fonts.
- Pagination or efficient incremental loading.
- Accessible navigation and forms.

Target excellent Lighthouse performance, accessibility, best practices and SEO scores on mobile and desktop.

## 17. Future Expansion

Prepare the architecture to support:

- Multiple real estate agents.
- Individual agent profiles.
- Agent-specific enquiries.
- Property assignment.
- Commission tracking.
- Multilingual content.
- Saved searches.
- Property alerts.
- Client accounts.
- Property comparison.
- External property feeds.
- CRM integrations.
- Email marketing.
- AI-powered property matching.

Do not unnecessarily complicate the initial version with these features. Prepare the architecture so they can be added later.

## 18. Development and Delivery Instructions

Start by designing the complete website architecture and visual design system.

Then build the actual working application.

Deliver:

1. Complete frontend.
2. Complete backend.
3. Database schema and migrations.
4. Secure admin authentication.
5. Functional property management dashboard.
6. Functional lead management dashboard.
7. Working property search and filters.
8. WhatsApp integration.
9. SEO and structured data implementation.
10. Responsive mobile and desktop layouts.
11. Environment variable configuration.
12. Administrator account setup instructions.
13. Deployment instructions.
14. Domain connection instructions.
15. Testing and verification checklist.
16. Complete editable source code.

Do not leave non-functional buttons, placeholder functionality, fake database connections or simulated form submissions.

If external credentials or services are required, clearly identify them and provide precise setup instructions.

Use placeholder content only when absolutely necessary and clearly identify it as placeholder content.

Do not publish invented properties, prices, reviews or testimonials.

Use the uploaded original RE/MAX Elysium logo and real property photographs.

Make sensible professional design decisions independently. Ask questions only when essential information is missing.

The final result must be a real, working, professional real estate platform that RE/MAX Elysium can use commercially, not simply a demonstration website.

Build RE/MAX Elysium as a premium, modern, technology-driven real estate brand in Malta.

RE/MAX Elysium — The Art of Living.

## IMPORTANT DEVELOPMENT STRATEGY

Treat this master prompt as the permanent project specification and single source of truth throughout development.

Do not attempt to build the entire platform in a single response.

Divide development into logical phases. Complete, test and verify each phase before proceeding to the next.

Maintain consistent architecture, database structure, branding and design throughout the entire project.

Never remove, simplify or replace previously implemented functionality without my explicit approval.

Prioritise exceptional visual quality, mobile usability, real functionality, security, performance and long-term scalability.

Do not declare the website production-ready until all essential functionality has been implemented and tested.

The objective is not to create a prototype. The objective is to build a commercially operational, premium real estate platform for RE/MAX Elysium.
