
export type Rarity = 'Commun' | 'Peu commun' | 'Rare' | 'Épique' | 'Mythique' | 'Légendaire' | 'Divin' | 'Non trié';

export interface PlayerProfile {
    id: string;
    email: string;
    pseudo?: string;
}

export interface PlayerStats {
    level: number;
    xp: number;
    mana: number;
    coins: number;
    lastFreePackClaimed: any; // Can be a Firestore Timestamp
}

export interface Avatar {
    skinId?: string;
    customAvatarUrl?: string;
}

export interface Card {
    id: string;
    name: string;
    cardType: 'character' | 'spell' | 'object';
    attack: number;
    hp: number;
    imageId: string;
    isFavorite?: boolean;
    manaCost: number;
    xpReward: number;
    lore: string;
    attackDescription: string;
    rarity: Rarity;
}

export interface Deck {
    id: string;
    name: string;
    cardIds: string[];
    createdAt: any; // Firestore Timestamp
}

export interface GameObject {
    id: string;
    objectType: string;
    bonus?: string;
}

export interface CardPack {
    id: string;
    name: string;
    price: string;
    imageId: string;
}

    