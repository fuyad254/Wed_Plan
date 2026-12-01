
import { Heart, CheckCircle2 } from "lucide-react";

interface AuthVisualProps {
  title: string;
  description: string;
  image: string;
  benefits: string[];
}

export default function AuthVisual({
  title,
  description,
  image,
  benefits,
}: AuthVisualProps) {
  return (
    <div
      className="relative hidden min-h-[650px] overflow-hidden rounded-2xl bg-cover bg-center lg:flex lg:flex-col lg:justify-between"
      style={{ backgroundImage: `url(${image})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-[#263B2E]/55" />

      <div className="relative z-10 flex items-center gap-2 p-8 text-white">
        <Heart className="h-7 w-7 fill-white" />
        <span className="text-xl font-bold">WedPlan.</span>
      </div>

      <div className="relative z-10 px-8 pb-16 text-center text-white">
        <h2 className="font-serif text-4xl font-bold leading-tight xl:text-5xl">
          {title}
        </h2>

        <div className="my-5 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-[#D9C28F]" />
          <Heart className="h-6 w-6 text-[#D9C28F]" />
          <span className="h-px w-12 bg-[#D9C28F]" />
        </div>

        <p className="mx-auto max-w-sm text-sm leading-7 text-white/90">
          {description}
        </p>

        <div className="mx-auto mt-9 flex max-w-xs flex-col gap-4 text-left">
          {benefits.map((benefit) => (
            <div
              key={benefit}
              className="flex items-center gap-3 text-sm text-white"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#D9C28F]" />
              {benefit}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 p-6 text-center text-xs text-white/70">
        Making your dream wedding happen.
      </div>
    </div>
  );
}
