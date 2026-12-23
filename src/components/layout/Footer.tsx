import { useState } from "react";
import { useLocale } from "@/app/providers/LocaleProvider";
import { NAV_ITEMS } from "@/data/navigation";
import { site } from "@/data/site";
import { joinClasses } from "@/utils/format";
import { Brand } from "@/components/ui/Brand";
import { Icon } from "@/components/ui/Icon";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { Modal } from "@/components/ui/Modal";

type Policy = "privacy" | "terms";

export function Footer() {
  const { copy } = useLocale();
  const [policy, setPolicy] = useState<Policy | null>(null);

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__grid">
          <div className="grid content-start gap-3">
            <Brand />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {copy.tagline} {copy.edition}.
            </p>
          </div>

          <nav aria-label={copy.navigation} className="footer__nav">
            {NAV_ITEMS.map((item) => (
              <a key={item.id} href={`#${item.id}`}>
                {copy[item.copyKey]}
              </a>
            ))}
          </nav>

          <div className="footer__social justify-start">
            <LanguageSelector variant="footer" />
            <a
              href={site.channelUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-muted transition-colors hover:text-accent"
            >
              <Icon name="plane" className="!size-4" />
              {copy.officialChannel}
            </a>
            <a
              href={site.contactUrl}
              target="_blank"
              rel="noreferrer noopener"
              dir="ltr"
              className="inline-flex min-h-11 items-center text-sm text-accent transition-colors hover:text-paper"
            >
              {site.contactHandle}
            </a>
          </div>
        </div>

        <div className="footer__wordmark" aria-hidden="true">
          <span className="footer-wordmark" dir="ltr">
            FolkFrame<span className="footer__wordmark-dot">.</span>
          </span>
        </div>

        <div className="footer__legal">
          <p className="text-sm">© {new Date().getFullYear()} FolkFrame Photography</p>
          <p className="meta hidden !text-[0.6rem] md:block">{copy.placeholder}</p>
          <div className="flex flex-wrap gap-x-5">
            {(["privacy", "terms"] as const).map((key) => (
              <button key={key} type="button" onClick={() => setPolicy(key)}>
                {copy[key]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {policy && (
        <Modal
          id="policy-title"
          close={() => setPolicy(null)}
          className="w-[min(92vw,30rem)] p-5 sm:p-7"
        >
          <h2 id="policy-title" className="display-title [--title-size:clamp(2rem,4vw,3rem)]">
            {copy[policy]}
          </h2>
          <p className="my-5 text-sm leading-relaxed text-muted">{copy.policyNote}</p>
          <button
            type="button"
            data-dialog-focus
            onClick={() => setPolicy(null)}
            className={joinClasses(
              "inline-flex min-h-11 items-center border border-accent px-4 text-sm font-semibold text-accent",
              "transition-colors hover:bg-accent hover:text-ink",
            )}
          >
            {copy.close}
          </button>
        </Modal>
      )}
    </footer>
  );
}
