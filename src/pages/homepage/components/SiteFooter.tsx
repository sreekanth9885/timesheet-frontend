// src/components/home/SiteFooter.tsx
const SiteFooter = () => (
  <footer className="mx-auto w-[min(1180px,92%)] border-t border-[#e8e5ef] py-8">
    <div className="mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-[#8b88a5]">
      <p className="m-0 text-sm text-[#595b73]">
        AI-powered timesheets, projects and invoicing.
      </p>

      <span className="h-3 w-px bg-[#ddd8ec]" aria-hidden="true" />

      <span>© {new Date().getFullYear()} Fintrin. All rights reserved.</span>

      <span className="h-3 w-px bg-[#ddd8ec]" aria-hidden="true" />

      <span>
        Powered by{" "}
        <a
          href="https://ornatetech.com"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#6515ad] transition-colors hover:text-[#4432b8] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0865c5]"
        >
          Ornate Tech
        </a>
      </span>
    </div>
  </footer>
);

export default SiteFooter;
