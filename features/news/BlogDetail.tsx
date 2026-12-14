'use client'

import { useMemo, useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { Icon } from '@iconify/react'
import Image from 'next/image'
import { Link } from 'next-view-transitions'
import { usePathname } from 'next/navigation'

import { PortableText } from '@portabletext/react'
import { urlFor } from '@/sanity/lib/image'
import { NewsPost } from '@/lib/sanity'
import DocumentPreviewModal from '@/features/about/default/DocumentPreviewModal'

// --- Types ---

interface Heading {
    id: string
    text: string
    level: string
}

interface ImageModalProps {
    images: any[]
    currentIndex: number
    onClose: () => void
    onNext: () => void
    onPrev: () => void
}

// --- Auxiliary Components ---

const ImageModal = ({ images, currentIndex, onClose, onNext, onPrev }: ImageModalProps) => {
    const currentImage = images[currentIndex]

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') onNext()
        if (e.key === 'ArrowLeft') onPrev()
        if (e.key === 'Escape') onClose()
    }, [onNext, onPrev, onClose])

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [handleKeyDown])

    if (!currentImage) return null

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 bg-black/95 flex items-center justify-center p-4 md:p-10"
        >
            <div className="absolute inset-0 cursor-zoom-out" onClick={onClose} />

            <motion.div
                key={currentIndex}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="relative w-full h-full z-10 pointer-events-none"
            >
                <Image
                    src={urlFor(currentImage).url()}
                    alt="Gallery zoom"
                    fill
                    className="object-contain"
                    priority
                />
            </motion.div>

            {/* Navigation Controls */}
            {images.length > 1 && (
                <>
                    <button
                        onClick={(e) => { e.stopPropagation(); onPrev(); }}
                        className="absolute left-6 top-1/2 -translate-y-1/2 text-white bg-white/10 p-4 rounded-full hover:bg-white/20 transition-all z-20 group"
                    >
                        <Icon icon="mdi:chevron-left" className="w-10 h-10 group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onNext(); }}
                        className="absolute right-6 top-1/2 -translate-y-1/2 text-white bg-white/10 p-4 rounded-full hover:bg-white/20 transition-all z-20 group"
                    >
                        <Icon icon="mdi:chevron-right" className="w-10 h-10 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/40 text-[10px] font-black z-20 tracking-[0.4em] uppercase">
                        {currentIndex + 1} / {images.length}
                    </div>
                </>
            )}

            <button
                onClick={onClose}
                className="absolute top-6 right-6 text-white bg-white/10 p-3 rounded-full hover:bg-white/20 transition-colors z-20"
            >
                <Icon icon="mdi:close" className="w-8 h-8" />
            </button>
        </motion.div>
    )
}

function getShareLinks(url: string, title: string) {
    return {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
        linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
        whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
    }
}

