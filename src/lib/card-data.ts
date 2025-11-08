import type { Card } from '@/models/game-models';

export type CardData = Omit<Card, 'isFavorite'>;


export const ALL_CARDS: CardData[] = [
    {
        id: 'character-jungle-warrior',
        name: 'Jungle Warrior',
        cardType: 'character',
        imageId: 'character-jungle-warrior',
        hp: 40,
        attack: 9,
        xpReward: 6,
        manaCost: 1100,
        lore: 'jungleWarriorLore',
        attackDescription: 'jungleWarriorAttackDesc'
    },
    {
        id: 'character-sand-wizard',
        name: 'Sand Wizard',
        cardType: 'character',
        imageId: 'character-sand-wizard',
        hp: 40,
        attack: 8,
        xpReward: 4,
        manaCost: 1600,
        lore: 'sandWizardLore',
        attackDescription: 'sandWizardAttackDesc'
    },
    {
        id: 'character-deep-sea-crab',
        name: 'Deep-Sea Crab',
        cardType: 'character',
        imageId: 'character-deep-sea-crab',
        hp: 40,
        attack: 7,
        xpReward: 9,
        manaCost: 1300,
        lore: 'deepSeaCrabLore',
        attackDescription: 'deepSeaCrabAttackDesc'
    },
    {
        id: 'character-celestial-harpy',
        name: 'Celestial Harpy',
        cardType: 'character',
        imageId: 'character-celestial-harpy',
        hp: 40,
        attack: 10,
        xpReward: 7,
        manaCost: 1200,
        lore: 'celestialHarpyLore',
        attackDescription: 'celestialHarpyAttackDesc'
    }
];
