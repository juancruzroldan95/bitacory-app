import { Info, MessageCircle, NotebookPen, Target } from "lucide-react";

export const primaryNavigation = [
  { to: "/app/notes", label: "Notas", Icon: NotebookPen },
  { to: "/app/chat", label: "Sesiones", Icon: MessageCircle },
  { to: "/app/goals", label: "Objetivos", Icon: Target },
];

export const aboutNavigation = {
  to: "/app/about",
  label: "Cómo funciona",
  Icon: Info,
};
