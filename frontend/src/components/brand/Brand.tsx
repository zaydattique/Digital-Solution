"use client";
import { useSite } from "./SiteContext";
import { brandAssets } from "./assets";

type BrandProps = { compact?: boolean; light?: boolean };
export function Brand({ compact = false, light = false }: BrandProps) {
  const site = useSite();
  const name = site["brand.name"] || "HavocX Agency";
  const configured = site["brand.logoUrl"];
  const builtIn = !configured || configured === brandAssets.logoDark || configured === brandAssets.logoLight;
  const logo = builtIn ? (light ? brandAssets.logoLight : brandAssets.logoDark) : configured;
  return <span className={`hx-brand${compact ? " hx-brand--compact" : ""}`}>
    {/* Approved raster artwork is intentionally used at its native aspect ratio. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img className="hx-brand-image" src={logo} alt={name} width={640} height={139} style={{width:compact?"min(154px,42vw)":"min(210px,48vw)",height:"auto",objectFit:"contain"}}/>
  </span>;
}