// Share row for screens below xl, where the floating side bar is hidden
const InlineShare = ({ url, title }: { url: string; title: string }) => {
    const shareLinks = getShareLinks(url, title)
    const colors: Record<string, string> = {
        facebook: '#1877F2',
        twitter: '#000000',
        linkedin: '#0A66C2',
        whatsapp: '#25D366',
    }

    return (
        <div className="flex flex-wrap items-center gap-3 mt-12 xl:hidden">
            <span className="text-sm font-bold uppercase tracking-wide text-dark-charcoal mr-1">Share</span>
            {Object.entries(shareLinks).map(([platform, link]) => (
                <a
                    key={platform}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Share on ${platform}`}
                    className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: colors[platform] }}
                >
                    <Icon icon={platform === 'facebook' ? 'ri:facebook-fill' : `mdi:${platform === 'twitter' ? 'twitter' : platform}`} className="w-5 h-5 text-white" />
                </a>
            ))}
        </div>
    )
}

const SocialShare = ({ url, title }: { url: string; title: string }) => {
    const [isVisible, setIsVisible] = useState(false)
    useEffect(() => {
        const handleScroll = () => setIsVisible(window.scrollY > 400)
        window.addEventListener('scroll', handleScroll)
        return () => window.removeEventListener('scroll', handleScroll)
    }, [])

    const shareLinks = getShareLinks(url, title)

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="fixed left-6 top-1/2 transform -translate-y-1/2 z-50 hidden xl:flex flex-col gap-4"
                >
                    <div className="flex flex-col gap-3 bg-white/20 backdrop-blur-md rounded-2xl p-3 shadow-2xl border border-gray-100">
                        {Object.entries(shareLinks).map(([platform, link]) => (
                            <a
                                key={platform}
                                href={link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:scale-110 hover:-translate-y-1 shadow-xs"
                                style={{
                                    backgroundColor:
                                        platform === 'facebook' ? '#1877F2' :
                                            platform === 'twitter' ? '#000000' :
                                                platform === 'linkedin' ? '#0A66C2' :
                                                    platform === 'whatsapp' ? '#25D366' : '#F15522'
                                }}
                            >
                                <Icon icon={platform === 'facebook' ? 'ri:facebook-fill' : `mdi:${platform === 'twitter' ? 'twitter' : platform}`} className="w-5 h-5 text-white" />
                            </a>
                        ))}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}

const TableOfContents = ({ headings }: { headings: Heading[] }) => {
    const [activeId, setActiveId] = useState('')

    useEffect(() => {
        const timer = setTimeout(() => {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            setActiveId(entry.target.id);
                        }
                    });
                },
                {
                    rootMargin: '-150px 0px -70% 0px',
                    threshold: 0
                }
            );

            headings.forEach((h) => {
                const el = document.getElementById(h.id);
                if (el) observer.observe(el);
            });

            return () => observer.disconnect();
        }, 500);

        return () => clearTimeout(timer);
    }, [headings]);

    if (headings.length === 0) return null

    return (
        <div className="sticky top-32 self-start hidden lg:block w-64 pr-8 border-r border-gray-100">
            <h4 className="text-md font-bold capitalize mb-6">Table of Contents</h4>
            <nav className="space-y-4">
                {headings.map((h) => (
                    <a
                        key={h.id}
                        href={`#${h.id}`}
                        onClick={(e) => { e.preventDefault(); document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' }) }}
                        className={`block text-sm transition-all hover:text-primary-orange ${activeId === h.id ? 'text-primary-orange font-black translate-x-2' : 'text-gray-400 font-bold'
                            } ${h.level === 'h3' ? 'pl-4' : ''}`}
                    >
                        {h.text}
                    </a>
                ))}
            </nav>
        </div>
    )
}

const Gallery = ({ images, onImageClick }: { images: any[]; onImageClick: (img: any) => void }) => {
    if (!images || images.length === 0) return null
    const gridCols = images.length === 1 ? 'grid-cols-1' : images.length === 2 ? 'grid-cols-2' : 'grid-cols-2 md:grid-cols-3'

    return (
        <div className={`grid ${gridCols} gap-10 my-10`}>
            {images.map((img, idx) => {
                const ref = img?.asset?._ref || '';
                const dims = ref.split('-')[2];
                const [w, h] = dims ? dims.split('x').map(Number) : [null, null];
                const aspectRatio = w && h ? w / h : (images.length === 1 ? 16 / 9 : 1);

                return (
                    <div
                        key={idx}
                        onClick={() => onImageClick(img)}
                        className="relative w-full cursor-zoom-in group"
                        style={{
                            aspectRatio: images.length === 1 ? `${aspectRatio}` : (aspectRatio < 1 ? '1/1' : '1.2/1'),
                            maxHeight: images.length === 1 ? '70vh' : 'auto'
                        }}
                    >
                        <Image
                            src={urlFor(img).url()}
                            alt={img.alt || `Gallery image ${idx + 1}`}
                            fill
                            className="object-cover rounded-2xl shadow-xl transition-all duration-700 group-hover:scale-105"
                        />
                    </div>
                );
            })}
        </div>
    )
}

const PortableTextComponents = (onImageClick: (img: any) => void, onPdfClick: (url: string, title: string) => void) => ({
    types: {
        image: ({ value }: { value: any }) => {
            const ref = value?.asset?._ref || '';
            const dims = ref.split('-')[2];
            const [w, h] = dims ? dims.split('x').map(Number) : [null, null];

            return (
                <div className="my-12">
                    <Image
                        src={value ? urlFor(value).url() : '/images/misc/blog-placeholder'}
                        alt={value?.alt || 'Featured content image'}
                        width={w || 1200}
                        height={h || 800}
                        sizes="(max-width: 768px) 100vw, 1200px"
                        onClick={() => onImageClick(value)}
                        className="w-full h-auto block rounded-2xl shadow-lg cursor-zoom-in transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]"
                    />
                    {value.caption && (
                        <p className="mt-4 text-center text-xs font-bold text-gray-400 tracking-[0.2em] uppercase">
                            {value.caption}
                        </p>
                    )}
                </div>
            );
        },
        gallery: ({ value }: { value: any }) => <Gallery images={value.images} onImageClick={onImageClick} />,
    },
    block: {
        normal: ({ children }: any) => <p className="text-dark-charcoal/80 leading-relaxed mb-8 text-lg md:text-xl font-medium">{children}</p>,
        h1: ({ children }: any) => <h1 className="text-4xl md:text-5xl font-black text-dark-charcoal mt-24 mb-12 tracking-tight uppercase">{children}</h1>,
        h2: ({ children }: any) => {
            const id = children.toString().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
            return <h2 id={id} className="text-3xl md:text-4xl font-bold text-dark-charcoal pt-4 tracking-tight scroll-mt-32 capitalize">{children}</h2>
        },
        h3: ({ children }: any) => {
            const id = children.toString().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
            return <h3 id={id} className="text-2xl md:text-3xl font-bold text-dark-charcoal pt-4 tracking-tight scroll-mt-32">{children}</h3>
        },
        h4: ({ children }: any) => <h4 className="text-xl md:text-2xl font-bold text-dark-charcoal pt-4 tracking-tight scroll-mt-32">{children}</h4>,
        h5: ({ children }: any) => <h5 className="text-lg md:text-xl font-bold text-dark-charcoal pt-4 tracking-tight scroll-mt-32">{children}</h5>,
        h6: ({ children }: any) => <h6 className="text-base md:text-lg font-bold text-dark-charcoal pt-4 tracking-tight scroll-mt-32">{children}</h6>,
        blockquote: ({ children }: any) => (
            <blockquote className="border-l-10 border-primary-orange pl-10 py-6 my-14 bg-primary-orange/5 rounded-r-3xl italic text-2xl text-dark-charcoal font-bold shadow-xs">
                "{children}"
            </blockquote>
        ),
    },
    list: {
        bullet: ({ children }: any) => <ul className="list-disc pl-10 mb-8 space-y-4 text-dark-charcoal/80 text-lg md:text-xl font-medium">{children}</ul>,
        number: ({ children }: any) => <ol className="list-decimal pl-10 mb-8 space-y-4 text-dark-charcoal/80 text-lg md:text-xl font-medium">{children}</ol>,
    },
    listItem: {
        bullet: ({ children }: any) => <li>{children}</li>,
        number: ({ children }: any) => <li>{children}</li>,
    },
    marks: {
        link: ({ value, children }: any) => {
            const href = value?.href || ''
            const isPdf = /\.pdf($|\?)/i.test(href)

            if (isPdf) {
                return (
                    <button
                        type="button"
                        onClick={() => onPdfClick(href, children?.toString() || 'Document')}
                        className="inline-flex items-center gap-1.5 text-primary-orange font-black underline-offset-4 underline hover:text-primary-orange/80 transition-colors mt-10 block"
                    >
                        <Icon icon="solar:file-text-broken" className="w-5 h-5" />
                        {children}
                    </button>
                )
            }

            return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                </a>
            )
        },
    },
})

// --- Main Article Component ---

interface BlogDetailProps {
    blog: NewsPost
    relatedPosts?: any[]
}

export default function BlogDetail({ blog, relatedPosts = [] }: BlogDetailProps) {
    const heroRef = useRef<HTMLDivElement>(null)
    const { scrollY } = useScroll()

    const headings = useMemo<Heading[]>(() => {
        if (!blog.body || !Array.isArray(blog.body)) return []
        return blog.body
            .filter(block => ['h2', 'h3', 'h4', 'h5', 'h6'].includes(block.style))
            .map(block => {
                if (!block.children) return null
                const text = block.children.map((c: any) => c.text).join('')
                const id = text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
                return { id, text, level: block.style }
            }).filter((h): h is Heading => h !== null)
    }, [blog.body])

    // Parallax transforms
    const y1 = useTransform(scrollY, [0, 500], [0, 200])
    const opacity = useTransform(scrollY, [0, 300], [1, 0])
    const scale = useTransform(scrollY, [0, 500], [1.05, 1.2])

    const pathname = usePathname()
    const [currentUrl, setCurrentUrl] = useState('')
    const [selectedImageIndex, setSelectedImageIndex] = useState(-1)
    const [previewPdf, setPreviewPdf] = useState<{ url: string; title: string } | null>(null)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => setCurrentUrl(window.location.href), [])

    const handleCommentSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsSubmitting(true)

        const formData = new FormData(e.currentTarget)
        const data = {
            name: formData.get('name'),
            email: formData.get('email'),
            comment: formData.get('comment'),
            postId: blog._id
        }

        try {
            const res = await fetch('/api/comment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })

            if (res.ok) {
                setIsSubmitted(true)
            } else {
                alert('Something went wrong. Please try again.')
            }
        } catch (err) {
            console.error(err)
            alert('Error submitting comment.')
        } finally {
            setIsSubmitting(false)
        }
    }

    const prepareBody = (body: any[]) => {
        if (!body || !Array.isArray(body)) return body
        const prepared: any[] = []
        let currentGallery: any[] = []
        body.forEach((block) => {
            if (block._type === 'image') {
                currentGallery.push(block)
            } else {
                if (currentGallery.length > 1) prepared.push({ _type: 'gallery', _key: `gallery-${prepared.length}`, images: currentGallery })
                else if (currentGallery.length === 1) prepared.push(currentGallery[0])
                currentGallery = []
                prepared.push(block)
            }
        })
        if (currentGallery.length > 1) prepared.push({ _type: 'gallery', _key: `gallery-final`, images: currentGallery })
        else if (currentGallery.length === 1) prepared.push(currentGallery[0])
        return prepared
    }

    const allImages = useMemo(() => {
        const images: any[] = []
        if (blog?.mainImage) images.push(blog.mainImage)
        if (blog?.body) {
            blog.body.forEach((block: any) => {
                if (block._type === 'image') images.push(block)
            })
        }
        return images
    }, [blog])

    const openImageModal = (image: any) => {
        const idx = allImages.findIndex(img => img._key === image._key || urlFor(img).url() === urlFor(image).url())
        setSelectedImageIndex(idx)
    }

    const navigateNext = useCallback(() => {
        setSelectedImageIndex(prev => (prev + 1) % allImages.length)
    }, [allImages.length])

    const navigatePrev = useCallback(() => {
        setSelectedImageIndex(prev => (prev - 1 + allImages.length) % allImages.length)
    }, [allImages.length])

    const processedBody = useMemo(() => prepareBody(blog?.body), [blog?.body])
    const readTime = useMemo(() => {
        const text = Array.isArray(blog?.body)
            ? blog.body.filter((b: any) => b._type === 'block').map((b: any) => b.children.map((c: any) => c.text).join('')).join(' ')
            : blog?.summary || ''
        return `${Math.ceil(text.split(/\s+/).length / 200)} min read`
    }, [blog])

    if (!blog) return null

    const isBlog = blog.category?.toLowerCase() === 'blog'
    // On country pages, related articles and the back link stay within that country
    const countryCode = pathname.match(/^\/(ke|ug|tz)(\/|$)/)?.[1]
    const articlesBase = countryCode ? `/${countryCode}/news-reports` : '/news-reports'
    const backLabel = isBlog ? 'Return to Blog' : 'Return to News'

    return (
        <section className="bg-white min-h-screen">
            <AnimatePresence>
                {selectedImageIndex > -1 && (
                    <ImageModal
                        images={allImages}
                        currentIndex={selectedImageIndex}
                        onClose={() => setSelectedImageIndex(-1)}
                        onNext={navigateNext}
                        onPrev={navigatePrev}
                    />
                )}
            </AnimatePresence>

            <DocumentPreviewModal
                isOpen={previewPdf !== null}
                onClose={() => setPreviewPdf(null)}
                title={previewPdf?.title ?? 'Document'}
                fileUrl={previewPdf?.url ?? ''}
            />

            <SocialShare url={currentUrl} title={blog.title} />

            {/* Hero Header */}
            <div ref={heroRef} className="relative h-[60vh] md:h-[90vh] w-full flex items-center justify-center overflow-hidden">
                <motion.div
                    style={{ y: y1, scale }}
                    className="absolute inset-0 z-0"
                >
                    <Image
                        src={blog.mainImage ? urlFor(blog.mainImage).url() : '/images/misc/blog-placeholder'}
                        alt={blog.title}
                        fill
                        className="object-cover"
                        priority
                    />
                </motion.div>

                {/* Deep Orange Gradient Fade */}
                <div className="absolute inset-0 bg-linear-to-b from-primary-orange via-primary-orange/50 to-transparent opacity-90" />
                <div className="absolute inset-0 bg-linear-to-t from-white via-white/20 to-transparent" />

                {/* Decorative elements */}
                <div className="absolute top-40 right-20 w-48 h-48 bg-white/20 rounded-full blur-3xl" />
                <div className="absolute bottom-40 left-10 w-64 h-64 bg-primary-orange opacity-10 rounded-full blur-3xl" />

                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 text-center mt-48 md:mt-32 lg:mt-24">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-8"
                    >
                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <span className="px-6 py-2 bg-white text-primary-orange rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-xl">
                                {blog.category || 'Insights'}
                            </span>
                            <span className="text-white font-bold text-xs uppercase tracking-widest flex items-center gap-2 drop-shadow-md bg-dark-charcoal/20 px-4 py-2 rounded-full backdrop-blur-xs">
                                <Icon icon="mdi:clock-outline" className="w-4 h-4" />
                                {readTime}
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-7xl font-black text-white leading-[1.15] md:leading-[1.1] tracking-tight max-w-5xl mx-auto drop-shadow-lg capitalize text-balance">
                            {blog.title}
                        </h1>

                        <div className="pt-8 text-gray-800 text-xs font-bold uppercase tracking-[0.3em] drop-shadow-md">
                            Date Published: {new Date(blog.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </div>
                    </motion.div>
                </div>
            </div>

            <div className=" mx-auto container-fluid py-20 relative z-20">
                <div className="flex flex-col lg:flex-row gap-16">

                    <TableOfContents headings={headings} />

                    <motion.article
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex-1"
                    >
                        {!blog.body && (
                            <div className="text-2xl md:text-4xl font-black text-dark-charcoal leading-tight mb-16 border-l-12 border-primary-orange pl-10 py-4 opacity-90 italic">
                                {blog.summary}
                            </div>
                        )}

                        {blog.pdfUrl && (
                            <button
                                type="button"
                                onClick={() => setPreviewPdf({ url: blog.pdfUrl as string, title: blog.title })}
                                className="inline-flex items-center gap-2 mb-10 px-6 py-3 rounded-full bg-primary-orange text-white font-bold text-sm uppercase tracking-wide hover:bg-primary-orange/90 transition-colors"
                            >
                                <Icon icon="solar:file-text-broken" className="w-5 h-5" />
                                View PDF
                            </button>
                        )}

                        <div className="prose prose-xl prose-slate max-w-none
              prose-headings:text-dark-charcoal
              prose-p:text-dark-charcoal/80 prose-p:leading-[1.9]
              prose-strong:text-dark-charcoal prose-strong:font-black
              prose-a:text-primary-orange prose-a:font-black prose-a:underline-offset-4">
                            {blog.body ? (
                                <PortableText
                                    value={processedBody}
                                    components={PortableTextComponents(openImageModal, (url, title) => setPreviewPdf({ url, title }))}
                                />
                            ) : (
                                <p className="whitespace-pre-line">{blog.summary}</p>
                            )}
                        </div>

                        <InlineShare url={currentUrl} title={blog.title} />

                        {/* Author Section */}
                        <div className="mt-12 md:mt-24 p-6 md:p-12 bg-gray-50 rounded-3xl md:rounded-[4rem] border border-gray-100 flex flex-col md:flex-row items-center gap-6 md:gap-12">
                            <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-3xl p-3 md:p-4 shadow-xl ring-4 ring-white flex items-center justify-center shrink-0">
                                <Image
                                    src="/images/logo.svg"
                                    alt="SGA logo"
                                    width={80}
                                    height={80}
                                    className="object-contain"
                                />
                            </div>
                            <div className="text-center md:text-left">
                                <h3 className="text-2xl md:text-3xl font-bold text-dark-charcoal capitalize">SGA Team</h3>
                                <p className="text-gray-900 mt-3 md:mt-4 leading-relaxed font-medium text-base md:text-lg">Daily strategic security insights for East Africa. Trusted for over 50 years.</p>
                            </div>
                        </div>

                        {/* Recommended Posts Section */}
                        {relatedPosts.length > 0 && (
                            <div className="mt-24 border-t border-gray-400 pt-6">
                                <div className="flex items-center justify-between mb-12">
                                    <h4 className="text-3xl font-bold text-primary-orange capitalize">Recommended For You</h4>
                                </div>
                                <div className="grid md:grid-cols-2 gap-8">
                                    {relatedPosts.slice(0, 2).map((post) => (
                                        <Link key={post._id} href={`${articlesBase}/${post.slug.current || post.slug}`} className="group">
                                            <div className="bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden transition-all hover:border-primary-orange hover:shadow-2xl hover:shadow-primary-orange/20 h-full flex flex-col">
                                                <div className="relative h-48 w-full">
                                                    <Image
                                                        src={post.mainImage ? urlFor(post.mainImage).url() : '/images/misc/blog-placeholder'}
                                                        alt={post.title}
                                                        fill
                                                        className="object-cover rounded-t-[2.5rem] group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                </div>
                                                <div className="px-3 py-8 md:px-4 flex flex-col flex-1">
                                                    <span className="text-sm font-bold text-primary-orange uppercase tracking-widest mb-4 block">{post.category}</span>
                                                    <h5 className="text-lg md:text-xl lg:text-2xl font-semibold text-dark-charcoal leading-tight line-clamp-3 mb-5 group-hover:text-primary-orange transition-colors capitalize">{post.title}</h5>
                                                    <p className="text-gray-500 text-sm line-clamp-2 mt-auto font-medium leading-relaxed">{post.summary}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Back Button */}
                        <div className="mt-24 flex justify-center">
                            <Link
                                href={`${articlesBase}#news`}
                                className="group relative inline-flex items-center justify-center bg-primary-orange text-white px-6 py-3 rounded-full font-bold text-sm md:text-base shadow-lg hover:shadow-xl transition-all hover:scale-105"
                            >
                                <Icon icon="mdi:chevron-left" className="w-6 h-6 mr-2 transition-transform group-hover:-translate-x-1" />
                                {backLabel}
                            </Link>
                        </div>
                    </motion.article>

                </div>
            </div>
        </section>
    )
}
