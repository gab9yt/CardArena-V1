
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ManaClickerGame from "@/components/game/mana-clicker-game";
import { useLanguage } from "@/context/language-context";
import { Gamepad2, MousePointerClick, ShieldCheck, Gem } from "lucide-react";
import type { LucideIcon } from "lucide-react";

type MiniGame = {
  name: string;
  description: string;
  icon: LucideIcon;
  reward: string;
  component?: React.ReactNode;
}

const miniGames: MiniGame[] = [
  { 
    name: "Mana Clicker", 
    description: "Clicktogeneratemana", 
    icon: MousePointerClick, 
    reward: "Mana",
    component: <ManaClickerGame />
  },
  { name: "Reflex Guard", description: "Blockincomingattacks", icon: ShieldCheck, reward: "XP" },
  { name: "Gem Collector", description: "Gatherfallinggems", icon: Gem, reward: "Items" },
];

export default function MiniGamesPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">{t('miniGamesArcade')}</h1>
        <p className="text-muted-foreground">{t('playSimpleGames')}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {miniGames.map(game => (
          <Card key={game.name} className="flex flex-col">
            <CardHeader className="items-center text-center">
              <div className="p-4 bg-primary/20 rounded-full text-primary w-fit mb-2">
                <game.icon className="w-8 h-8" />
              </div>
              <CardTitle className="font-headline">{game.name}</CardTitle>
              <CardDescription>{t(game.description.replace(/ /g, '').replace('.', '') as any)}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-sm text-muted-foreground">{t('reward')}</p>
                <p className="font-bold text-accent">{t(game.reward as any)}</p>
              </div>
            </CardContent>
            <CardContent>
              {game.component ? (
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="w-full">{t('playNow')}</Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="font-headline text-2xl">{game.name}</DialogTitle>
                    </DialogHeader>
                    {game.component}
                  </DialogContent>
                </Dialog>
              ) : (
                <Button className="w-full" disabled>{t('playNow')}</Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
