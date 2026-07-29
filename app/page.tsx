import Link from "next/link";
import { Card } from "@/components/ui";

export default function HomePage() {
  return (
    <main className="hero">
      <Card>
        <span className="eyebrow">Personal execution system</span>
        <h1>Choose the right work and finish it today.</h1>
        <p>
          Capture tasks, plan a realistic day, and keep momentum with a calm workflow built around your top priorities.
        </p>
        <div className="actions">
          <Link className="button button-primary" href="/today">Plan today</Link>
          <Link className="button" href="/tasks">Open tasks</Link>
        </div>
      </Card>
      <Card className="grid">
        <div>
          <span className="eyebrow">MVP loop</span>
          <h2>Capture → Plan → Focus</h2>
          <p>Start with task capture and daily planning, then graduate each priority into focused work sessions.</p>
        </div>
        <div className="stats">
          <div className="stat"><strong>3</strong><span>top priorities</span></div>
          <div className="stat"><strong>25</strong><span>minute default focus</span></div>
          <div className="stat"><strong>1</strong><span>trusted backlog</span></div>
        </div>
      </Card>
    </main>
  );
}
