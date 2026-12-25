import { BRAND } from "@/constants/brand";
import { getCollection, getPosts } from "@/services/cms/cmsContent";
import { blogPath, programPath, ROUTES } from "@/constants/routes/routes";

// Only live, final pages (brief §6.5): no old addresses, no thank-you or confirmation page,
// no admin or API. New pages, program slugs and blog articles appear here automatically.
export default async function sitemap() {
  const programs = await getCollection("programs");
  const posts = await getPosts();
  const pages = [
    ROUTES.home, ROUTES.about, ROUTES.doctors, ROUTES.programs, ROUTES.pricing,
    ROUTES.blog, ROUTES.contact, ROUTES.book, ROUTES.cohort, ROUTES.media, ROUTES.privacy,
    ...programs.map((program) => programPath(program.slug)),
    ...posts.map((post) => blogPath(post.slug)),
  ];
  return pages.map((path) => ({ url: new URL(path, BRAND.url).toString() }));
}
