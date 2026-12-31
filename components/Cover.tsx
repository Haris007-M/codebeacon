import Image from "next/image";
import { coverKey } from "@/components/Art";

export default function Cover({ post, className = "", imgClass = "", priority = false, sizes = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" }: { post: { slug: string; category: string }; className?: string; imgClass?: string; priority?: boolean; sizes?: string }) {
  return (
    <div className={`relative overflow-clip bg-ink ${className}`}>
      <Image src={`/images/covers/${coverKey(post)}.webp`} alt="" fill priority={priority} sizes={sizes} className={`object-cover ${imgClass}`} />
    </div>
  );
}
