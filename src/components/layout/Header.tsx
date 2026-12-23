import { useEffect, useState } from "react";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ScrollTrigger } from "@/animations/core/gsap";
import { NAV_ITEMS } from "@/data/navigation";
import { site } from "@/data/site";
import { joinClasses } from "@/utils/format";
import { Brand } from "@/components/ui/Brand";
import { Icon } from "@/components/ui/Icon";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { MobileMenu } from "./MobileMenu";

export function Header({ active }: { active: string }) {
  const { copy } = useLocale();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => setSolid(self.scroll() > 24),
    });
    setSolid(window.scrollY > 24);
    return () => trigger.kill();
  }, []);

  return (
    <>
      <header className="site-header" data-solid={solid}>
        <div className="shell site-header__inner">
          <Brand />

          <nav
            aria-label={copy.navigation}
            className="hidden min-w-0 items-center gap-[clamp(0.65rem,1.5vw,1.6rem)] lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const current = active === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={current ? "location" : undefined}
                  className={joinClasses(
                    "inline-flex min-h-11 items-center gap-1.5 text-center text-[0.8rem] font-semibold transition-colors hover:text-accent",
                    current ? "text-accent" : "text-paper/85",
                  )}
                >
                  {current && <span aria-hidden="true" className="size-1.5 shrink-0 bg-accent" />}
                  {copy[item.copyKey]}
                </a>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <LanguageSelector />
            <a
              href={site.channelUrl}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`${copy.officialChannel}: Telegram`}
              className="hidden min-h-11 items-center rounded-4xl gap-2 border border-paper/30 px-3 text-[0.8rem] font-semibold transition-colors hover:border-accent hover:text-accent xl:inline-flex"
            >
              <Icon name="plane" className="!size-4" />
             
            </a>
            <button
              type="button"
              aria-label={copy.navigation}
              aria-controls="mobile-navigation"
              aria-expanded={menu}
              onClick={() => setMenu(true)}
              className="icon-button lg:hidden"
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menu} onClose={() => setMenu(false)} active={active} />
    </>
  );
}
