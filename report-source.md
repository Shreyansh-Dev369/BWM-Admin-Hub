# BWM Admin Platform: B2B and B2C Operations Research

**Audience:** BWM product and operations team  
**Scope:** India-focused B2B recycling partners and B2C doorstep collection workflows  
**Research date:** 28 August 2026

## Executive direction

Build BWM as two connected operating systems rather than one generic vendor database:

- **B2B:** compliance-led sourcing, bulk pickup, material traceability, invoices and settlement.
- **B2C:** fast pickup execution, customer identity/OTP handover, QC/weight proof, and clear payout status.

The admin panel should record a partner’s exact operating role and only prompt for registrations that apply to that role. It must make expiry, document verification, proof of pickup and financial exceptions visible in work queues.

## Evidence and implications

### 1. B2B e-waste needs role-aware compliance controls

The CPCB E-Waste FAQ states that registered producers, recyclers and refurbishers can collect e-waste. It also says a recycler must retain records of collected, dismantled, recycled and onward-sent material for verification/audit. The same FAQ identifies CPCB registration and state pollution-control documents as relevant for recycler/refurbisher registration.

**BWM implication:** Record partner role (collector, aggregator, recycler, refurbisher, PRO), EPR registration reference, SPCB consent/authorisation reference and expiry separately. Do not mark these requirements as universally mandatory for every collector.

Sources: [CPCB E-Waste FAQ](https://cpcb.nic.in/uploads/Projects/E-Waste/FAQ_ewaste_23012024.pdf), [CPCB E-Waste Rules notice](https://cpcb.nic.in/openpdffile.php?id=UmVwb3J0RmlsZS8xNTQ2XzE2ODY4Mjg5MzZfbWVkaWFwaG90bzE2OTYwLnBkZg%3D%3D).

### 2. EPR evidence must be invoice-linked and auditable

CPCB’s June 2023 notice says e-waste recyclers must generate EPR certificates on the EPR portal and maintain records of end-product sales and e-waste purchases through GST-linked invoices; producers accept GST-linked invoices as proof of recycling.

**BWM implication:** B2B partner records need an invoice workflow flag, document vault, expiry alerts and per-booking material-traceability fields. Finance should surface missing invoice/IRN and evidence exceptions before settlement.

Source: [CPCB notice on EPR certificates and GST-linked invoices](https://cpcb.nic.in/openpdffile.php?id=UmVwb3J0RmlsZXMvMTU0Nl8xNjg2ODI4OTM2X21lZGlhcGhvdG8xNjk2MC5wZGY%3D).

### 3. Battery and plastics require material-specific handling

The Battery Waste Management Rules cover all battery types, require transactions to be recorded and submitted on the portal, and provide for audits. CPCB’s plastic guidance says EPR certificates for plastic packaging waste may be issued only by registered plastic waste processors.

**BWM implication:** Material selection must distinguish batteries, e-waste, plastic and other streams. The matching engine should only route regulated materials to partners whose role/documents permit it; the operations dashboard should show exceptions.

Sources: [Battery Waste Management Rules, 2022](https://cpcb.nic.in/uploads/hwmd/Battery-WasteManagementRules-2022.pdf), [CPCB plastic-waste assessment guidance](https://cpcb.nic.in/uploads/plasticwaste/EC_Regime_PWM.pdf).

### 4. B2C needs a verified handover and quality-control loop

Cashify describes condition checks, refurbishment where possible and responsible recycling through authorised partners; it also frames certified data destruction as an important part of e-waste disposal.

**BWM implication:** B2C pickup controls should capture customer OTP, photo and weight proof, QC decision, final price acceptance/rejection, payout method, and whether IT assets require a data-sanitisation certificate. These controls should gate final payout rather than merely documenting it after the fact.

Source: [Cashify: responsible e-waste disposal and data destruction](https://www.cashify.in/hidden-cost-of-old-smartphone-why-proper-e-waste-disposal-matters).

### 5. Finance must recognize invoice timing as an operational risk

The GST e-Invoice portal says that businesses with AATO of INR 10 crore or more must report e-invoices within 30 days, effective 1 April 2025; older documents are rejected for IRN generation.

**BWM implication:** Keep an e-invoice/IRN workflow field for applicable B2B partners and present ageing alerts in the transaction and settlement queue. This is an operational control, not a statement that every BWM partner is subject to e-invoicing.

Source: [GST e-Invoice reporting-time advisory](https://einvoice6.gst.gov.in/content/revised-time-limit-for-e-invoice-reporting-for-businesses-with-aato-of-%E2%82%B910-crores-above/).

## Product changes implemented in this iteration

1. B2B vendor onboarding: legal entity, company PAN, CIN/registration number, partner role, EPR reference, SPCB authorisation, authorisation expiry, invoice workflow and data-destruction certificate capability.
2. B2C vendor onboarding: supported payout modes, customer OTP at handover, photo/weight proof requirement.
3. Vendor profile: a dedicated B2B compliance / B2C pickup-rules review tab.
4. Main dashboard: an operations control centre linking admins directly to compliance, dispatch and settlement workspaces.
5. Existing vendor lifecycle tooling remains: document review, fraud/blacklist controls, wallet/deposit controls and order history.

## Recommended next implementation phases

1. Integrate verified registration and GST lookups through authorised providers; do not treat free-text IDs as verified.
2. Add per-booking chain-of-custody events, weights, QC photos, price revision approvals and certificate attachments.
3. Add expiry-based compliance queues and hard routing blocks for materials requiring missing authorisations.
4. Build role-based permissions for compliance, operations and finance staff, with audit logs.
5. Replace browser storage/mock data with a secured backend, encryption for KYC documents, retention controls and real payment/invoice integrations.

## Limitations

This is product research, not legal advice. Registration and authorisation applicability changes by material, partner role, jurisdiction and current rules. BWM should obtain India-qualified legal/compliance review before enforcing automated eligibility decisions.
