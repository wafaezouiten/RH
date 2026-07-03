import { Avatar, AvatarFallback } from "../ui/avatar";
import { Separator } from "../ui/separator";
import { UserRole, getRoleDetails } from "./Sidebar";
import { ProfileSlideOver } from "./ProfileSlideOver";
import { useState } from "react";

interface HeaderProps {
  breadcrumb: string;
  role?: UserRole;
  user?: any;
}


export function Header({ breadcrumb, role = "employee", user }: HeaderProps) {
  const details = getRoleDetails(role);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const displayName = user ? `${user.prenom} ${user.name}` : details.name;
  const initials = user ? `${user.prenom[0]}${user.name[0]}`.toUpperCase() : details.initials;

  return (
    <header className="flex w-full items-center justify-between px-8 py-4 bg-[#ffffffcc] border-b border-slate-100 backdrop-blur-md sticky top-0 z-10">
      <nav className="inline-flex items-center gap-2">
        <span className="[font-family:'Inter',Helvetica] font-medium text-slate-400 text-sm leading-5 whitespace-nowrap">
          Pages /
        </span>
        <span className="[font-family:'Inter',Helvetica] font-normal text-blue-900 text-sm leading-5 whitespace-nowrap capitalize">
          {breadcrumb.replace(/-/g, " ")}
        </span>
      </nav>
      <div className="inline-flex items-center gap-6">
        <Separator orientation="vertical" className="h-8 bg-slate-100 hidden sm:block" />
        <div className="inline-flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setIsProfileOpen(true)}>
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="[font-family:'Inter',Helvetica] font-medium text-blue-900 text-sm leading-5 whitespace-nowrap">
              {displayName}
            </span>
          </div>
          <Avatar className="w-9 h-9 rounded-lg overflow-hidden border-2 border-transparent hover:border-[#00236f]/10 transition-colors">
            <AvatarFallback className="bg-[#dce1ff] rounded-lg [font-family:'Inter',Helvetica] font-bold text-[#00236f] text-xs leading-4">
              {initials}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      <ProfileSlideOver 
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
        roleDetails={details}
      />
    </header>
  );
}
