
"use client";
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { GameCard } from '@/components/game/game-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useLanguage } from '@/context/language-context';
import { Card as UICard, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Swords, Shield, Star, Droplets, Zap, BookOpen, Award, PlusCircle, Save, Check, X, Library, Trash2, Pencil } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, doc, addDoc, updateDoc, serverTimestamp, deleteDoc } from "firebase/firestore";
import type { Card, Deck } from '@/models/game-models';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const MAX_DECK_SIZE = 12;
const MAX_OBJECT_CARDS = 3;

export default function DeckPage() {
    const { t } = useLanguage();
    const { toast } = useToast();
    const [selectedCard, setSelectedCard] = useState<Card | null>(null);
    const { user } = useUser();
    const firestore = useFirestore();

    const [isBuilding, setIsBuilding] = useState(false);
    const [deckName, setDeckName] = useState('');
    const [currentDeck, setCurrentDeck] = useState<Card[]>([]);
    const [isSaving, setIsSaving] = useState(false);
    const [editingDeckId, setEditingDeckId] = useState<string | null>(null);


    const userCardsRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'cards');
    }, [firestore, user]);
    
    const userDecksRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return collection(firestore, 'users', user.uid, 'decks');
    }, [firestore, user]);

    const { data: ownedCards, isLoading: isLoadingCards } = useCollection<Card>(userCardsRef);
    const { data: decks, isLoading: isLoadingDecks } = useCollection<Deck>(userDecksRef);

    const handleCardClick = (card: Card) => {
        setSelectedCard(card);
    }
    
    const handleCancelBuild = () => {
        setIsBuilding(false);
        setDeckName('');
        setCurrentDeck([]);
        setEditingDeckId(null);
    }

    const handleSaveDeck = async () => {
        if (!user || !firestore) return;
        
        if (!deckName.trim()) {
            toast({
                variant: 'destructive',
                title: t('Nom manquant'),
                description: t('Veuillez donner un nom à votre deck.'),
            });
            return;
        }

        setIsSaving(true);
        try {
            const deckData = {
                name: deckName,
                cardIds: currentDeck.map(c => c.id),
                createdAt: serverTimestamp()
            };

            if (editingDeckId) {
                // Update existing deck
                const deckRef = doc(firestore, 'users', user.uid, 'decks', editingDeckId);
                await updateDoc(deckRef, deckData);
                 toast({
                    title: t('Deck mis à jour !'),
                    description: t('a été mis à jour avec succès.'),
                });
            } else {
                // Add new deck
                await addDoc(collection(firestore, 'users', user.uid, 'decks'), deckData);
                toast({
                    title: t('Deck sauvegardé !'),
                    description: t('a été sauvegardé avec succès.'),
                });
            }

            handleCancelBuild();

        } catch (error) {
            console.error("Error saving deck: ", error);
            toast({
                variant: 'destructive',
                title: t('Erreur'),
                description: t('Impossible de sauvegarder le deck. Veuillez réessayer.'),
            });
        } finally {
            setIsSaving(false);
        }
    }
    
    const handleDeleteDeck = async (deckId: string) => {
        if (!user || !firestore) return;
        try {
            await deleteDoc(doc(firestore, 'users', user.uid, 'decks', deckId));
            toast({
                title: t('Deck supprimé'),
                description: t('Le deck a été supprimé avec succès.'),
            });
        } catch (error) {
             console.error("Error deleting deck: ", error);
            toast({
                variant: 'destructive',
                title: t('Erreur'),
                description: t('Impossible de supprimer le deck. Veuillez réessayer.'),
            });
        }
    }

    const handleEditDeck = (deck: Deck) => {
        if (!ownedCards) return;
        const deckCards = deck.cardIds.map(id => ownedCards.find(c => c.id === id)).filter(Boolean) as Card[];
        
        setDeckName(deck.name);
        setCurrentDeck(deckCards);
        setEditingDeckId(deck.id);
        setIsBuilding(true);
    };


    const handleToggleCardInDeck = (card: Card) => {
        const isCardInDeck = currentDeck.some(c => c.id === card.id);

        if (isCardInDeck) {
            // Remove card from deck
            setCurrentDeck(currentDeck.filter(c => c.id !== card.id));
        } else {
            // Add card to deck
            if(currentDeck.find(c => c.name === card.name)) {
                 toast({
                    variant: 'destructive',
                    title: t('Carte déjà présente'),
                    description: t('Vous ne pouvez pas ajouter de doublons dans votre deck.'),
                });
                return;
            }

            if (currentDeck.length >= MAX_DECK_SIZE) {
                toast({
                    variant: 'destructive',
                    title: t('Deck complet'),
                    description: `${t('Vous ne pouvez pas avoir plus de')} ${MAX_DECK_SIZE} ${t('cartes dans votre deck.')}`,
                });
                return;
            }

            const objectCardsCount = currentDeck.filter(c => c.cardType !== 'character').length;
            if (card.cardType !== 'character' && objectCardsCount >= MAX_OBJECT_CARDS) {
                 toast({
                    variant: 'destructive',
                    title: t('Trop d\'objets'),
                    description: `${t('Vous ne pouvez pas avoir plus de')} ${MAX_OBJECT_CARDS} ${t('cartes objet dans votre deck.')}`,
                });
                return;
            }
            
            setCurrentDeck([...currentDeck, card]);
        }
    };

    if (isBuilding) {
        const creatureCount = currentDeck.filter(c => c.cardType === 'character').length;
        const objectCount = currentDeck.filter(c => c.cardType !== 'character').length;
        const currentDeckIds = new Set(currentDeck.map(c => c.id));

        return (
            <div className="container mx-auto p-4 sm:p-6 md:p-8 h-full flex flex-col">
                 <header className="mb-6 flex items-center justify-between">
                    <div className='flex-1'>
                        <Input 
                            placeholder={t('Nom du deck')} 
                            value={deckName} 
                            onChange={(e) => setDeckName(e.target.value)}
                            className="text-2xl font-headline font-bold text-foreground w-full max-w-md h-auto p-0 border-none focus-visible:ring-0"
                        />
                        <p className="text-muted-foreground">{t('Composez votre deck')} ({currentDeck.length}/{MAX_DECK_SIZE} {t('cartes')})</p>
                    </div>
                    <div className='flex gap-2'>
                         <Button variant="ghost" onClick={handleCancelBuild} disabled={isSaving}>{t('Annuler')}</Button>
                         <button className="rainbow-hover" onClick={handleSaveDeck} disabled={isSaving}>
                            <span className="sp">
                                {isSaving ? t('Sauvegarde...') : t('Sauvegarder')}
                            </span>
                         </button>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1">
                    <ScrollArea className="lg:col-span-3">
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                            {ownedCards?.map((card, index) => {
                                const image = PlaceHolderImages.find(p => p.id === (card.imageId || 'card-back'));
                                if (!image) return null;
                                const isSelected = currentDeckIds.has(card.id);
                                return (
                                    <div key={card.id || index} className="cursor-pointer relative" onClick={() => handleToggleCardInDeck(card)}>
                                        <div className={cn("transition-all", isSelected && "scale-90 opacity-50")}>
                                            <GameCard 
                                                id={card.id}
                                                name={card.name}
                                                image={image}
                                                isFavorite={card.isFavorite}
                                                type={card.cardType === 'character' ? 'Creature' : 'Spell'} 
                                                attack={card.attack}
                                                hp={card.hp}
                                            />
                                        </div>
                                         {isSelected && (
                                            <div className="absolute inset-0 bg-primary/30 rounded-lg border-2 border-primary flex items-center justify-center">
                                                <Check className="w-8 h-8 text-white" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                    <div className="lg:col-span-1">
                        <UICard className="sticky top-0">
                            <CardHeader>
                                <CardTitle>{t('Deck en cours')}</CardTitle>
                                <CardDescription>{t('Créatures')}: {creatureCount} | {t('Objets')}: {objectCount}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {currentDeck.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center p-4">{t('Sélectionnez des cartes pour les ajouter.')}</p>
                                ) : (
                                    <ScrollArea className="h-96">
                                        <div className="space-y-2">
                                            {currentDeck.map(card => (
                                                <div key={card.id} className="flex items-center justify-between bg-secondary p-2 rounded-md">
                                                    <p className="text-sm font-medium truncate">{card.name}</p>
                                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleToggleCardInDeck(card)}>
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                )}
                            </CardContent>
                        </UICard>
                    </div>
                </div>
            </div>
        )
    }

    if (selectedCard) {
        const image = PlaceHolderImages.find(p => p.id === selectedCard.imageId);

        return (
            <ScrollArea className="h-full">
                <div className="container mx-auto p-4 sm:p-6 md:p-8">
                    <Button variant="ghost" onClick={() => setSelectedCard(null)} className="mb-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {t('myDeck')}
                    </Button>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-1">
                            {image && <GameCard 
                                id={selectedCard.id}
                                name={selectedCard.name}
                                image={image}
                                isFavorite={selectedCard.isFavorite}
                                type={selectedCard.cardType === 'character' ? 'Creature' : 'Spell'}
                                attack={selectedCard.attack}
                                hp={selectedCard.hp}
                            />}
                        </div>
                        <div className="lg:col-span-2">
                            <UICard>
                                <CardHeader>
                                    <CardTitle className="font-headline text-4xl flex items-baseline gap-2">
                                        <span>{selectedCard.name}</span>
                                        <span className="text-xs font-mono text-muted-foreground">ID: {selectedCard.id}</span>
                                    </CardTitle>
                                    <CardDescription>{t(selectedCard.cardType === 'character' ? 'Creature' : 'Spell')}</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center mb-6">
                                        <div className="p-2 bg-secondary rounded-lg">
                                            <Shield className="mx-auto w-6 h-6 text-accent mb-1"/>
                                            <p className="font-bold text-xl">{selectedCard.hp}</p>
                                            <p className="text-xs text-muted-foreground">{t('hitPoints')}</p>
                                        </div>
                                        <div className="p-2 bg-secondary rounded-lg">
                                            <Swords className="mx-auto w-6 h-6 text-accent mb-1"/>
                                            <p className="font-bold text-xl">{selectedCard.attack}</p>
                                            <p className="text-xs text-muted-foreground">{t('attack')}</p>
                                        </div>
                                        <div className="p-2 bg-secondary rounded-lg">
                                            <Droplets className="mx-auto w-6 h-6 text-accent mb-1"/>
                                            <p className="font-bold text-xl">{selectedCard.manaCost}</p>
                                            <p className="text-xs text-muted-foreground">{t('manaCost')}</p>
                                        </div>
                                        <div className="p-2 bg-secondary rounded-lg">
                                            <Award className="mx-auto w-6 h-6 text-accent mb-1"/>
                                            <p className="font-bold text-xl">{selectedCard.xpReward}</p>
                                            <p className="text-xs text-muted-foreground">{t('XP')}</p>
                                        </div>
                                    </div>
                                    <Separator className="my-6"/>
                                    <div className='space-y-6 text-sm'>
                                        <div>
                                            <h4 className="font-semibold flex items-center gap-2 mb-2"><Zap /> {t('attackDescription')}</h4>
                                            <p className="text-muted-foreground">{t(selectedCard.attackDescription)}</p>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold flex items-center gap-2 mb-2"><BookOpen /> {t('lore')}</h4>
                                            <p className="text-muted-foreground">{t(selectedCard.lore)}</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </UICard>
                        </div>
                    </div>
                </div>
            </ScrollArea>
        )
    }

    const renderCards = (cards?: Card[]) => {
        if (isLoadingCards) {
            return <p className="text-muted-foreground">{t('Loading your cards...')}</p>
        }
        if (!cards || cards.length === 0) {
            return <p className="text-muted-foreground">{t('You have no cards in your collection yet. Visit the store!')}</p>;
        }
        return (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {cards.map((card, index) => {
                    const image = PlaceHolderImages.find(p => p.id === (card.imageId || 'card-back'));
                    if (!image) return null;
                    return (
                        <div key={card.id || index} onClick={() => handleCardClick(card)} className="cursor-pointer">
                            <GameCard 
                                id={card.id}
                                name={card.name}
                                image={image}
                                isFavorite={card.isFavorite}
                                type={card.cardType === 'character' ? 'Creature' : 'Spell'} 
                                attack={card.attack}
                                hp={card.hp}
                            />
                        </div>
                    );
                })}
            </div>
        );
    };

    const creatures = ownedCards?.filter(c => c.cardType === 'character');
    const objects = ownedCards?.filter(c => c.cardType !== 'character');

    return (
        <ScrollArea className="h-full">
            <div className="container mx-auto p-4 sm:p-6 md:p-8">
                <header className="mb-8">
                    <h1 className="text-4xl font-headline font-bold text-foreground">{t('myDeck')}</h1>
                    <p className="text-muted-foreground">{t('manageYourDeck')}</p>
                </header>
                
                <Tabs defaultValue="all" className="w-full">
                    <TabsList className="grid w-full grid-cols-4 mb-6">
                        <TabsTrigger value="all">{t('allCards')}</TabsTrigger>
                        <TabsTrigger value="creatures">{t('creatures')}</TabsTrigger>
                        <TabsTrigger value="objects">{t('objects')}</TabsTrigger>
                        <TabsTrigger value="deck">{t('deck')}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="all">
                        {renderCards(ownedCards)}
                    </TabsContent>
                    <TabsContent value="creatures">
                        {renderCards(creatures)}
                    </TabsContent>
                    <TabsContent value="objects">
                        {renderCards(objects)}
                    </TabsContent>
                    <TabsContent value="deck">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            {isLoadingDecks ? (
                                <p>{t('Chargement des decks...')}</p>
                            ) : decks && decks.length > 0 ? (
                                decks.map(deck => {
                                    const deckCardsPreview = deck.cardIds.map(id => ownedCards?.find(c => c.id === id)).filter(Boolean).slice(0, 4) as Card[];
                                    const isValid = deck.cardIds.length === MAX_DECK_SIZE;
                                    return (
                                    <UICard key={deck.id} className="flex flex-col">
                                        <CardHeader>
                                            <div className='flex justify-between items-start'>
                                                <div>
                                                    <CardTitle className="flex items-center gap-2">
                                                        {isValid ? <Check className="w-5 h-5 text-green-500" /> : <X className="w-5 h-5 text-destructive" />}
                                                        {deck.name}
                                                    </CardTitle>
                                                    <CardDescription>{deck.cardIds.length} / {MAX_DECK_SIZE} {t('cartes')}</CardDescription>
                                                </div>
                                                 <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                         <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                                                            <Trash2 className="w-4 h-4"/>
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>{t('Êtes-vous sûr ?')}</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            {t('Cette action est irréversible. Le deck sera définitivement supprimé.')}
                                                        </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>{t('Annuler')}</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteDeck(deck.id)}>{t('Supprimer')}</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="flex-grow">
                                            <div className="flex -space-x-6">
                                                {deckCardsPreview.map((card) => {
                                                    const image = PlaceHolderImages.find(p => p.id === (card.imageId || 'card-back'));
                                                    if (!image) return null;
                                                    return (
                                                        <div key={card.id} className="relative w-16 h-24 rounded-md overflow-hidden border-2 border-background shadow-md">
                                                            <Image src={image.imageUrl} alt={card.name} fill className="object-cover" />
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </CardContent>
                                        <CardFooter className="flex gap-2">
                                            <Button className="w-full" disabled={!isValid}>{t('Utiliser ce deck')}</Button>
                                            <Button variant="secondary" onClick={() => handleEditDeck(deck)}>
                                                <Pencil className="w-4 h-4"/>
                                            </Button>
                                        </CardFooter>
                                    </UICard>
                                )})
                            ) : (
                                <div className="md:col-span-2 lg:col-span-3">
                                    <p className="text-muted-foreground text-center">{t('Vous n\'avez pas encore de deck sauvegardé.')}</p>
                                </div>
                            )}
                        </div>
                        <div className="text-center p-8 border-dashed border-2 rounded-lg flex flex-col items-center gap-4">
                            <h2 className="text-xl font-semibold">{t('deckBuilder')}</h2>
                            <p className="text-muted-foreground mt-2 max-w-md">{t('deckBuilderDescription')}</p>
                             <Button size="lg" onClick={() => setIsBuilding(true)}>
                                <PlusCircle className="mr-2" />
                                {t('Construire un nouveau deck')}
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    )
}
