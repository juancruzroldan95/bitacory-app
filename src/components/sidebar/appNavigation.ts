import { Info, Sun, MessageCircle, NotebookPen, Target } from "lucide-react";

export const primaryNavigation = [
  { to: "/app/today", label: "Hoy", Icon: Sun },
  { to: "/app/notes", label: "Notas", Icon: NotebookPen },
  { to: "/app/chat", label: "Sesiones", Icon: MessageCircle },
  { to: "/app/goals", label: "Objetivos", Icon: Target },
];

export const aboutNavigation = {
  to: "/app/about",
  label: "Cómo funciona",
  Icon: Info,
};
