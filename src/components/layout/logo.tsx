import Image from "next/image";
import mark from "../../../public/brand/numkora-logo.png";

/** The official Numkora logo mark (transparent PNG, works on light and dark surfaces). */
export function NumkoraMark({ size = 36, className }: { size?: number; className?: string }) {
  return <Image src={mark} alt="" width={size} height={size} priority className={className} style={{ width: size, height: size }} />;
}

/** Mark + wordmark, used in the header and footer. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <NumkoraMark size={36} />
      <span className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">Numkora</span>
    </span>
  );
}
