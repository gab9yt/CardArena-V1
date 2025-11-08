
"use client";
import React from 'react';
import Image from 'next/image';
import { Card } from '@/components/ui/card';
import type { ImagePlaceholder } from '@/lib/placeholder-images';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useUser, useFirestore, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

type GameCardProps = {
  id: string;
  name: string;
  image: ImagePlaceholder;
  attack?: number;
  hp?: number;
  type: 'Creature' | 'Spell' | 'Object';
  isFavorite?: boolean;
};

export function GameCard({ id, name, image, attack, hp, type, isFavorite = false }: GameCardProps) {
    const { user } = useUser();
    const firestore = useFirestore();
    const [favorite, setFavorite] = React.useState(isFavorite);

    const cardRef = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return doc(firestore, 'users', user.uid, 'cards', id);
    }, [firestore, user, id]);

    const handleToggleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        const newFavoriteState = !favorite;
        setFavorite(newFavoriteState);
        if (cardRef) {
            updateDocumentNonBlocking(cardRef, { isFavorite: newFavoriteState });
        }
    }

  return (
    <Card className="overflow-hidden group w-full text-center border-transparent bg-transparent shadow-none">
        <div className="relative aspect-[3/4] w-full">
            <Image
                src={image.imageUrl}
                alt={image.description}
                data-ai-hint={image.imageHint}
                fill
                className="object-contain pointer-events-none drop-shadow-md"
                draggable={false}
            />
             <Button 
                variant="ghost" 
                size="icon" 
                className="absolute top-2 right-2 h-8 w-8 text-white/70 hover:text-white hover:bg-white/20 z-10 pointer-events-auto"
                onClick={handleToggleFavorite}
            >
                <Star className={cn("w-5 h-5 transition-colors", favorite ? "text-yellow-400 fill-yellow-400" : "text-white/70")} />
            </Button>
        </div>
    </Card>
  );
}
