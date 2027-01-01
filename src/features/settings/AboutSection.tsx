import { ArrowSquareOut, GithubLogo, Globe, SquaresFour } from '@phosphor-icons/react';
import type { ComponentType, ReactNode } from 'react';
import { api } from '@/lib/api';
import { isTauri } from '@/lib/tauri';
import { toastError } from '@/lib/toasts';
import pkg from '../../../package.json';

const LINKS: {
  href: string;
  title: string;
  shown: string;
  icon: ComponentType<{ size?: number }>;
}[] = [
  {
    href: 'https://github.com/TheHolyOneZ/ZSortMail',
    title: 'Project on GitHub',
    shown: 'github.com/TheHolyOneZ/ZSortMail',
    icon: GithubLogo,
  },
  {
    href: 'https://zsync.eu/zsortmail/',
    title: 'Website and downloads',
    shown: 'zsync.eu/zsortmail',
    icon: Globe,
  },
  {
    href: 'https://zsync.eu/',
    title: 'More projects',
    shown: 'zsync.eu',
    icon: SquaresFour,
  },
];

function open(href: string) {
  return (e: { preventDefault: () => void }) => {
    if (!isTauri()) return;
    e.preventDefault();
    void api.openLink(href).catch(toastError);
  };
}

function Fact({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="border-b border-rule py-4">
      <dt className="text-body font-medium">{name}</dt>
      <dd className="mt-0.5 max-w-[60ch] text-ui text-text-2">{children}</dd>
    </div>
  );
}

export function AboutSection() {
  return (
    <>
      <div className="flex items-center gap-4">
        <img src="/icon.png" alt="" width={56} height={56} className="size-14 shrink-0" />
        <div className="min-w-0">
          <h2 className="flex items-baseline gap-3 text-title font-semibold tracking-[-0.01em]">
            ZSortMail
            <span className="text-ui font-medium text-text-2">Version {pkg.version}</span>
          </h2>
          <p className="mt-0.5 text-ui text-text-2">
            Gmail organised around people. Local, private, on your computer.
          </p>
        </div>
      </div>

      <ul className="mt-6 grid gap-2 sm:grid-cols-2" aria-label="Links">
        {LINKS.map(({ href, title, shown, icon: Icon }) => (
          <li key={href}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              onClick={open(href)}
              className="flex items-center gap-3 rounded-control border border-rule-strong px-3 py-3 transition-colors hover:bg-hover"
            >
              <Icon size={22} />
              <span className="min-w-0 flex-1">
                <span className="block text-body font-medium">{title}</span>
                <span className="block truncate text-meta text-text-2">{shown}</span>
              </span>
              <ArrowSquareOut size={15} aria-hidden="true" className="shrink-0 text-text-2" />
            </a>
          </li>
        ))}
      </ul>

      <dl className="mt-6">
        <Fact name="Made by">TheHolyOneZ and contributors, as free software.</Fact>
        <Fact name="Licence">GPL-3.0-or-later. No server and no telemetry.</Fact>
        <Fact name="Your mail">
          A copy of your mail lives in a database on this computer. Nothing is sent anywhere except
          to Google, and nothing is ever deleted from Gmail for good.
        </Fact>
        <Fact name="Updating">
          Download the new installer from the website or the Releases page and run it over the old
          version. Your mail copy, settings and linked accounts stay. On Windows the installer asks
          whether to uninstall first; either choice works, and the uninstaller keeps your data
          unless you tick Delete the application data.
        </Fact>
        <Fact name="Asked to link Gmail again?">
          While your Google project is in Testing, Google ends the sign-in after 7 days, whether or
          not you updated. In the Google Cloud console open Audience, press Publish app and confirm,
          then link again once. If Publish app stays greyed out, you can stay in Testing and press
          Link again once a week. Publishing is not the same as verifying: you do not have to verify
          the branding for your own use.
        </Fact>
        <Fact name="Adding another Gmail address">
          Press Add another Gmail account in Settings, Accounts. It uses the Google setup you
          already made, so there is nothing to set up again. While your Google project is in
          Testing, add the address under Test users on the Audience page first, or Google says
          Access blocked.
        </Fact>
      </dl>
    </>
  );
}
