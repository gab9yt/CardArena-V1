
"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth, useUser } from "@/firebase";
import { initiateEmailSignIn } from "@/firebase/non-blocking-login";
import { useToast } from "@/hooks/use-toast";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { LanguageProvider, useLanguage } from "@/context/language-context";
import LanguageSwitcher from "@/components/language-switcher";
import Logo from "@/components/game/logo";
import { Loader } from "@/components/ui/loader";

function LoginPageContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (user) {
      router.push("/dashboard/battle");
    }
  }, [user, router]);

  const handleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!auth) {
      toast({
        variant: "destructive",
        title: t('error'),
        description: t('authServiceUnavailable'),
      });
      return;
    }
    if (!email || !password) {
      toast({
        variant: "destructive",
        title: t('loginError'),
        description: t('fillAllFields'),
      });
      return;
    }
    initiateEmailSignIn(auth, email, password);
  };

  if (isUserLoading) {
    return <div className="flex min-h-screen items-center justify-center"><Loader /></div>;
  }
  
  if (user) {
    return null; // The useEffect above will handle the redirection.
  }

  return (
    <main className="flex items-center justify-center min-h-screen bg-background p-4">
       <div className="absolute top-4 right-4">
          <LanguageSwitcher />
        </div>
      <Card className="mx-auto max-w-sm w-full border-primary/20">
        <CardHeader className="space-y-2 text-center">
            <Link href="/" className="flex flex-col items-center justify-center gap-2 text-foreground">
              <Logo size={48} />
              <h1 className="font-headline text-3xl font-bold tracking-tighter">CardArena</h1>
            </Link>
            <CardTitle className="text-2xl font-headline font-semibold !mt-6">{t('loginToYourArena')}</CardTitle>
            <CardDescription>{t('enterEmailToLogin')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">{t('password')}</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <Button type="submit" className="w-full mt-2" onClick={handleLogin}>
              {t('login')}
            </Button>
          </div>
          <div className="mt-4 text-center text-sm">
            {t('dontHaveAccount')}{" "}
            <Link href="/signup" className="underline text-primary hover:text-primary/80 font-semibold">
              {t('signUp')}
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

export default function LoginPage() {
  return (
    <FirebaseClientProvider>
        <LanguageProvider>
            <LoginPageContent />
        </LanguageProvider>
    </FirebaseClientProvider>
  )
}
