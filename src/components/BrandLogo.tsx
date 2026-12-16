export default function BrandLogo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <span className="inline-flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-light.png"
        alt="StructGuard"
        width={1024}
        height={152}
        className={`sg-logo-light ${className}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-dark.png"
        alt="StructGuard"
        width={1024}
        height={152}
        className={`sg-logo-dark ${className}`}
      />
    </span>
  );
}
