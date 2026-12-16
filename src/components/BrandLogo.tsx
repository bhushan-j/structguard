import Image from "next/image";

export default function BrandLogo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <span className="inline-flex items-center">
      <Image
        src="/logo-light.png"
        alt="StructGuard"
        width={1024}
        height={152}
        className={`sg-logo-light ${className}`}
        priority
      />
      <Image
        src="/logo-dark.png"
        alt=""
        width={1024}
        height={152}
        className={`sg-logo-dark ${className}`}
        priority
      />
    </span>
  );
}
