

"use client";
import React, { useState, useEffect } from 'react';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { Droplets, PlusCircle, Zap, Leaf, Sun, Sprout } from 'lucide-react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/language-context';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type Upgrades = {
  clickPower: number; // level
  manaWell: number; // level
  arcaneSanctuary: number; // level
  celestialGarden: number; // level
  manaPlant: number; // level for the new plant
};

// --- REBALANCING CONSTANTS ---
const CLICK_POWER_BASE = 0.5;
const CLICK_POWER_BASE_COST = 25;
const CLICK_POWER_COST_SCALING = 1.8;

const MANA_WELL_BASE_COST = 200;
const MANA_WELL_SCALING = 2.0;
const MANA_WELL_POWER = 0.5; // 0.5 mana per second at level 1

const ARCANE_SANCTUARY_BASE_COST = 5000;
const ARCANE_SANCTUARY_SCALING = 2.5;
const ARCANE_SANCTUARY_POWER = 5; // 5 mana per tick at level 1
const ARCANE_SANCTUARY_INTERVAL = 10000; // 10 seconds

const CELESTIAL_GARDEN_BASE_COST = 100000;
const CELESTIAL_GARDEN_SCALING = 3.2;
const CELESTIAL_GARDEN_POWER = 250; // 250 mana per tick at level 1
const CELESTIAL_GARDEN_INTERVAL = 60000; // 1 minute

const MANA_PLANT_BASE_COST = 75000;
const MANA_PLANT_SCALING = 5;
const MANA_PLANT_PERCENTAGE = 0.00005; // 0.005%


