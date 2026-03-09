import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin, useUserProfile } from "./hooks/useQueries";
import { DashboardPage } from "./pages/DashboardPage";
import { LeadDetailPage } from "./pages/LeadDetailPage";
import { LoginPage } from "./pages/LoginPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function AppInner() {
  const { identity, isInitializing, clear } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const profileQuery = useUserProfile();
  const isAdminQuery = useIsAdmin();

  const [currentLeadId, setCurrentLeadId] = useState<bigint | null>(null);

  const profile = profileQuery.data;
  const isAdmin = isAdminQuery.data ?? false;

  const isLoading =
    isInitializing ||
    (isLoggedIn && (profileQuery.isLoading || isAdminQuery.isLoading));

  if (isLoading) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="app.loading_state"
      >
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-40 mx-auto" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4 mx-auto" />
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage needsProfile={false} onProfileSaved={() => {}} />;
  }

  if (!profile) {
    return (
      <LoginPage
        needsProfile={true}
        onProfileSaved={() => {
          profileQuery.refetch();
          isAdminQuery.refetch();
        }}
      />
    );
  }

  if (currentLeadId !== null) {
    return (
      <LeadDetailPage
        leadId={currentLeadId}
        isAdmin={isAdmin}
        username={profile.username}
        onBack={() => setCurrentLeadId(null)}
      />
    );
  }

  return (
    <DashboardPage
      isAdmin={isAdmin}
      username={profile.username}
      onLeadClick={(id) => setCurrentLeadId(id)}
      onLogout={clear}
    />
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppInner />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  );
}
