AFRINET

One platform. Two marketplaces. Built for Nigeria.

AFRINET is a unified, mobile-ready marketplace platform bringing local services and commerce together. The first release focuses on two connected products:

- NaijaFix — discover, compare, book, and manage trusted service professionals.
- NaijaTrade — discover products, connect with sellers, place orders, and follow fulfilment.

The two experiences share one account, search experience, messaging layer, notifications, and platform foundation while keeping their business workflows distinct.

«Project scope: Web application first, designed responsively for mobile and ready to be packaged as Android and iOS apps. The initial release is limited to NaijaFix and NaijaTrade.»

---

Product vision

Make it easier for people and businesses in Nigeria to find reliable services and trade products online through one accessible platform.

NaijaFix — services marketplace

For customers:

- Browse service categories and provider profiles.
- Search and filter by service, location, availability, and other relevant criteria.
- Review provider information, portfolios, and customer feedback.
- Request a quote, discuss job details, and create a booking.
- Follow booking and job status and keep a record of completed work.

For service providers:

- Create and manage a professional profile.
- Publish service listings, coverage areas, pricing guidance, and portfolio items.
- Receive enquiries and quote requests.
- Manage bookings, job progress, and customer communication.
- Build a reputation through verified platform activity and reviews.

NaijaTrade — products marketplace

For buyers:

- Browse stores, product categories, and product details.
- Search and filter listings.
- Contact sellers and ask product questions.
- Create orders and view order status.
- Access order and delivery updates.

For sellers:

- Create and manage a storefront.
- Publish and update product listings, images, prices, and stock.
- Manage enquiries and incoming orders.
- Update fulfilment and delivery progress.
- View a simple sales and inventory overview.

Shared platform capabilities

- Account registration, sign-in, and profile management.
- Role-aware customer, service-provider, and seller experiences.
- Unified search entry point with separate NaijaFix and NaijaTrade results.
- Secure in-app conversations and notifications.
- Reviews and ratings tied to eligible platform activity.
- Responsive layouts and accessible interactions.
- Administrative tools, moderation, and support workflows.
- A payment foundation designed for safe server-side payment verification.

Features will be released in stages. A feature described in this README is part of the product plan; it should not be considered implemented until it exists, is tested, and is documented as available.

---

Product principles

1. Trust and safety first — protect accounts, personal information, conversations, and transactions.
2. Clear marketplace boundaries — service bookings and product orders have separate states and rules.
3. Mobile-first usability — core journeys must work well on small screens and slower connections.
4. Transparent pricing — show users the applicable price, fees, and payment status before confirmation.
5. Secure by default — enforce authorization in the backend and database, not only in the interface.
6. Incremental delivery — build, test, and deploy in small verifiable stages.

---

Planned technology

Area| Planned technology
Frontend| React, TypeScript, Vite
UI| Responsive component system, CSS, Lucide icons
Backend platform| Supabase
Database| Supabase PostgreSQL
Authentication| Supabase Auth
File storage| Supabase Storage
Server-side logic| Supabase Edge Functions where appropriate
Hosting and deployment| Vercel
Source control| GitHub
Mobile delivery| Capacitor after the responsive web experience is stable

The browser application will use only a Supabase publishable/anon key. Service-role keys, database passwords, payment secrets, and other privileged credentials must never be shipped to the frontend.

---

Architecture overview

AFRINET is one application with shared platform services and two bounded marketplace domains.

AFRINET
├── Shared platform
│   ├── Authentication and profiles
│   ├── Roles and permissions
│   ├── Search
│   ├── Messaging
│   ├── Notifications
│   ├── Reviews and moderation
│   └── Administration and support
│
├── NaijaFix
│   ├── Service categories and listings
│   ├── Provider profiles
│   ├── Quote requests
│   ├── Bookings and job lifecycle
│   └── Service reviews
│
└── NaijaTrade
    ├── Stores and seller profiles
    ├── Product categories and listings
    ├── Inventory
    ├── Orders and order items
    └── Fulfilment and delivery lifecycle

The frontend must not be treated as the security boundary. Every sensitive operation must be validated by trusted server-side logic and database policies. Marketplace-specific data and state transitions must be authorized for the relevant user and role.

---

Repository structure

The codebase will grow into a structure similar to:

