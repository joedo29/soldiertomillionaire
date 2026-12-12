import type { Post } from './types'

/**
 * Posts to link at the end of a post. Half are the best matches by shared tags (rare tags
 * count for more). The other half are the next posts in date order, wrapping around, which
 * guarantees every post is linked from others so search engines can reach all of them.
 * `all` must be in date order, as allPostsQuery returns it.
 */
export function relatedPosts(post: Post, all: Post[], count = 4): Post[] {
  const index = all.findIndex((p) => p._id === post._id)
  if (index === -1) return all.filter((p) => p._id !== post._id).slice(0, count)

  const tagCounts = new Map<string, number>()
  for (const p of all) for (const t of p.tags ?? []) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)

  const tags = new Set(post.tags ?? [])
  const score = (p: Post) =>
    (p.tags ?? []).reduce((sum, t) => sum + (tags.has(t) ? 1 / tagCounts.get(t)! : 0), 0)

  // Starts with the next older post and wraps around to the newest.
  const others = [...all.slice(index + 1), ...all.slice(0, index)]

  const picked = others
    .map((p) => ({ p, s: score(p) }))
    .filter(({ s }) => s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, Math.floor(count / 2))
    .map(({ p }) => p)

  for (const p of others) {
    if (picked.length >= count) break
    if (!picked.includes(p)) picked.push(p)
  }
  return picked
}
