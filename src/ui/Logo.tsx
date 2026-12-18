export function Logo() {
  return (
    <a className="logo" href="#/" aria-label="TabForge library">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="var(--accent)" />
        <path d="M7 10h18M7 16h18M7 22h18" stroke="var(--bg)" strokeWidth="2" />
        <circle cx="13" cy="16" r="3" fill="var(--bg)" />
      </svg>
      <span>TabForge</span>
    </a>
  );
}
