"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/language-context";
import { Swords } from "lucide-react";

export default function BattlePage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 md:p-8 flex items-center justify-center min-h-[calc(100vh-10rem)]">
      <Card className="w-full max-w-md text-center shadow-2xl shadow-primary/10">
        <CardHeader className="items-center">
          <div className="mx-auto bg-primary/20 text-primary p-4 rounded-full w-fit mb-4">
            <Swords className="w-12 h-12" />
          </div>
          <CardTitle className="font-headline text-3xl">{t('enterTheArena')}</CardTitle>
          <CardDescription>{t('challengeOpponents')}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-6 text-muted-foreground">{t('battleDescription')}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="w-full">{t('findPlayerMatch')}</Button>
            <Button size="lg" variant="secondary" className="w-full">{t('playVsAI')}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
