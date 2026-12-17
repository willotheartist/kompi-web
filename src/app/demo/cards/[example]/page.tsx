import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { ExampleCard } from "@/components/marketing/showcase-card";
import { colours, creators } from "@/components/marketing/showcase-data";
import { appUrl } from "@/lib/urls";

export const metadata = {
  title: { absolute: "Example Card · Kompi" },
  robots: { index: false, follow: false }
};
export const generateStaticParams = () => creators.map(p => ({ example:p.slug }));

export default async function SamplePage({params}:{params:Promise<{example:string}>}) {
  const { example } = await params;
  const person = creators.find(p=>p.slug===example);
  if (!person) notFound();
  return <main className="ks-standalone" id="profile">
    <nav><Link href="/#examples"><ArrowLeft size={18}/> Examples</Link><a href={appUrl("/signup")}>Create your Card <ArrowUpRight size={18}/></a></nav>
    <div className="ks-layout" style={{background:colours[person.tone]}}>
      <ExampleCard person={person}/>
      <section id="work">
        <div>{person.city} · {person.role}</div>
        <h1>{person.project}</h1>
        <p>{person.intro}</p>
        <div className="ks-work">{person.work.map((image,i)=><Image key={image} src={image} alt={person.project+" · "+(i+1)} width={540} height={620} sizes="(max-width: 500px) 95vw, 465px"/>)}</div>
        <a href="#profile">Back to {person.name} ↑</a>
      </section>
    </div>
    <p>Example Kompi Card. Products and messages are for demonstration only.</p>
  </main>;
}
