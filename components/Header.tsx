import Image from "next/image";
import BusinessLogo from "../public/logos/business-logo.webp";
import Link from "next/link";

export function Header() {
  //[#724816] - dark brown
  //[#F0DAAE] - light brown
  return (
    <>
      <header className="flex justify-between items-center bg-[#724816] pt-2 pr-2 pb-2 pl-2">
        <div className="cursor-pointer">
          <Link href="/">
            <Image
              src={BusinessLogo}
              alt="Business Logo Preview"
              className="w-15"
            />
          </Link>
        </div>

        {/* Temporary shortcut to the admin login, for demos */}
        <Link
          href="/admin"
          className="mr-3 rounded-xl border border-white px-4 py-2 text-white transition-colors duration-300 hover:bg-white/20"
        >
          Admin
        </Link>
      </header>
    </>
  );
}