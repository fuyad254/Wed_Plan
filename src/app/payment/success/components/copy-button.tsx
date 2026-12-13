"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import toast from "react-hot-toast";

type CopyButtonProps = {
  value: string;
  label?: string;
};

export function CopyButton({ value, label = "Copy" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("Copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked (e.g. insecure contexts); let the user
      // know instead of failing silently.
      toast.error("Could not copy. Please copy the text manually.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : label}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E5E2D5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#526B5A] transition-colors hover:border-[#B89A62]/40 hover:bg-[#F3F1E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B89A62]/40"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : label}
    </button>
  );
}