export default function ManaClickerGame() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [clicks, setClicks] = useState<{ id: number; x: number; y: number }[]>([]);
  const [upgrades, setUpgrades] = useState<Upgrades>({ clickPower: 1, manaWell: 0, arcaneSanctuary: 0, celestialGarden: 0, manaPlant: 0 });

  const playerStatsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'player_stats', user.uid);
  }, [firestore, user]);

  const { data: playerStats, mutate } = useDoc(playerStatsRef);

  useEffect(() => {
    if (playerStats) {
      setUpgrades({
        clickPower: playerStats.clickPower || 1,
        manaWell: playerStats.manaWell || 0,
        arcaneSanctuary: playerStats.arcaneSanctuary || 0,
        celestialGarden: playerStats.celestialGarden || 0,
        manaPlant: playerStats.manaPlant || 0,
      });
    }
  }, [playerStats]);

  // Combined passive generation effect
  useEffect(() => {
    const intervals: NodeJS.Timeout[] = [];

    const createInterval = (power: number | (() => number), level: number, intervalTime: number, isPercentage: boolean = false) => {
      if (level > 0 && playerStatsRef) {
        const id = setInterval(() => {
            let generationAmount: number;
            if (isPercentage && typeof power === 'function') {
                generationAmount = power() * level;
            } else if (typeof power === 'number') {
                generationAmount = power * level;
            } else {
                return;
            }

            if (generationAmount > 0) {
              updateDoc(playerStatsRef, { mana: increment(generationAmount) }).catch(console.error);
            }
        }, intervalTime);
        intervals.push(id);
      }
    };
    
    // Flat generation
    createInterval(MANA_WELL_POWER, upgrades.manaWell, 1000);
    createInterval(ARCANE_SANCTUARY_POWER, upgrades.arcaneSanctuary, ARCANE_SANCTUARY_INTERVAL);
    createInterval(CELESTIAL_GARDEN_POWER, upgrades.celestialGarden, CELESTIAL_GARDEN_INTERVAL);

    // Percentage generation
    const manaPlantGeneration = () => (playerStats?.mana || 0) * MANA_PLANT_PERCENTAGE;
    createInterval(manaPlantGeneration, upgrades.manaPlant, 1000, true);


    return () => intervals.forEach(clearInterval);
  }, [upgrades, playerStatsRef, playerStats?.mana]);


  const manaPerClick = upgrades.clickPower * CLICK_POWER_BASE;
  const clickPowerCost = CLICK_POWER_BASE_COST * Math.pow(CLICK_POWER_COST_SCALING, upgrades.clickPower - 1);
  const manaWellCost = MANA_WELL_BASE_COST * Math.pow(MANA_WELL_SCALING, upgrades.manaWell);
  const arcaneSanctuaryCost = ARCANE_SANCTUARY_BASE_COST * Math.pow(ARCANE_SANCTUARY_SCALING, upgrades.arcaneSanctuary);
  const celestialGardenCost = CELESTIAL_GARDEN_BASE_COST * Math.pow(CELESTIAL_GARDEN_SCALING, upgrades.celestialGarden);
  const manaPlantCost = MANA_PLANT_BASE_COST * Math.pow(MANA_PLANT_SCALING, upgrades.manaPlant);
  
  const flatManaPerSecond = (upgrades.manaWell * MANA_WELL_POWER) + 
                        (upgrades.arcaneSanctuary * ARCANE_SANCTUARY_POWER) / (ARCANE_SANCTUARY_INTERVAL / 1000) +
                        (upgrades.celestialGarden * CELESTIAL_GARDEN_POWER) / (CELESTIAL_GARDEN_INTERVAL / 1000);
  
  const percentageManaPerSecond = ((playerStats?.mana || 0) * MANA_PLANT_PERCENTAGE) * upgrades.manaPlant;
  const totalManaPerSecond = flatManaPerSecond + percentageManaPerSecond;


  const handleManaClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (!user || !firestore || !playerStatsRef) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setClicks(prev => [...prev, { id: Date.now(), x, y }]);

    try {
      // Use increment for atomic update
      await updateDoc(playerStatsRef, { mana: increment(manaPerClick) });
      // We don't call mutate() here because the listener will catch the change
    } catch (error) {
      // If the document doesn't exist, create it
      if ((error as any).code === 'not-found') {
        await setDoc(playerStatsRef, { mana: manaPerClick }, { merge: true });
      } else {
        console.error("Error writing player stats:", error);
      }
    }
  };

  const handleUpgrade = async (upgradeType: keyof Upgrades, cost: number) => {
      if (!user || !firestore || !playerStatsRef || !playerStats) return;
      
      if (playerStats.mana >= cost) {
          const newLevel = upgrades[upgradeType] + 1;
          try {
              await updateDoc(playerStatsRef, {
                mana: increment(-cost),
                [upgradeType]: newLevel
              });
              mutate(); // Manually trigger a refresh of the local state if needed
              toast({ title: "Amélioration réussie !", description: "Votre production de mana a augmenté." });
          } catch(error) {
              console.error("Upgrade failed:", error);
              toast({ variant: "destructive", title: "Erreur", description: "L'amélioration a échoué." });
          }
      } else {
          toast({ variant: "destructive", title: "Pas assez de mana !", description: "Continuez à cliquer pour amasser plus de mana." });
      }
  };


  const upgradeList = [
    { type: 'clickPower' as keyof Upgrades, name: "Puissance du Clic", cost: clickPowerCost, description: `+${CLICK_POWER_BASE} mana par clic.`, icon: PlusCircle, level: upgrades.clickPower },
    { type: 'manaWell' as keyof Upgrades, name: "Puits de Mana", cost: manaWellCost, description: `Génère +${MANA_WELL_POWER} mana/sec.`, icon: Zap, level: upgrades.manaWell },
    { type: 'arcaneSanctuary' as keyof Upgrades, name: "Sanctuaire Arcanique", cost: arcaneSanctuaryCost, description: `Génère +${ARCANE_SANCTUARY_POWER} mana / 10 sec.`, icon: Leaf, level: upgrades.arcaneSanctuary },
    { type: 'celestialGarden' as keyof Upgrades, name: "Jardin Céleste", cost: celestialGardenCost, description: `Génère +${CELESTIAL_GARDEN_POWER} mana / min.`, icon: Sun, level: upgrades.celestialGarden },
    { type: 'manaPlant' as keyof Upgrades, name: "Graine de Mana", cost: manaPlantCost, description: `Génère +0.005% de votre mana total/sec.`, icon: Sprout, level: upgrades.manaPlant },
  ];

  return (
    <TooltipProvider>
    <div className="flex flex-col items-center justify-center p-4 gap-6 w-full max-h-[80vh] overflow-y-auto">
        <div className="grid grid-cols-2 gap-4 w-full text-center">
            <div>
                <p className="text-muted-foreground text-sm">Mana / Clic</p>
                <div className="flex items-center justify-center gap-1 font-bold text-lg">{manaPerClick.toFixed(1)} <Droplets className="w-4 h-4 text-blue-400" /></div>
            </div>
            <div>
                <p className="text-muted-foreground text-sm">Mana / Sec</p>
                <div className="flex items-center justify-center gap-1 font-bold text-lg">{totalManaPerSecond.toFixed(2)} <Droplets className="w-4 h-4 text-blue-400" /></div>
            </div>
        </div>

        <motion.div
            className="relative w-40 h-40 sm:w-48 sm:h-48 cursor-pointer"
            onClick={handleManaClick}
            whileTap={{ scale: 0.95 }}
        >
            {clicks.map(click => (
                <motion.div
                    key={click.id}
                    initial={{ opacity: 1, y: 0, scale: 1 }}
                    animate={{ opacity: 0, y: -50, scale: 1.5 }}
                    transition={{ duration: 1 }}
                    onAnimationComplete={() => setClicks(prev => prev.filter(c => c.id !== click.id))}
                    className="absolute text-lg font-bold text-accent"
                    style={{ left: click.x, top: click.y }}
                >
                    +{manaPerClick.toFixed(1)}
                </motion.div>
            ))}

            <motion.div
              className="absolute inset-0 rounded-full bg-primary/50"
              animate={{ 
                scale: [1, 1.05, 1],
                boxShadow: [ "0 0 20px 5px hsla(var(--primary), 0.3)", "0 0 30px 10px hsla(var(--primary), 0.4)", "0 0 20px 5px hsla(var(--primary), 0.3)" ]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
             <div className="absolute inset-2 rounded-full bg-gradient-to-br from-primary via-purple-500 to-accent flex items-center justify-center">
                <Droplets className="w-16 h-16 sm:w-24 sm:h-24 text-white/80 drop-shadow-lg" />
            </div>
        </motion.div>
        
        <div className="text-center">
            <p className="text-muted-foreground">Mana Actuel</p>
            <div className="flex items-center justify-center gap-2">
              <Droplets className="w-8 h-8 text-blue-400" />
              <p className="text-4xl font-bold text-foreground">{Math.floor(playerStats?.mana ?? 0)}</p>
            </div>
        </div>

        <Separator className="my-2 w-full" />

        <div className="w-full">
            <h3 className="text-center font-headline text-xl mb-4">Améliorations</h3>
            <div className="space-y-3">
              {upgradeList.map(upgrade => (
                  <Card key={upgrade.type} className="bg-secondary/50">
                      <CardContent className="p-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                              <upgrade.icon className="w-6 h-6 text-accent"/>
                              <div>
                                  <p className="font-semibold">{upgrade.name}</p>
                                  <p className="text-xs text-muted-foreground">Niveau {upgrade.level > 0 ? upgrade.level -1 : 0}</p>
                              </div>
                          </div>
                          <Tooltip>
                              <TooltipTrigger asChild>
                                  <Button onClick={() => handleUpgrade(upgrade.type, upgrade.cost)} size="sm" disabled={(playerStats?.mana ?? 0) < upgrade.cost}>
                                      {Math.ceil(upgrade.cost)} <Droplets className="w-4 h-4 ml-2"/>
                                  </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                  <p>Améliorer pour {Math.ceil(upgrade.cost)} mana.</p>
                                  <p className="text-sm text-muted-foreground">{upgrade.description}</p>
                              </TooltipContent>
                          </Tooltip>
                      </CardContent>
                  </Card>
              ))}
            </div>
        </div>
    </div>
    </TooltipProvider>
  );
}
