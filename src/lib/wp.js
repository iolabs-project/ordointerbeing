const WP_URL = "https://cms.ordointerbeing.id/wp-json/wp/v2/";
const CUSTOM_URL = "https://cms.ordointerbeing.id/wp-json/custom/v1/";
const PVC_URL = "https://cms.ordointerbeing.id/wp-json/post-views-counter/";

// Cache all WordPress API responses for 60 seconds (ISR).
// The options object must be created per call: Next's patched fetch does `delete init.next`
// on it, so a shared constant loses its revalidate and pages get frozen until the next deploy.
const wpFetch = (url) => fetch(url, { next: { revalidate: 60 } });

export async function getPosts(filters = {}) {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await wpFetch(`${WP_URL}posts?${query}`);
    if (!res.ok) return { error: "Failed to fetch posts" };

    const data = await res.json();
    const totalPosts = res.headers.get("X-WP-Total");
    const totalPages = res.headers.get("X-WP-TotalPages");

    return {
      posts: data,
      totalPosts: totalPosts ? parseInt(totalPosts) : data.length,
      totalPages: totalPages ? parseInt(totalPages) : 1,
    };
  } catch (err) {
    return { error: err.message || "Failed to fetch posts" };
  }
}

export async function getPostById(id) {
  try {
    const res = await wpFetch(`${WP_URL}posts/${id}?_embed`);
    if (!res.ok) return { error: "Failed to fetch post" };
    return await res.json();
  } catch (err) {
    return { error: err.message || "Failed to fetch post" };
  }
}

export async function getPostBySlug(slug) {
  try {
    const res = await wpFetch(`${WP_URL}posts?slug=${encodeURIComponent(slug)}&_embed`);
    if (!res.ok) return { error: "Failed to fetch post" };
    const data = await res.json();
    if (!data || data.length === 0) return { error: "Post not found" };
    return data[0];
  } catch (err) {
    return { error: err.message || "Failed to fetch post" };
  }
}

export async function getPostViews(id) {
  try {
    const res = await wpFetch(`${PVC_URL}get-post-views/${id}`);
    if (!res.ok) return 0;
    const data = await res.json();
    return typeof data === "number" ? data : 0;
  } catch {
    return 0;
  }
}

export async function getMostViewedPosts() {
  try {
    const res = await wpFetch(`${CUSTOM_URL}most-viewed`);
    if (!res.ok) return { error: "Failed to fetch most viewed posts" };
    return await res.json();
  } catch (err) {
    return { error: err.message || "Failed to fetch most viewed posts" };
  }
}

export async function getEvents(filters = {}) {
  try {
    const query = new URLSearchParams(filters).toString();
    const res = await wpFetch(`${CUSTOM_URL}events?${query}`);
    if (!res.ok) return { error: "Failed to fetch events" };
    return await res.json();
  } catch (err) {
    return { error: err.message || "Failed to fetch events" };
  }
}

export async function getEventBySlug(slug) {
  try {
    const res = await wpFetch(`${CUSTOM_URL}events/${slug}`);
    if (!res.ok) return { error: "Failed to fetch event" };
    return await res.json();
  } catch (err) {
    return { error: err.message || "Failed to fetch event" };
  }
}
