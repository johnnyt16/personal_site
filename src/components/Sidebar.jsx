import { useRef, useState } from 'react';
import { profile, sections } from '../data/resume';
import ThemeToggle from './ThemeToggle';
import ExternalIcon from './ExternalIcon';
import { MailIcon, LinkedInIcon, GitHubIcon, FileIcon } from './Icons';
import { openTerminal } from '../lib/mode';

const contacts = [
  { label: 'Email', href: `mailto:${profile.email}`, Icon: MailIcon, copy: profile.email },
  { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedInIcon, external: true },
  { label: 'GitHub', href: profile.github, Icon: GitHubIcon, external: true },
  { label: 'Resume (PDF)', href: profile.resumeUrl, Icon: FileIcon },
];

/** Sticky left column on desktop; a compact intro block on phones. */
export default function Sidebar({ active }) {
  // Easter egg for touch devices: tap the name five times for the terminal.
  const taps = useRef([]);
  // mailto: does nothing without a default mail app, so the email button
  // also copies the address and says so.
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef();
  function onCopy(text) {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2400);
    }, () => {});
  }
  function onNameTap() {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1500), now];
    if (taps.current.length >= 5) {
      taps.current = [];
      openTerminal();
    }
  }

  return (
    <header className="sidebar">
      <div>
        <h1 className="name" onClick={onNameTap}>
          {profile.name}
        </h1>
        <p className="intro">{profile.intro}</p>
        <p className="status">
          <span className="status-dot" aria-hidden="true" />
          {profile.status}
        </p>

        <nav className="toc" aria-label="Sections">
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined}>
                  <span className="toc-line" aria-hidden="true" />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="sidebar-foot">
        <ul className="contact">
          {contacts.map((c) => {
            const Icon = c.Icon;
            return (
              <li key={c.label} className={c.copy ? 'contact-copy' : undefined}>
                <a
                  className="icon-button"
                  href={c.href}
                  aria-label={c.copy ? `${c.label}: ${c.copy}` : c.label}
                  title={c.copy ?? c.label}
                  onClick={c.copy ? () => onCopy(c.copy) : undefined}
                  {...(c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                >
                  <Icon />
                </a>
                {c.copy && (
                  <span className={`copied${copied ? ' is-shown' : ''}`} role="status">
                    {copied ? 'Email copied' : ''}
                  </span>
                )}
              </li>
            );
          })}
          <li>
            <ThemeToggle />
          </li>
        </ul>
        <p className="kbd-hint">
          <button type="button" className="kbd-link" onClick={() => window.dispatchEvent(new Event('site:palette'))}>
            <kbd>⌘</kbd>
            <kbd>K</kbd>
          </button>{' '}
          to jump around ·{' '}
          <button type="button" className="kbd-link" onClick={openTerminal}>
            <kbd>`</kbd>
          </button>{' '}
          for a terminal
        </p>
      </div>
    </header>
  );
}
