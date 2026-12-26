import Image from "next/image";
import type { Image as ImageContent } from "@/content/types";
import { objectPosition } from "@/lib/object-position";
import { cn } from "@/lib/utils";

/**
 * A still photograph in a square-cornered frame, cropped to keep its Studio
 * hotspot in view. Give the frame its shape with `className` (`aspect-4/5`).
 * Photos that move, print or develop have their own components.
 */
export function Photo({ image, className, sizes }: { image: ImageContent; className: string; sizes: string }) {
  return (
    <div className={cn("relative overflow-hidden bg-ink-900", className)}>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        style={{ objectPosition: objectPosition(image.focus) }}
        className="object-cover"
      />
    </div>
  );
}
