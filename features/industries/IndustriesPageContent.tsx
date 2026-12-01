import fs from 'fs'
import path from 'path'
import IndustriesHero from '@/features/industries/IndustriesHero'
import IndustriesAccordion from '@/features/industries/IndustriesAccordion'
import WhyChooseUs from '@/features/home/WhyChooseUs'
import FloatingWhatsApp from '@/components/ui/FloatingWhatsApp'
import SectionSeparator from '@/components/ui/SectionSeparator'
import { industriesData, resolveIndustryData } from '@/data/industries-data'
import { countryIndustries, type CountryCodeWithIndustries } from '@/data/industry-clients'
import { kenyaIndustryDescriptions, ugIndustryDescriptions, tanzaniaIndustryDescriptions } from '@/data/industry-descriptions'
import IndustriesCta from '@/features/industries/IndustriesCta'
import type { CountryContact } from '@/data/countries-data'

// Some industry images referenced in the data haven't been uploaded yet —
// fall back to a solid placeholder rather than showing a broken image.
const PLACEHOLDER_IMAGE = '/images/ke/placeholder.png'
function resolveImage(imagePath: string): string {
    if (!imagePath.startsWith('/images/')) return imagePath
    const fullPath = path.join(process.cwd(), 'public', imagePath)
    return fs.existsSync(fullPath) ? imagePath : PLACEHOLDER_IMAGE
}

interface IndustriesPageContentProps {
    /** Present when rendered under /[country]/industries, so the WhatsApp
     * button and header stay scoped to that country instead of the group. */
    country?: CountryContact
    /** Country code for the country's own industries and clients (ke, ug) */
    countryCode?: string
}

export default function IndustriesPageContent({ country, countryCode }: IndustriesPageContentProps) {
    // Kenya and Uganda have their own industries and clients; Tanzania uses the shared list until its data is ready
    const ownIndustries = countryCode && countryCode in countryIndustries
        ? countryIndustries[countryCode as CountryCodeWithIndustries]
        : undefined

    // Country-specific descriptions, keyed by industry id (Kenya, Uganda) or slug (Tanzania)
    const countryDescriptions: Record<string, string> =
        countryCode === 'ke' ? kenyaIndustryDescriptions
        : countryCode === 'ug' ? ugIndustryDescriptions
        : countryCode === 'tz' ? tanzaniaIndustryDescriptions
        : {}

    const industries = Object.entries(industriesData).map(([slug, data]) => {
        const resolved = resolveIndustryData(data, 'East Africa', '')
        return {
            slug,
            industryName: resolved.industryName,
            industryIcon: resolved.industryIcon,
            image: resolveImage(resolved.cardImage ?? resolved.heroImage),
            description: resolved.overviewDescription,
            services: resolved.services,
        }
    })

    return (
        <>
            <IndustriesHero />
            <div className="relative">
                {country ? (
                    <WhyChooseUs
                        countryName={country.name}
                        title=""
                        subtitle=""
                        backgroundColor="bg-light-grey"
                        compact
                        accordionItems={ownIndustries
                            ? ownIndustries.map((industry) => ({
                                id: industry.id,
                                title: industry.title,
                                description: countryDescriptions[industry.id] ?? (industry.descriptionFrom
                                    ? industriesData[industry.descriptionFrom]?.overviewDescription ?? ''
                                    : ''),
                                clients: industry.clients,
                            }))
                            : industries.map((industry) => ({
                                id: industry.slug,
                                title: industry.industryName,
                                description: countryDescriptions[industry.slug] ?? industry.description,
                                image: industry.image,
                            }))}
                        image={industries[0]?.image}
                    />
                ) : (
                    <IndustriesAccordion industries={industries} />
                )}
            </div>
            {country ? <IndustriesCta /> : null}
            {country ? (
                <FloatingWhatsApp
                    singleCountry={true}
                    country={country.name}
                    phone={country.whatsapp}
                    url={country.whatsappUrl}
                    flag={country.flag}
                />
            ) : (
                <FloatingWhatsApp />
            )}
        </>
    )
}
