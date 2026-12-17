import { client } from '@/sanity/lib/client'
import { truncateSummary } from '@/lib/news-summary'
import {
  newsPostsQuery,
  newsPostBySlugQuery,
  newsPostsByCountryQuery,
  newsPostsByCategoryQuery,
  featuredNewsPostsQuery,
  categoriesQuery,
  certificateDocumentsQuery,
  managementMembersQuery,
  jobPostingsQuery,
  jobPostingBySlugQuery,
} from '@/sanity/lib/queries'

export interface ManagementMemberDoc {
  _id: string
  name: string
  title: string
  bio?: string
  photo?: any
}

export interface NewsPost {
  _id: string
  title: string
  slug: { current: string }
  summary: string
  category: string
  country: string
  mainImage: any
  body?: any
  pdfUrl?: string
  publishedAt: string
  featured: boolean
  seo?: {
    metaTitle?: string
    metaDescription?: string
    keywords?: string[]
  }
}

export interface Category {
  _id: string
  title: string
  slug: { current: string }
  description?: string
}

export interface CertificateDocument {
  _id: string
  title: string
  category: 'CERTIFICATION' | 'MEMBERSHIP' | 'LICENSE'
  country: 'Kenya' | 'Uganda' | 'Tanzania'
  year?: string
  expiryDate?: string
  summary?: string
  fileUrl: string
  coverImage?: any
}

export interface JobPosting {
  _id: string
  title: string
  slug?: { current: string }
  featured?: boolean
  country: 'Kenya' | 'Uganda' | 'Tanzania'
  city: string
  department: string
  employmentType: string
  summary: string
  responsibilities?: string[]
  requirements?: string[]
  publishedAt: string
  applicationDeadline?: string
}

// Use the editor's summary, or build one from the start of the article when it is empty
function withSummary<T extends { summary?: string; bodyText?: string }>(post: T): T {
  const { bodyText, ...rest } = post
  return {
    ...rest,
    summary: post.summary?.trim() || truncateSummary(bodyText ?? '', 200),
  } as T
}

// Fetch all news posts
export async function getAllNewsPosts(): Promise<NewsPost[]> {
  const posts = await client.fetch(newsPostsQuery)
  return posts.map(withSummary)
}

// Fetch single news post by slug
export async function getNewsPostBySlug(slug: string): Promise<NewsPost | null> {
  const post = await client.fetch(newsPostBySlugQuery, { slug })
  return post ? withSummary(post) : null
}

// Fetch news posts by country
export async function getNewsPostsByCountry(country: string): Promise<NewsPost[]> {
  const posts = await client.fetch(newsPostsByCountryQuery, { country })
  return posts.map(withSummary)
}

// Fetch news posts by category
export async function getNewsPostsByCategory(category: string): Promise<NewsPost[]> {
  const posts = await client.fetch(newsPostsByCategoryQuery, { category })
  return posts.map(withSummary)
}

// Fetch featured news posts
export async function getFeaturedNewsPosts(): Promise<NewsPost[]> {
  const posts = await client.fetch(featuredNewsPostsQuery)
  return posts.map(withSummary)
}

// Fetch all categories
export async function getAllCategories(): Promise<Category[]> {
  return await client.fetch(categoriesQuery)
}

// Fetch all certificate/license/membership documents
export async function getAllCertificateDocuments(): Promise<CertificateDocument[]> {
  return await client.fetch(certificateDocumentsQuery)
}

// Fetch management team members in display order
export async function getAllManagementMembers(): Promise<ManagementMemberDoc[]> {
  return await client.fetch(managementMembersQuery)
}

// Fetch all roles marked open for applications
export async function getAllJobPostings(): Promise<JobPosting[]> {
  return await client.fetch(jobPostingsQuery)
}

// Fetch one open job posting by slug
export async function getJobPostingBySlug(slug: string): Promise<JobPosting | null> {
  return await client.fetch(jobPostingBySlugQuery, { slug })
}
