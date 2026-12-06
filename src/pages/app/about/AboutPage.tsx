import { NotebookPen, MessageCircle, Lightbulb, AtSign, Info, PenLine, ArrowRight, TrendingUp, Goal, Brain } from "lucide-react";
import { Link } from "react-router";
import { AppPageBody, AppPageHeader } from "@/components/app/AppPage";
import { Button } from "@/components/ui/button";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: string;
}

const FeatureCard = ({ icon, title, description, accent = "text-primary dark:text-teal-400" }: FeatureCardProps) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border/80 bg-card p-5 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className={`shrink-0 rounded-lg bg-muted/60 p-2 ${accent}`}>
          {icon}
        </div>
        <h3 className="font-heading text-base font-semibold text-foreground">{title}</h3>
      </div>
      <p className="font-serif text-sm leading-relaxed text-muted-foreground">{description}</p>
    </div>
  );
}

interface StepProps {
  number: string;
  title: string;
  description: string;
}

const Step = ({ number, title, description }: StepProps) => {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center gap-1 shrink-0">
        <div className="grid size-8 place-items-center rounded-lg bg-primary/10 text-sm font-medium text-primary dark:text-teal-400">
          {number}
        </div>
      </div>
      <div className="space-y-1 pt-0.5">
        <h3 className="font-heading text-sm font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

export const AboutPage = () => {
  return (
    <>
      <AppPageHeader
        icon={Info}
        title="Cómo funciona"
      />
      <AppPageBody>
        <div className="max-w-4xl space-y-8">
          <section className="space-y-4">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">Bienvenido a Bitacory</h2>
              <p className="max-w-prose font-serif text-sm leading-relaxed text-muted-foreground">
                Un espacio íntimo para escribir, reflexionar y descubrir patrones en tu vida. Como un diario personal con un compañero de IA que te escucha y te ayuda a crecer.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button asChild className="max-md:min-h-11">
                <Link to="/app/notes">
                  <PenLine aria-hidden="true" />
                  Ir a Notas
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="max-md:min-h-11">
                <Link to="/app/chat">
                  <MessageCircle aria-hidden="true" />
                  Abrir Sesiones
                </Link>
              </Button>
            </div>
          </section>

          <section className="max-w-prose space-y-3 font-serif text-sm leading-relaxed text-muted-foreground">
            <h2 className="font-heading text-lg font-semibold text-foreground">Qué es Bitacory</h2>
            <p>
              Bitacory nace de la idea de que <span className="text-foreground font-medium">escribir es una de las herramientas más poderosas de autoconocimiento</span>. Combinamos la intimidad de un diario personal con la profundidad de un acompañante de IA para ayudarte a entenderte mejor.
            </p>
            <p>
              Ya sea que estés atravesando un proceso terapéutico, explorando tu mundo interior, o simplemente querés dejar registro de tus pensamientos, Bitacory te ofrece el espacio para hacerlo con profundidad y sin juicio.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">Herramientas para tu proceso</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <FeatureCard
                icon={<NotebookPen className="h-5 w-5" />}
                title="Tus Notas"
                description="Tu diario íntimo digital. Escribí lo que quieras, cuando quieras (reflexiones del día, lo que charlaste con tu psicólogo, pensamientos, emociones o metas). Es tu espacio libre y sin estructura."
                accent="text-primary dark:text-teal-400"
              />
              <FeatureCard
                icon={<MessageCircle className="h-5 w-5" />}
                title="Sesiones con IA"
                description="Conversaciones profundas con un compañero de IA reflexivo y empático. Podés charlar sobre lo que estés viviendo, explorar ideas o pedir perspectivas sobre tus reflexiones escritas."
                accent="text-violet-600 dark:text-violet-400"
              />
              <FeatureCard
                icon={<AtSign className="h-5 w-5" />}
                title="Mencioná tus notas"
                description="Dentro de una sesión, podés mencionar tus notas con @ para que la IA tenga contexto real de lo que escribiste. Así la conversación se vuelve mucho más rica y personalizada."
                accent="text-amber-600 dark:text-amber-400"
              />
              <FeatureCard
                icon={<Lightbulb className="h-5 w-5" />}
                title="Insights y patrones"
                description="Con el tiempo, la IA puede ayudarte a identificar patrones recurrentes en tus pensamientos, emociones y comportamientos, y convertirlos en aprendizajes concretos sobre vos mismo."
                accent="text-emerald-600 dark:text-emerald-400"
              />
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">Empezá en tres pasos</h2>
            <div className="max-w-prose space-y-5">
              <Step
                number="1"
                title="Escribí en tus notas"
                description="Usá la sección de Notas como tu diario personal. Podés escribir sobre tu día, tus emociones, lo que hablaste en terapia, tus miedos o tus logros, cualquier cosa que quieras dejar escrita."
              />
              <Step
                number="2"
                title="Iniciá una sesión de chat"
                description="Abrí una nueva sesión desde la sección de Sesiones. Podés empezar contando cómo estás, qué estás pensando o qué querés explorar. La IA te acompañará sin juzgarte."
              />
              <Step
                number="3"
                title="Conectá todo con @menciones"
                description="Dentro del chat, escribí @ seguido del nombre de una nota para que la IA pueda leerla y tenerla en cuenta. Esto le da contexto real y hace la conversación mucho más profunda."
              />
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="font-heading text-lg font-semibold text-foreground">¿Para qué sirve todo esto?</h2>
            <div className="space-y-3">
              {[
                {
                  icon: <TrendingUp className="h-4 w-4" />,
                  accent: "bg-primary/10 text-primary dark:text-teal-400",
                  title: "Descubrí patrones",
                  text: "Con el tiempo vas a empezar a ver que ciertas situaciones, emociones o pensamientos se repiten. Reconocerlos es el primer paso para cambiarlos.",
                },
                {
                  icon: <Goal className="h-4 w-4" />,
                  accent: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
                  title: "Planteá objetivos",
                  text: "Usá Bitacory para definir qué querés lograr en tu vida personal, emocional o profesional. La IA puede ayudarte a pensar cómo llegar ahí.",
                },
                {
                  icon: <MessageCircle className="h-4 w-4" />,
                  accent: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
                  title: "Complementá tu terapia",
                  text: "Si estás en terapia, podés usar Bitacory para escribir lo que hablaste con tu psicólogo y profundizar en esas reflexiones entre sesiones.",
                },
                {
                  icon: <Brain className="h-4 w-4" />,
                  accent: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
                  title: "Vivir más conscientemente",
                  text: "Escribir y reflexionar regularmente te ayuda a conocerte mejor. No se trata de ser perfecto, sino de estar más presente en tu propia vida.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 rounded-xl border border-border/80 bg-card p-5"
                >
                  <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${item.accent}`}>
                    {item.icon}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-heading text-sm font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </AppPageBody>
    </>
  );
}

export default AboutPage;
