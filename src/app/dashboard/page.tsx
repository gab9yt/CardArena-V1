
"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AvatarCustomizer from "@/components/game/avatar-customizer";
import { Award, Droplets, Star, Coins } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { useLanguage } from "@/context/language-context";
import { useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { PlayerProfile, PlayerStats, Card as GameCardType } from '@/models/game-models';
import { GameCard } from "@/components/game/game-card";
import { PlaceHolderImages } from "@/lib/placeholder-images";

const BASE_XP_PER_LEVEL = 100;

export default function DashboardPage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const playerStatsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'player_stats', user.uid);
  }, [firestore, user]);
  
  const favoriteCardsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'cards');
  }, [firestore, user]);

  const { data: playerProfile } = useDoc<PlayerProfile>(userProfileRef);
  const { data: playerStats } = useDoc<PlayerStats>(playerStatsRef);
  const { data: allCards, isLoading: isLoadingCards } = useCollection<GameCardType>(favoriteCardsRef);

  const favoriteCards = allCards?.filter(card => card.isFavorite).slice(0, 4) ?? [];

  const currentLevel = playerStats?.level || 1;
  const currentXp = playerStats?.xp || 0;
  const xpForNextLevel = currentLevel * BASE_XP_PER_LEVEL;
  const xpProgressPercentage = (currentXp / xpForNextLevel) * 100;

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">{t('playerProfile')}</h1>
        <p className="text-muted-foreground">{t('yourJourneyStartsHere')}</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <AvatarCustomizer />
        </div>
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="font-headline text-3xl flex items-baseline gap-2">
                <span>{playerProfile?.pseudo || playerProfile?.email || 'Player'}</span>
                <span className="text-sm text-muted-foreground font-body font-normal tracking-tight">ID: {user?.uid}</span>
              </CardTitle>
               <div className="flex items-center gap-4 pt-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-1 text-sm">
                  <Award className="w-4 h-4 text-accent" />
                  <span className="font-semibold text-foreground">{playerStats?.level || 1}</span>
                  <span className="text-muted-foreground">{t('level')}</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Droplets className="w-4 h-4 text-accent" />
                  <span className="font-semibold text-foreground">{Math.floor(playerStats?.mana ?? 0)}</span>
                  <span className="text-muted-foreground">{t('Mana')}</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Coins className="w-4 h-4 text-accent" />
                  <span className="font-semibold text-foreground">{playerStats?.coins ?? 0}</span>
                  <span className="text-muted-foreground">{t('Coins')}</span>
                </div>
              </div>
               <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{t('level')} {currentLevel}</span>
                    <span>{currentXp} / {xpForNextLevel} {t('XP')}</span>
                  </div>
                  <Progress value={xpProgressPercentage} className="h-2" />
               </div>
            </CardHeader>
            <CardContent>
              <Separator className="my-6" />
              <div>
                <h3 className="text-xl font-semibold mb-4 font-headline flex items-center gap-2">
                  <Star className="text-accent"/>
                  {t('favoriteCards')}
                </h3>
                {isLoadingCards ? (
                  <p className="text-sm text-muted-foreground">Loading cards...</p>
                ) : favoriteCards.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {favoriteCards.map(card => {
                        const image = PlaceHolderImages.find(p => p.id === (card.imageId || 'card-back'));
                        if (!image) return null;
                        return <GameCard key={card.id} {...card} image={image} name={card.name || 'Unknown Card'} type={card.cardType === 'character' ? 'Creature' : 'Spell'} />
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('noFavoriteCards')}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

    