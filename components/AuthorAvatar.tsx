import { existsSync } from "node:fs";
import path from "node:path";
import { AUTHOR } from "@/lib/site";
import { LogoMark } from "@/components/Logo";

// Shows a photo if public/images/author.(webp|jpg|jpeg|png) exists, otherwise the CodeBeacon logo.
function findPhoto(): string | null {
  for (const ext of ["webp", "jpg", "jpeg", "png"]) {
    if (existsSync(path.join(process.cwd(), "public", "images", `author.${ext}`))) return `/images/author.${ext}`;
  }
  return null;
}

export default function AuthorAvatar({ size = 56, className = "" }: { size?: number; className?: string }) {
  const photo = findPhoto();
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={AUTHOR.name} width={size} height={size} className={`shrink-0 rounded-full object-cover ${className}`} style={{ width: size, height: size }} />;
  }
  return (
    <span className={`shrink-0 ${className}`} style={{ width: size, height: size }}>
      <LogoMark size={size} />
    </span>
  );
}
