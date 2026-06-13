import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";
import "../globals.css";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/auth/login");
  }

  return (
    // <div className="min-h-screen bg-slate-950 text-slate-100">
    //   <Sidebar user={session.user} />
    //   <main className="lg:ml-80 p-4 lg:p-8">
    //     <div className="mt-12 lg:mt-0 mx-auto w-full max-w-6xl">
    //       {children}
    //     </div>
    //   </main>
    // </div>

    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Sidebar on the left */}
      <Sidebar user={session.user} />

      {/* Main content on the right */}
      <main className="flex-1 p-4 lg:p-8">
        <div className="mt-12 lg:mt-0 mx-auto w-full max-w-6xl">
          {children}
        </div>
      </main>
    </div>

  );
}
