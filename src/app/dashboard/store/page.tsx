
"use client";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Gift, Clock } from 'lucide-react';
import { useLanguage } from '@/context/language-context';
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc, updateDocumentNonBlocking } from "@/firebase";
import { collection, doc, writeBatch, serverTimestamp } from "firebase/firestore";
import type { CardPack, PlayerStats, Card as GameCardType } from '@/models/game-models';
import { ALL_CARDS, type CardData } from '@/lib/card-data';
import { GameCard } from '@/components/game/game-card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';


export default function StorePage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isClaiming, setIsClaiming] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [obtainedCards, setObtainedCards] = useState<GameCardType[]>([]);

  const playerStatsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'player_stats', user.uid);
  }, [firestore, user]);
  
  const { data: playerStats } = useDoc<PlayerStats>(playerStatsRef);

  const cardPacksRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'card_packs');
  }, [firestore]);

  const { data: cardPacks, isLoading } = useCollection<CardPack>(cardPacksRef);

  const canClaimFreePack = true; // For now, we don't implement the 24h logic

  const handleClaimFreePack = async () => {
    if (!user || !firestore || !canClaimFreePack || isClaiming) return;
    
    setIsClaiming(true);

    try {
        const batch = writeBatch(firestore);
        const newCards: GameCardType[] = [];
        
        // Select 4 random cards to give to the player
        for (let i = 0; i < 4; i++) {
            const randomCardData = ALL_CARDS[Math.floor(Math.random() * ALL_CARDS.length)];
            const newCardRef = doc(collection(firestore, 'users', user.uid, 'cards'));
            
            const newCard: GameCardType = {
                ...randomCardData,
                id: newCardRef.id,
                isFavorite: false,
            };
            
            batch.set(newCardRef, newCard);
            newCards.push(newCard);
        }
        
        setObtainedCards(newCards);

        // Update the last claimed timestamp - disabled for now
        // const statsRef = doc(firestore, 'player_stats', user.uid);
        // batch.update(statsRef, { lastFreePackClaimed: serverTimestamp() });
        
        await batch.commit();

        toast({
          title: t('packClaimed'),
          description: t('cardsAddedToDeck'),
        });

        setIsModalOpen(true);

    } catch (error) {
        console.error("Error claiming free pack:", error);
        toast({
            variant: "destructive",
            title: t('error'),
            description: t('failedToClaimPack'),
        });
    } finally {
        setIsClaiming(false);
    }
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">{t('packOpened')}</DialogTitle>
            <DialogDescription>{t('newCardsInCollection')}</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 mt-4">
              {obtainedCards.map(card => {
                  const image = PlaceHolderImages.find(p => p.id === (card.imageId || 'card-back-reward'));
                  return image ? <GameCard key={card.id} {...card} image={image} name={card.name || 'Unknown Card'} type={card.cardType === 'character' ? 'Creature' : 'Spell'} /> : null;
              })}
          </div>
        </DialogContent>
      </Dialog>


      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">{t('cardStore')}</h1>
        <p className="text-muted-foreground">{t('claimYourPacks')}</p>
      </header>

      <div className="mb-12">
        <Card className={cn(
            "bg-gradient-to-br from-primary/20 to-primary/5 border-primary/20 transition-all",
            canClaimFreePack && "hover:border-primary/50"
        )}>
            <CardHeader className="flex-row items-center gap-4">
                <Gift className="w-8 h-8 text-primary flex-shrink-0" />
                <div className="flex-grow">
                    <CardTitle className="font-headline">{t('yourDailyFreePacks')}</CardTitle>
                    <CardDescription>{t('comeBackForNewCards')}</CardDescription>
                </div>
                 <div className="flex-shrink-0">
                    {canClaimFreePack ? (
                        <Button onClick={handleClaimFreePack} disabled={isClaiming}>
                            {isClaiming ? t('claiming') : t('claimPack')}
                        </Button>
                    ) : (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 rounded-md bg-secondary">
                            <Clock className="w-4 h-4" />
                            <span>24:00:00</span>
                        </div>
                    )}
                </div>
            </CardHeader>
        </Card>
      </div>

       <div>
            <h2 className="text-3xl font-headline font-bold text-foreground mb-6">{t('premiumPacks')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {isLoading ? (
                    <p className="text-muted-foreground col-span-full text-center">Loading store...</p>
                ) : cardPacks && cardPacks.length > 0 ? cardPacks.map(pack => {
                const image = PlaceHolderImages.find(p => p.id === (pack.imageId || 'card-pack-1'));
                return (
                    <Card key={pack.id} className="text-center overflow-hidden group">
                        <CardContent className="p-0">
                            {image && (
                                <div className="relative aspect-[3/4] w-full">
                                    <Image
                                        src={image.imageUrl}
                                        alt={image.description}
                                        data-ai-hint={image.imageHint}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                                    />
                                </div>
                            )}
                        </CardContent>
                    <CardHeader>
                        <CardTitle className="font-headline">{pack.name || 'Card Pack'}</CardTitle>
                        <CardDescription className="text-accent font-bold text-lg">{pack.price || t('Free')}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button className="w-full">{t('buyPack')}</Button>
                    </CardFooter>
                    </Card>
                );
                }) : (
                    <p className="text-muted-foreground col-span-full text-center">{t('noCardPacksAvailable')}</p>
                )}
            </div>
       </div>
    </div>
  );
}
