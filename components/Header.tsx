"use client";

import Image from "next/image";
import BusinessLogo from "../public/logos/business-logo.webp";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSecretTap } from "../src/app/lib/useSecretTap";

export function Header() {
  //[#724816] - dark brown
  //[#F0DAAE] - light brown
  const router = useRouter();

  // 5 quick clicks on the logo open the admin login.
  const registerTap = useSecretTap(() => router.push("/admin"));

  return (
    <>
      <header className="flex justify-between items-center bg-[#724816] pt-2 pr-2 pb-2 pl-2">
        <div className="cursor-pointer">
          <Link
            href="/"
            onClick={(e) => {
              // On the 5th click, stop the link from going to "/" so it
              // doesn't override the redirect to /admin.
              if (registerTap()) e.preventDefault();
            }}
          >
            <Image
              src={BusinessLogo}
              alt="Business Logo Preview"
              className="w-15"
            />
          </Link>
        </div>
      </header>
    </>
  );
}