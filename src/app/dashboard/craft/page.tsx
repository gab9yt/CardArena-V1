
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/context/language-context";
import { Hammer, Gem } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { GameObject } from '@/models/game-models';


const craftableItems: { name: string, cost: string }[] = [];

export default function CraftPage() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();

  const userObjectsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'objects');
  }, [firestore, user]);

  const { data: materials, isLoading } = useCollection<GameObject>(userObjectsRef);

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8 bg-transparent">
      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">{t('craftingAndFusion')}</h1>
        <p className="text-muted-foreground">{t('craftingDescription')}</p>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">{t('yourMaterials')}</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <p className="text-sm text-muted-foreground">Loading materials...</p>
                    ) : materials && materials.length > 0 ? (
                        <ul className="space-y-3">
                            {materials.map(mat => (
                                <li key={mat.id} className="flex justify-between items-center text-sm">
                                    <span>{mat.objectType}</span>
                                    <span className="font-bold text-accent">1</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">You have no materials.</p>
                    )}
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">{t('craftableItemsAndFusions')}</CardTitle>
                    <CardDescription>{t('selectItemToCraft')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {craftableItems.length > 0 ? (
                            craftableItems.map(item => (
                                <div key={item.name} className="p-4 border rounded-lg flex justify-between items-center">
                                    <div>
                                        <p className="font-semibold">{item.name}</p>
                                        <p className="text-xs text-muted-foreground">{item.cost}</p>
                                    </div>
                                    <Button>{t('craft')}</Button>
                                </div>
                            ))
                        ) : (
                             <p className="text-sm text-muted-foreground">No craftable items available.</p>
                        )}
                    </div>

                    <Separator className="my-6" />

                    <div className="text-center">
                        <Gem className="w-8 h-8 mx-auto text-primary mb-2" />
                        <h3 className="font-semibold">{t('cardFusion')}</h3>
                        <p className="text-muted-foreground text-sm mb-4">{t('combineCards')}</p>
                        <Button variant="secondary">{t('goToFusion')}</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
