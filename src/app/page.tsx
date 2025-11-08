
"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gem, Hammer, Replace, Swords } from "lucide-react";
import { useUser } from "@/firebase";
import { useEffect } from "react";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { LanguageProvider, useLanguage } from "@/context/language-context";
import LanguageSwitcher from "@/components/language-switcher";
import Logo from "@/components/game/logo";
import { Loader } from "@/components/ui/loader";
import HeroAnimation from "@/components/game/hero-animation";

function LandingPageContent() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    if (user) {
      router.push("/dashboard/battle");
    }
  }, [user, router]);

  if (isUserLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader />
      </div>
    );
  }

  if (user) {
    return null; // The useEffect above will handle the redirection.
  }

  const features = [
    { icon: Gem, title: "collect", description: "collectDescription" },
    { icon: Swords, title: "battle", description: "battleDescription" },
    { icon: Hammer, title: "craft", description: "craftDescription" },
    { icon: Replace, title: "trade", description: "tradeDescription" },
  ];

  return (
    <>
      <HeroAnimation />
      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen bg-transparent p-4 text-center">
        <div className="absolute top-4 right-4">
          <LanguageSwitcher />
        </div>
        <div className="flex flex-col items-center justify-center gap-2 mb-6">
          <Logo size={80} />
          <h1 className="font-headline text-6xl font-bold tracking-tighter">CardArena</h1>
        </div>
        <p className="max-w-2xl text-lg text-muted-foreground mb-8">
          {t('welcomeMessage')}
        </p>
        <div className="flex gap-4 mb-12">
          <Button size="lg" asChild>
              <Link href="/signup">{t('playNow')}</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">{t('login')}</Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
          {features.map((feature, index) => (
              <Card key={index} className="bg-card/50 border border-transparent hover:border-primary/50 hover:bg-card transition-all group backdrop-blur-sm">
                  <CardHeader className="items-center">
                      <div className="p-3 bg-secondary rounded-full mb-2 border border-border group-hover:border-primary/50 group-hover:bg-primary/10 transition-all">
                        <feature.icon className="w-8 h-8 text-primary group-hover:text-primary transition-all"/>
                      </div>
                      <CardTitle className="font-headline text-xl font-semibold">{t(feature.title)}</CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-sm text-muted-foreground">{t(feature.description)}</p>
                  </CardContent>
              </Card>
          ))}
        </div>
      </main>
    </>
  );
}

export default function LandingPage() {
  return (
    <FirebaseClientProvider>
        <LanguageProvider>
            <LandingPageContent />
        </LanguageProvider>
    </FirebaseClientProvider>
  )
}
