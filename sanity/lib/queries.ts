import { groq } from 'next-sanity'

// Get all news posts
export const newsPostsQuery = groq`
  *[_type == "newsPost"] | order(publishedAt desc) {
    _id,
    title,
    slug,
    summary,
    "bodyText": pt::text(body[0...3]),
    "category": category->title,
    country,
    mainImage,
    publishedAt,
    featured
  }
`

// Get single news post by slug
export const newsPostBySlugQuery = groq`
  *[_type == "newsPost" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    summary,
    "bodyText": pt::text(body[0...3]),
    "category": category->title,
    country,
    mainImage,
    body,
    "pdfUrl": pdf.asset->url,
    publishedAt,
    featured,
    seo
  }
`

// Get news posts by country
export const newsPostsByCountryQuery = groq`
  *[_type == "newsPost" && country == $country] | order(publishedAt desc) {
    _id,
    title,
    slug,
    summary,
    "bodyText": pt::text(body[0...3]),
    "category": category->title,
    country,
    mainImage,
    publishedAt,
    featured
  }
`

// Get news posts by category
export const newsPostsByCategoryQuery = groq`
  *[_type == "newsPost" && category->title == $category] | order(publishedAt desc) {
    _id,
    title,
    slug,
    summary,
    "bodyText": pt::text(body[0...3]),
    "category": category->title,
    country,
    mainImage,
    publishedAt,
    featured
  }
`

// Get featured news posts
export const featuredNewsPostsQuery = groq`
  *[_type == "newsPost" && featured == true] | order(publishedAt desc) [0...3] {
    _id,
    title,
    slug,
    summary,
    "bodyText": pt::text(body[0...3]),
    "category": category->title,
    country,
    mainImage,
    publishedAt,
    featured
  }
`

// Get all categories
export const categoriesQuery = groq`
  *[_type == "category"] | order(title asc) {
    _id,
    title,
    slug,
    description
  }
`

// Get management team members in display order
export const managementMembersQuery = groq`
  *[_type == "managementMember"] | order(orderRank asc) {
    _id,
    name,
    title,
    bio,
    photo
  }
`

// Get all certificate/license/membership documents
export const certificateDocumentsQuery = groq`
  *[_type == "certificateDocument"] | order(title asc) {
    _id,
    title,
    category,
    country,
    year,
    expiryDate,
    summary,
    "fileUrl": file.asset->url,
    coverImage
  }
`

// Get all job postings currently open for applications
export const jobPostingsQuery = groq`
  *[_type == "jobPosting" && isActive == true && (!defined(applicationDeadline) || applicationDeadline >= now())]
    | order(featured desc, coalesce(applicationDeadline, "9999-12-31T00:00:00Z") asc, publishedAt desc) {
    _id,
    title,
    slug,
    featured,
    country,
    city,
    "department": department->name,
    employmentType,
    summary,
    responsibilities,
    requirements,
    publishedAt,
    applicationDeadline
  }
`

// Published news post slugs for the sitemap (drafts excluded)
export const sitemapNewsPostsQuery = groq`
  *[_type == "newsPost" && !(_id in path("drafts.**")) && defined(slug.current)] {
    "slug": slug.current,
    publishedAt
  }
`

// Get one open job posting by its URL slug
export const jobPostingBySlugQuery = groq`
  *[_type == "jobPosting" && slug.current == $slug && isActive == true && (!defined(applicationDeadline) || applicationDeadline >= now())][0] {
    _id,
    title,
    slug,
    country,
    city,
    "department": department->name,
    employmentType,
    summary,
    responsibilities,
    requirements,
    publishedAt,
    applicationDeadline
  }
`
