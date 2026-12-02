import { getBlogBySlug, getSimilarBlogs } from "@/services/blogs-service";
import { formatIndianFullDateParts, stripHtml } from "@/utils/helper-functions";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import BlogsListingsCard from "@/components/frontend/blogs/BlogsListingsCard";

type Props = {
  params: Promise<{ slug: string }>; // Next.js 15+/16 mein params bhi Promise hoti hai
};

// -----------------------------------------------------------------------
// generateMetadata — har blog ke liye alag SEO tags (<title>, description,
// Open Graph, Twitter, canonical, robots). Next.js ye function khud call
// karta hai.
//
// Rule: admin ne SEO field bhari hai toh wahi use hoga, nahi bhari toh
// blog ke title / body se automatic fallback.
// -----------------------------------------------------------------------
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogBySlug(slug);

  if (!blog) {
    return { title: "Blog Not Found", robots: { index: false, follow: false } };
  }

  const title = blog.seoTitle || blog.title;
  const description = blog.metaDescription || stripHtml(blog.body, 160);
  const canonical = blog.canonicalUrl || `/blog/${blog.slug}`; // relative ho toh metadataBase se poora URL ban jata hai
  const cover = blog.images[0]; // cover image social share ke liye

  return {
    metadataBase: new URL(SITE_URL), // relative URLs ko poora banane ke liye
    title,
    description,
    keywords: blog.metaKeywords
      ? blog.metaKeywords.split(",").map((k) => k.trim()).filter(Boolean)
      : undefined,
    alternates: { canonical },
    robots: blog.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      publishedTime: blog.createdAt.toISOString(),
      modifiedTime: blog.updatedAt.toISOString(),
      images: cover ? [{ url: cover, alt: blog.title }] : undefined,
    },
    twitter: {
      card: cover ? "summary_large_image" : "summary",
      title,
      description,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;

  const blog = await getBlogBySlug(slug);

  // Agar slug galat hai ya blog draft/deleted hai, 404 page dikhao
  if (!blog) {
    notFound();
  }

  const { day, month, year } = formatIndianFullDateParts(blog.createdAt);

  const relatedBlogs = await getSimilarBlogs(blog.id, 3);

  // JSON-LD: Google ko batata hai ki ye ek Article hai (rich results ke liye)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.seoTitle || blog.title,
    description: blog.metaDescription || stripHtml(blog.body, 160),
    image: blog.images[0] ? [new URL(blog.images[0], SITE_URL).toString()] : undefined,
    datePublished: blog.createdAt.toISOString(),
    dateModified: blog.updatedAt.toISOString(),
    mainEntityOfPage: `${SITE_URL}/blog/${blog.slug}`,
    publisher: { "@type": "Organization", name: SITE_NAME },
  };

  return (
    <section className="blog-detail-section py-5">
      {/* "<" ko escape kiya hai taaki body mein kuch bhi ho, script tag break na ho */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\u003c"),
        }}
      />
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-12 pb-5">
            {/* Cover image — fill + aspect-ratio pattern, same as listing card */}
            <div
              className="blog-detail-img mb-4"
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                borderRadius: "10px",
              }}
            >
              <Image
                fill
                src={blog.images[0] || "/assets/images/blog/placeholder.jpg"}
                alt={blog.title}
                style={{ objectFit: "cover", borderRadius: "10px" }}
                sizes="(max-width: 768px) 100vw, 800px"
                priority // above-the-fold hero image — LCP ke liye priority load
              />
            </div>

            <div className="blog-meta mb-3">
              <span className="date text-muted">
                {day} {month} {year}
              </span>
            </div>

            <h1 className="blog-title mb-4">{blog.title}</h1>

            {/* NOTE: agar blog.body HTML string hai (rich text editor se aaya),
                dangerouslySetInnerHTML use karna padega. Agar plain text/markdown
                hai, seedha render kar sakte ho. Neeche dono options diye hain. */}

            {/* Option A: agar body plain text hai */}
            {/* <div className="blog-body">{blog.body}</div> */}

            {/* Option B: agar body HTML hai (rich text editor se), Option A hata
                ke ye use karo — LEKIN sirf tab jab admin trusted hai, kyunki ye
                XSS risk create karta hai agar untrusted input aaye: */}
            <div
              className="blog-body"
              dangerouslySetInnerHTML={{ __html: blog.body }}
            />
          </div>

          {/* <div className="col-lg-12 mt-2 pt-2">
            <Link
              className="ud-btn btn-white2"
              href={`/blog`}
              style={{
                fontSize: "16px",
                fontWeight: 600,
                width: "max-content",
              }}
            >
              <i className="fa-solid fa-arrow-left"></i>
              Back to Blogs
            </Link>
          </div> */}
        </div>

        {/* Related blogs section */}
        {relatedBlogs.length > 0 && (
          <div className="related-blogs mt-5 pt-5 border-top">
            <h3 className="mb-4">Related Posts</h3>
            <div className="row">
              {relatedBlogs.map((related) => (
                <BlogsListingsCard blog={related} key={related.id} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// <div className="col-sm-6 col-lg-4" key={related.id}>
//   <Link href={`/blogs/${related.slug}`}>
//     <div
//       style={{ position: "relative", aspectRatio: "386 / 271" }}
//     >
//       <Image
//         fill
//         src={related.images[0] || "/assets/images/blog/placeholder.jpg"}
//         alt={related.title}
//         style={{ objectFit: "cover" }}
//         sizes="33vw"
//       />
//     </div>
//     <h6 className="mt-2">{related.title}</h6>
//   </Link>
// </div>
