import { BLOG_POSTS } from "./blogPosts";
import { articlePath } from "./site";

export const publicPaths = ["/", "/blog", ...BLOG_POSTS.map(({ slug }) => articlePath(slug))];
