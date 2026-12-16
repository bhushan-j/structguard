const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function BrandLogo({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <span className="inline-flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${basePath}/logo-light.png`}
        alt="StructGuard"
        width={1024}
        height={152}
        className={`sg-logo-light ${className}`}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${basePath}/logo-dark.png`}
        alt=""
        width={1024}
        height={152}
        className={`sg-logo-dark ${className}`}
      />
    </span>
  );
}
