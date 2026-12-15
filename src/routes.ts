import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  layout("layouts/LandingLayout.tsx", [
    index("pages/landing/LandingPage.tsx"),
    route("blog", "pages/blog/BlogIndexPage.tsx"),
    route("blog/:slug", "pages/blog/BlogPostPage.tsx"),
  ]),
  route("auth/complete", "pages/auth/AuthCompletePage.tsx"),
  route("auth", "layouts/AuthLayout.tsx", [
    index("pages/auth/AuthIndex.tsx"),
    route("login", "pages/auth/LoginPage.tsx"),
  ]),
  route("app", "layouts/AppLayout.tsx", [
    index("pages/app/AppIndex.tsx"),
    route("today", "pages/app/TodayPage.tsx"),
    route("notes", "pages/app/notes/NotesPage.tsx"),
    route("notes/:noteId", "pages/app/notes/NoteEditorPage.tsx"),
    route("chat", "pages/app/chat/SessionsPage.tsx"),
    route("chat/:sessionId", "pages/app/chat/SessionPage.tsx"),
    route("goals", "pages/app/goals/GoalsPage.tsx"),
    route("about", "pages/app/about/AboutPage.tsx"),
  ]),
] satisfies RouteConfig;
