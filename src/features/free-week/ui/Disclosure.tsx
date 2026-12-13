type DisclosureCopy = { before: string; sms: string; between: string; privacy: string; after: string };

/** Call and text consent line under a lead form. The legal pages exist in English only. */
export function Disclosure({ copy, className }: { copy: DisclosureCopy; className?: string }) {
  return (
    <p className={className}>
      {copy.before}
      <a href="/sms-terms" className="underline">
        {copy.sms}
      </a>
      {copy.between}
      <a href="/privacy" className="underline">
        {copy.privacy}
      </a>
      {copy.after}
    </p>
  );
}
