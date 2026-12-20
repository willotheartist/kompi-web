import "@/components/cine/cine.css";
import "@/components/cine/blog-skin.css";

/** Every Journal article shares the cinematic type, colours and spacing. */
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className="cx-blog-skin">{children}</div>;
}
