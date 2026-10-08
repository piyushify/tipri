import Link from "next/link";
import type { IconType } from "react-icons";
import { FaBookOpen, FaHouseChimney, FaUser } from "react-icons/fa6";
import { BiSolidBookAdd } from "react-icons/bi";
import { RiRobot3Line } from "react-icons/ri";
import { useLocale } from "@/components/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

type NavItem = {
  href: string;
  labelKey: MessageKey;
  Icon: IconType;
  primary?: boolean;
};

const items: NavItem[] = [
  { href: "/", labelKey: "nav.home", Icon: FaHouseChimney },
  { href: "/explore", labelKey: "nav.explore", Icon: FaBookOpen },
  { href: "/tipri", labelKey: "nav.askTipri", Icon: RiRobot3Line, primary: true },
  { href: "/contribute", labelKey: "nav.contribute", Icon: BiSolidBookAdd },
  { href: "/profile", labelKey: "nav.profile", Icon: FaUser },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavBar({ pathname }: { pathname: string }) {
  const { t } = useLocale();

  return (
    <>
      <header className={`tipri-desktop-nav ${pathname === "/" ? "is-home-hidden" : ""}`}>
        <div className="page flex min-h-16 items-center justify-between gap-8">
          <Link href="/" className="tipri-wordmark">TIPRI <span>AI</span></Link>
          <nav aria-label="Primary">
            <ul className="flex items-center gap-5">
              {items.map(({ href, labelKey, Icon, primary }) => {
                const active = isActive(pathname, href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={`tipri-nav-link ${active ? "is-active" : ""} ${primary ? "is-ai" : ""}`}
                    >
                      <Icon className="size-4" aria-hidden />
                      {t(labelKey)}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>

      <nav aria-label="Primary" className="tipri-mobile-nav">
        <ul className="mx-auto grid max-w-xl grid-cols-5 items-center">
          {items.map(({ href, labelKey, Icon, primary }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href} className="flex justify-center">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`tipri-mobile-link ${active ? "is-active" : ""} ${primary ? "is-ai" : ""}`}
                >
                  <Icon className="size-5" aria-hidden />
                  <span>{t(labelKey)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
