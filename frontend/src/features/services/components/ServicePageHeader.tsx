"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useSite } from "@/src/components/brand/SiteContext";
import { navigationLinks } from "@/src/features/content/navigation";
import { Brand } from "@/src/components/brand/Brand";
import { engineeringMenuGroups as serviceMenuGroups, getServiceItemHref } from "@/src/features/services/data/services";

type ServicePageHeaderProps = {
  backHref?: string;
  backLabel?: string;
};

export function ServicePageHeader({ backHref, backLabel = "Back to home" }: ServicePageHeaderProps) {
  const site=useSite();
  const links=navigationLinks(site,"primary");
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenus = () => {
    setMenuOpen(false);
    setServicesOpen(false);
  };

  useEffect(() => {
    if(!menuOpen&&!servicesOpen)return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && (menuOpen || servicesOpen)) {
        event.preventDefault();
        closeMenus();
        if (menuOpen) menuButtonRef.current?.focus();
        else servicesButtonRef.current?.focus();
      }
      if (event.key !== "Tab" || !menuOpen || !window.matchMedia("(max-width: 1050px)").matches) return;
      const items = Array.from(headerRef.current?.querySelectorAll<HTMLElement>("a, button:not([disabled])") ?? [])
        .filter((item) => item.getClientRects().length > 0);
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === items[items.length - 1]) {
        event.preventDefault();
        items[0].focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) closeMenus();
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen, servicesOpen]);

  useEffect(() => {
    if (!menuOpen || !window.matchMedia("(max-width: 1050px)").matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [menuOpen]);

  return (
    <header className="hx-nav" ref={headerRef}>
      <a className="hx-nav-brand" href="/" aria-label="HavocX Agency homepage" onClick={closeMenus}>
        <Brand compact />
      </a>
      <nav id="hx-primary-nav" aria-label="Primary navigation" className={menuOpen ? "hx-nav-links is-open" : "hx-nav-links"}>
        {links.map(link=>link.href!=="/services"?<a key={link.href} href={link.href} onClick={closeMenus}>{link.label}</a>:<div className="hx-nav-dropdown" key={link.href}>
          <button
            ref={servicesButtonRef}
            type="button"
            className="hx-services-trigger"
            aria-expanded={servicesOpen}
            aria-controls="hx-service-menu"
            onClick={() => setServicesOpen((current) => !current)}
          >
            {link.label} <ChevronDown aria-hidden="true" size={15} />
          </button>
          <div id="hx-service-menu" className={servicesOpen ? "hx-mega is-open" : "hx-mega"}>
            <div className="hx-mega-heading"><div><span>OUR SERVICES</span></div><a href="/services" onClick={closeMenus}>All services <ArrowUpRight aria-hidden="true" size={16}/></a></div>
            {serviceMenuGroups.map((group) => (
              <div className={`hx-mega-group hx-mega-${group.id}`} key={group.id}>
                <a className="hx-mega-title" href={`/services/${group.id}`} onClick={closeMenus}>
                  {group.title}<ArrowUpRight aria-hidden="true" size={15} />
                </a>
                <div className="hx-mega-items">{group.services.map((service) => (
                  <a href={getServiceItemHref(service, group.id)} key={service} onClick={closeMenus}>{service}</a>
                ))}</div>
              </div>
            ))}
          </div>
        </div>)}
        {backHref && <a href={backHref} className="hx-context-back" onClick={closeMenus}>{backLabel}</a>}
        <a className="hx-mobile-contact" href="/book-a-demo" onClick={closeMenus}>Start a project <ArrowUpRight size={18}/></a>
      </nav>
      <a className="hx-nav-cta" href="/book-a-demo" onClick={closeMenus}>
        Start a project <ArrowUpRight aria-hidden="true" size={18} />
      </a>
      <button
        ref={menuButtonRef}
        className="hx-menu"
        type="button"
        onClick={() => {
          setMenuOpen((current) => !current);
          setServicesOpen(false);
        }}
        aria-expanded={menuOpen}
        aria-controls="hx-primary-nav"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
      >
        {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
    </header>
  );
}
