// components/ConnectDiscordButton.tsx
"use client";

import { signIn } from "next-auth/react";
// import { DiscordIcon } from "@/components/icons"; // optional – or use SVG below

export default function ConnectDiscordButton() {
  return (
    <button
      onClick={() => signIn("discord", { callbackUrl: "/" })}
      className="
        inline-flex items-center gap-2.5
        px-6 py-3 rounded-lg
        font-medium text-white
        bg-[#5865F2] hover:bg-[#4752C4]
        transition-colors
        focus:outline-none focus:ring-2 focus:ring-[#5865F2]/50
      "
    >
      {/* Simple Discord logo SVG (you can replace with your own icon) */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495a18.269 18.269 0 00-5.487 0 12.64 12.64 0 00-.6172-1.2495.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8851 1.515.0699.0699 0 00-.032.0277C.5336 9.0458-.319 13.5799.0992 18.0578a.077.077 0 00.072.0852 19.3943 19.3943 0 005.652-.822.076.076 0 00.056-.074c.336-.259.637-.555.893-.873a.077.077 0 01.084-.07c2.118.16 4.26.724 6.286 1.67.026.005.052.01.078.01a.075.075 0 00.041-.07c.234-2.591.538-5.183.893-7.789a.078.078 0 01.084-.07c2.026-.946 4.168-1.51 6.286-1.67a.077.077 0 01.084.07c.256.318.557.614.893.873a.076.076 0 00.056.074 19.5 19.5 0 005.654.822.077.077 0 00.072-.085c.52-5.038-.355-9.416-1.453-13.697a.076.076 0 00-.032-.028z" />
      </svg>

      Connect with Discord
    </button>
  );
}