// Short description shown under each industry on the country industries pages.
// Kenya and Uganda are keyed by industry id (see industry-clients.ts); Tanzania uses the shared industry slugs.
// Industries not listed here keep their existing description.

export const kenyaIndustryDescriptions: Record<string, string> = {
  'diplomatic-missions': `Discreet, protocol-aligned protection for embassies, consular residences, and diplomatic personnel. We integrate vetted officers, strict access screening, and rapid incident response tailored to diplomatic protocols and security requirements.`,
  hospitals: `Balancing open public access with strict protection for patients, medical staff, pharmaceuticals, and restricted wards. We deploy trained healthcare security teams, visitor management, and calm de-escalation protocols that keep clinical operations running smoothly.`,
  'schools-institutions': `Creating safe, welcoming campuses where students, faculty, and visitors can focus on learning. We support educational facilities with controlled gate access, visitor verification, perimeter patrols, and coordinated emergency response.`,
  'financial-institutions': `End-to-end protection for banking halls, ATMs, cash centres, and high-value transit operations. We combine specialized guarding, electronic surveillance, alarm response, and secure cash management to safeguard staff, customers, and financial assets.`,
  hotels: `Protecting guests, staff, and property while preserving a seamless guest experience. We provide discreet front-of-house presence, parking and event security, access control, and back-of-house monitoring across hotels and resorts.`,
  multinationals: `Scalable, compliance-driven security for regional headquarters and multi-site enterprises. We align trained personnel, integrated technology, and risk-based standard operating procedures to protect employees, facilities, and daily operations.`,
  ngos: `Adaptable security built for dynamic operating environments, from urban offices to remote field missions. We deliver tailored guarding, journey risk management, access control, and specialized support to protect humanitarian staff and critical assets.`,
  'other-industries': `Customised risk mitigation for retail chains, commercial complexes, industrial parks, and logistics hubs. We combine on-site guarding, remote monitoring, GPS tracking, and rapid response calibrated to each facility's operational profile.`,
}

export const ugIndustryDescriptions: Record<string, string> = {
  'diplomatic-missions': `Dependable security engineered for diplomatic environments. From embassy perimeters and residential compounds to VIP movement and visitor screening, we deliver seamless protection that upholds diplomatic protocol and operational discretion.`,
  'financial-institutions': `Safeguarding high-traffic banking environments, cash operations, and sensitive financial infrastructure. We support banks and microfinance institutions with disciplined guarding, access control, alarm response, and secure cash-in-transit solutions that maintain uninterrupted service.`,
  'health-care': `Protecting hospitals, clinics, medical supplies, and restricted zones without disrupting patient care. We combine trained personnel, structured visitor screening, surveillance, and clear emergency procedures to support safe healthcare delivery.`,
  'hotels-hospitality': `Unobtrusive security designed around guest comfort and brand reputation. We provide attentive guarding, perimeter and parking surveillance, event security, and access control across entrances, guest floors, and service areas.`,
  logistics: `Securing the end-to-end movement and storage of cargo, fleets, and heavy equipment. We integrate warehouse guarding, yard access control, GPS fleet tracking, and rapid response to prevent pilferage, hijackings, and unauthorised access.`,
  manufacturing: `Comprehensive perimeter-to-floor protection for factories, processing plants, and industrial warehouses. We deploy trained guards, strict gate and loading-bay controls, and continuous surveillance to safeguard workers, raw materials, machinery, and production lines.`,
  ngos: `Flexible, field-ready security supporting development agencies and non-profits across offices and project sites. We provide risk assessments, site guarding, access control, and specialized protective services tailored to changing field conditions.`,
  'other-industries': `Tailored protection across commercial offices, retail outlets, residential estates, and industrial sites. We blend trained security officers, electronic monitoring, tracking, and rapid response to match each client's specific risk exposure.`,
}

export const tanzaniaIndustryDescriptions: Record<string, string> = {
  'financial-institutions': `Robust security solutions built to protect customers, banking teams, cash reserves, and critical infrastructure. We combine specialized branch guarding, ATM monitoring, alarm response, and cash management to ensure safe, continuous banking operations.`,
  'government-institutions': `Structured, dependable protection for public offices, civic facilities, officials, and visitors. We provide disciplined security personnel, access screening, surveillance, and orderly crowd and incident management tailored to public-sector environments.`,
  'diplomatic-missions': `High-standard, low-profile security for embassies, diplomatic missions, and official residences. We pair vetted security teams with controlled access, perimeter surveillance, and rapid response protocols that respect diplomatic sensitivity.`,
  hospitals: `Maintaining safe, orderly environments across hospitals and medical centres while keeping care accessible. We support healthcare providers with trained security officers, access control for sensitive areas, surveillance, and swift incident response.`,
  'schools-institutions': `Dedicated campus security that protects students, educators, visitors, and institutional property. We deliver visitor management, perimeter security, controlled entry points, and proactive incident response across schools, colleges, and universities.`,
  hotels: `Welcoming, vigilant protection for hotels, resorts, and conference venues. We integrate discreet guarding, access control, surveillance, and event security across guest areas, parking facilities, and back-of-house operations.`,
  multinationals: `Consistent, enterprise-grade protection across multi-location corporate operations. We unify trained personnel, modern security technology, and standardized risk procedures to safeguard people, facilities, and business continuity.`,
  ngos: `Responsive security frameworks designed around the realities of humanitarian and field operations. We provide site guarding, access control, risk advisory, and specialized protection for personnel, visitors, and operational assets.`,
  'other-industries': `Site-specific security strategies for commercial, industrial, retail, and supply-chain operations. We combine physical guarding, electronic surveillance, access control, tracking, and rapid response aligned with each site's operational risks.`,
}
