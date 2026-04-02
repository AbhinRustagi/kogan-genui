import { Suspense } from "react";
import AppShell from "@/components/layout/AppShell";

export default function Page() {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AppShell />
    </Suspense>
  );
}

function ShellSkeleton() {
  return (
    <div className="h-dvh flex items-center justify-center bg-[#fafafa]">
      <div className="text-center space-y-4 px-6 animate-pulse">
        <div className="h-8 w-48 bg-gray-100 rounded-lg mx-auto" />
        <div className="h-4 w-64 bg-gray-100 rounded mx-auto" />
        <div className="h-12 w-72 bg-red-50 rounded-xl mx-auto mt-8" />
      </div>
    </div>
  );
}
