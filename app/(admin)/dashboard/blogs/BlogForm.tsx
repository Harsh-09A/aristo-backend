"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import ImageUploader, {
  ImageUploaderHandle,
} from "@/components/dashboard/ImageUploader";
import { createBlog, updateBlog } from "./actions";
import RichTextEditor from "@/components/dashboard/RichTextEditor";


export default function BlogForm({
  blog,
}: {
  blog?: {
    id: string;
    title: string;
    body: string;
    images: string[];
    publishStatus: "DRAFT" | "PUBLISHED";
    // SEO fields — database se null aa sakta hai
    seoTitle?: string | null;
    metaDescription?: string | null;
    metaKeywords?: string | null;
    canonicalUrl?: string | null;
    noIndex?: boolean;
  };
}) {
  const router = useRouter();
  const isEditing = Boolean(blog);

  const [title, setTitle] = useState(blog?.title || "");
  const [body, setBody] = useState(blog?.body || "");
  const [publishStatus, setPublishStatus] = useState<"DRAFT" | "PUBLISHED">(
    blog?.publishStatus || "DRAFT",
  );

  // ---- SEO fields (sab optional) ----
  const [seoTitle, setSeoTitle] = useState(blog?.seoTitle || "");
  const [metaDescription, setMetaDescription] = useState(
    blog?.metaDescription || "",
  );
  const [metaKeywords, setMetaKeywords] = useState(blog?.metaKeywords || "");
  const [canonicalUrl, setCanonicalUrl] = useState(blog?.canonicalUrl || "");
  const [noIndex, setNoIndex] = useState(blog?.noIndex || false);

  const imagesUploaderRef = useRef<ImageUploaderHandle>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage("");
    setIsSaving(true);

    try {
      const imagePaths =
        (await imagesUploaderRef.current?.uploadPendingFiles()) || [];

      const formData = {
        title,
        body,
        images: imagePaths,
        publishStatus,
        seoTitle,
        metaDescription,
        metaKeywords,
        canonicalUrl,
        noIndex,
      };

      if (isEditing && blog) {
        await updateBlog(blog.id, formData);
      } else {
        await createBlog(formData);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}

      <div className="mb-3">
        <label className="form-label">Title *</label>
        <input
          type="text"
          className="form-control"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </div>

      <div className="mb-3">
        <label className="form-label">Body Content *</label>
        {/* <textarea
          className="form-control"
          rows={8}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          required
        /> */}
        <RichTextEditor value={body} onChange={setBody} />
      </div>

      <div className="mb-3">
        <label className="form-label">Publish Status</label>
        <select
          className="form-select"
          value={publishStatus}
          onChange={(event) =>
            setPublishStatus(event.target.value as "DRAFT" | "PUBLISHED")
          }
        >
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
        </select>
      </div>

      <ImageUploader
        ref={imagesUploaderRef}
        folder="blogs"
        label="Images"
        initialValue={blog?.images || []}
      />

      {/* ------------------------- SEO SETTINGS ------------------------- */}
      <div className="card mt-4 mb-3">
        <div className="card-header fw-semibold">SEO Settings (Optional)</div>
        <div className="card-body">
          <p className="text-muted small">
            Khaali chhodoge toh blog ka title aur body se automatically bana
            liya jayega.
          </p>

          <div className="mb-3">
            <label className="form-label">SEO Title</label>
            <input
              type="text"
              className="form-control"
              value={seoTitle}
              onChange={(event) => setSeoTitle(event.target.value)}
              maxLength={70}
              placeholder={title || "Google mein dikhne wala title"}
            />
            <div
              className={`form-text ${seoTitle.length > 60 ? "text-warning" : ""}`}
            >
              {seoTitle.length}/70 — best: 50 to 60 characters
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Meta Description</label>
            <textarea
              className="form-control"
              rows={3}
              value={metaDescription}
              onChange={(event) => setMetaDescription(event.target.value)}
              maxLength={160}
              placeholder="Google result mein title ke neeche dikhne wali 1-2 line ki summary"
            />
            <div
              className={`form-text ${metaDescription.length > 155 ? "text-warning" : ""}`}
            >
              {metaDescription.length}/160 — best: 120 to 155 characters
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Meta Keywords</label>
            <input
              type="text"
              className="form-control"
              value={metaKeywords}
              onChange={(event) => setMetaKeywords(event.target.value)}
              placeholder="flats in ulwe, navi mumbai property, 2 bhk"
            />
            <div className="form-text">
              Comma se alag karo. (Google ise ranking mein use nahi karta, par
              kuch aur search engines karte hain.)
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label">Canonical URL</label>
            <input
              type="url"
              className="form-control"
              value={canonicalUrl}
              onChange={(event) => setCanonicalUrl(event.target.value)}
              placeholder="https://www.aristo.in/blog/..."
            />
            <div className="form-text">
              Sirf tab bharo jab yahi content kisi aur website/URL par bhi
              chhapa ho. Warna khaali chhod do.
            </div>
          </div>

          <div className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              id="noIndex"
              checked={noIndex}
              onChange={(event) => setNoIndex(event.target.checked)}
            />
            <label className="form-check-label" htmlFor="noIndex">
              Search engines se hide karo (noindex)
            </label>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2 mt-3">
        <button type="submit" className="btn btn-primary" disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Save Changes" : "Create Blog Post"}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => router.push("/dashboard/blogs")}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
