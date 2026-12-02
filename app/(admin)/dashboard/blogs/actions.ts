"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { makeSlug } from "@/lib/slugify";

type BlogFormData = {
  title: string;
  body: string;
  images: string[];
  publishStatus: "DRAFT" | "PUBLISHED";

  // SEO fields — sab optional
  seoTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
};

// Khaali / sirf-space wali string ko null bana deta hai,
// taaki database mein "" ki jagah proper NULL save ho.
function emptyToNull(value?: string) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

// SEO fields ko ek hi jagah se banate hain — create aur update dono use karenge.
function getSeoData(data: BlogFormData) {
  return {
    seoTitle: emptyToNull(data.seoTitle),
    metaDescription: emptyToNull(data.metaDescription),
    metaKeywords: emptyToNull(data.metaKeywords),
    canonicalUrl: emptyToNull(data.canonicalUrl),
    noIndex: Boolean(data.noIndex),
  };
}

// Canonical URL galat likha ho toh pehle hi rok do
function validateCanonicalUrl(url?: string) {
  const value = url?.trim();
  if (!value) return;
  if (!/^https?:\/\//i.test(value)) {
    throw new Error("Canonical URL must start with http:// or https://");
  }
}

export async function createBlog(data: BlogFormData) {
  validateCanonicalUrl(data.canonicalUrl);
  const slug = makeSlug(data.title);

  // Duplicate check on both title and slug
  const existingBlog = await prisma.blog.findFirst({
    where: {
      OR: [{ title: data.title }, { slug }],
    },
  });

  if (existingBlog) {
    throw new Error("A blog post with this title already exists.");
  }

  await prisma.blog.create({
    data: {
      title: data.title,
      slug,
      body: data.body,
      images: data.images,
      publishStatus: data.publishStatus,
      ...getSeoData(data),
    },
  });

  revalidatePath("/dashboard/blogs");
  revalidatePath("/blog");
  redirect("/dashboard/blogs");
}

export async function updateBlog(id: string, data: BlogFormData) {
  validateCanonicalUrl(data.canonicalUrl);
  const slug = makeSlug(data.title);

  const existingBlog = await prisma.blog.findFirst({
    where: {
      OR: [{ title: data.title }, { slug }],
      NOT: { id },
    },
  });

  if (existingBlog) {
    throw new Error("A blog post with this title already exists.");
  }

  await prisma.blog.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      body: data.body,
      images: data.images,
      publishStatus: data.publishStatus,
      ...getSeoData(data),
    },
  });

  revalidatePath("/dashboard/blogs");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`); // single blog page ka cache bhi refresh ho
  redirect("/dashboard/blogs");
}

export async function deleteBlog(id: string) {
  await prisma.blog.delete({ where: { id } });
  revalidatePath("/dashboard/blogs");
  revalidatePath("/blog");
}