afrinet/
├── public/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── auth/
│   │   ├── profiles/
│   │   ├── search/
│   │   ├── messaging/
│   │   ├── notifications/
│   │   ├── naijafix/
│   │   ├── naijatrade/
│   │   └── admin/
│   ├── lib/
│   ├── hooks/
│   ├── styles/
│   └── types/
├── supabase/
│   ├── migrations/
│   ├── functions/
│   └── seed/
├── .env.example
├── README.md
└── package.json

This is the intended organization, not a claim that these directories or features already exist.

---

Security and data protection

Security requirements for every implementation:

- Enable Row Level Security (RLS) on every table exposed through the Supabase API.
- Write least-privilege policies for each operation: select, insert, update, and delete.
- Use trusted database roles or server-verified claims for privileged authorization. Never authorize users based on editable profile metadata.
- Users may update only fields and records they are permitted to control.
- Keep private information and internal moderation data inaccessible to other users.
- Validate ownership, prices, quantities, booking availability, and order transitions on the server.
- Never trust totals, payment status, provider identity, or role values supplied by the browser.
- Verify payment callbacks/webhooks server-side and make financial operations idempotent.
- Restrict file uploads by user, file type, size, and storage path; use private buckets for private content.
- Apply rate limits and abuse protections to authentication, messaging, reviews, and marketplace actions.
- Do not commit secrets, access tokens, private keys, or production environment files.

Any security-sensitive feature must include tests or a documented verification procedure before release.

---

Environment configuration

Create a local ".env" file from ".env.example" when the application scaffold is added.

Expected public frontend variables:

VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=

Only public client configuration belongs in "VITE_*" variables. Server secrets must be configured in the relevant hosting or Supabase secret manager and accessed only by trusted server-side code.

Never commit a populated ".env" file.

---

Development roadmap

Phase 1 — Foundation

- Establish the React + TypeScript + Vite application.
- Configure routing, shared layout, responsive design system, and error handling.
- Connect the dedicated AFRINET Supabase project.
- Add environment validation and development documentation.
- Set up linting, type-checking, and build verification.

Phase 2 — Identity and shared services

- Implement registration, sign-in, sign-out, and account recovery.
- Build protected profiles and role-aware navigation.
- Establish secure messaging and notification foundations.
- Add shared search and moderation foundations.

Phase 3 — NaijaFix

- Build service categories, provider profiles, and service listings.
- Implement quote requests and booking lifecycle.
- Add provider job management and customer feedback.

Phase 4 — NaijaTrade

- Build stores, product categories, and product listings.
- Implement inventory and order lifecycle.
- Add buyer/seller communication and fulfilment updates.

Phase 5 — Payments and operations

- Add server-verified payment workflows and transaction records.
- Add admin tools, reports, support, and abuse handling.
- Test permissions, edge cases, and recovery flows.

Phase 6 — Release readiness

- Complete accessibility, responsive, performance, and security checks.
- Configure production deployment and monitoring.
- Validate mobile browser behaviour.
- Package the stable web application for Android/iOS using Capacitor.

---

Local development

Once the application scaffold and dependencies are committed:

npm install
npm run dev

Use the scripts defined in "package.json" for linting, type-checking, testing, and production builds. Do not assume a script exists until it has been added to the project.

---

Quality checklist

Before merging or releasing a feature:

- [ ] TypeScript checks pass.
- [ ] Production build succeeds.
- [ ] Core user journey has been tested on mobile and desktop.
- [ ] Loading, empty, error, and success states are handled.
- [ ] Authorization is enforced server-side and by RLS where applicable.
- [ ] Inputs and uploaded files are validated.
- [ ] No secrets or private data are exposed.
- [ ] Relevant automated tests or repeatable manual checks pass.
- [ ] Documentation is updated.

---

Project boundaries

- AFRINET is a standalone project and must remain separate from other applications and Supabase projects.
- Do not copy another product's source code, database, credentials, secrets, or production data into AFRINET.
- Keep the first release focused on NaijaFix and NaijaTrade.
- Do not represent planned features as live or production-ready until implementation and verification are complete.

---

Status

Current stage: Project foundation and documentation.

The dedicated AFRINET Supabase project has been provisioned. Application code, database migrations, RLS policies, and marketplace workflows are to be added and verified in subsequent implementation steps.

---

Ownership

Repository: "lemakcompany26-ai/afrinet" (https://github.com/lemakcompany26-ai/afrinet)

AFRINET is developed as an independent platform. Update this section with official company, support, and legal contact details before public launch.
