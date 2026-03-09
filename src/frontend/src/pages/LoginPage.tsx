import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Loader2, LogIn } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveProfile } from "../hooks/useQueries";

interface LoginPageProps {
  needsProfile: boolean;
  onProfileSaved: () => void;
}

export function LoginPage({ needsProfile, onProfileSaved }: LoginPageProps) {
  const { login, loginStatus, isInitializing } = useInternetIdentity();
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("user");
  const saveProfile = useSaveProfile();

  const isLoggingIn = loginStatus === "logging-in";

  const handleSaveProfile = async () => {
    if (!username.trim()) return;
    try {
      await saveProfile.mutateAsync({ username: username.trim(), role });
      toast.success("Profile saved!");
      onProfileSaved();
    } catch {
      toast.error("Failed to save profile");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-5"
          style={{ background: "oklch(0.42 0.12 200)" }}
        />
        <div
          className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full opacity-5"
          style={{ background: "oklch(0.68 0.15 65)" }}
        />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: "oklch(0.42 0.12 200)" }}
          >
            <Globe className="h-7 w-7 text-white" />
          </div>
          <h1 className="font-display text-3xl font-black text-foreground">
            Travel CRM
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Nusrat & Muskan Travels
          </p>
        </div>

        <div className="bg-card rounded-2xl shadow-elevated border border-border p-6">
          {!needsProfile ? (
            <>
              <h2 className="font-display font-bold text-xl mb-1">
                Welcome back
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                Sign in to manage your leads
              </p>
              <Button
                className="w-full"
                onClick={() => login()}
                disabled={isLoggingIn || isInitializing}
                data-ocid="login.primary_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing
                    in...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" /> Sign in with Internet
                    Identity
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <h2 className="font-display font-bold text-xl mb-1">
                Set up your profile
              </h2>
              <p className="text-muted-foreground text-sm mb-5">
                First time here? Let&apos;s get you set up.
              </p>

              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="p-username"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide"
                  >
                    Your Name
                  </Label>
                  <Input
                    id="p-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. Muskan"
                    className="mt-1"
                    data-ocid="profile.input"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Role
                  </Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger className="mt-1" data-ocid="profile.select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="user">Agent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  className="w-full"
                  onClick={handleSaveProfile}
                  disabled={!username.trim() || saveProfile.isPending}
                  data-ocid="profile.submit_button"
                >
                  {saveProfile.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />{" "}
                      Saving...
                    </>
                  ) : (
                    "Save & Continue"
                  )}
                </Button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}
