
"use client";
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Library, Swords, Hammer, Replace, Store, ToyBrick, LogOut } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { useEffect, useState } from 'react';
import { LanguageProvider, useLanguage } from '@/context/language-context';
import LanguageSwitcher from '@/components/language-switcher';
import type { PlayerProfile, Avatar as AvatarType, PlayerStats } from '@/models/game-models';
import SetPseudoModal from '@/components/game/set-pseudo-modal';
import Logo from '@/components/game/logo';
import { cn } from '@/lib/utils';
import { Loader } from '@/components/ui/loader';

function DashboardLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { t } = useLanguage();
  const [isPseudoModalOpen, setIsPseudoModalOpen] = useState(false);

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const playerStatsRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'player_stats', user.uid);
  }, [firestore, user]);

  const avatarRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'avatar', 'current');
  }, [firestore, user]);

  const { data: playerProfile, mutate: mutateProfile } = useDoc<PlayerProfile>(userProfileRef);
  const { data: playerStats } = useDoc<PlayerStats>(playerStatsRef);
  const { data: avatarData } = useDoc<AvatarType>(avatarRef);

  const getPlayerAvatar = () => {
    if (avatarData?.customAvatarUrl) {
      return { imageUrl: avatarData.customAvatarUrl, description: 'Custom Avatar', imageHint: 'custom' };
    }
    const skin = PlaceHolderImages.find(p => p.id === (avatarData?.skinId || 'skin-default'));
    return skin || PlaceHolderImages.find(p => p.id === 'skin-default');
  }

  const playerAvatar = getPlayerAvatar();


  useEffect(() => {
    if (!isUserLoading && playerProfile && !playerProfile.pseudo) {
      setIsPseudoModalOpen(true);
    }
  }, [playerProfile, isUserLoading]);

  const navItems = [
    { href: '/dashboard/deck', icon: Library, label: t('myDeck') },
    { href: '/dashboard/battle', icon: Swords, label: t('battle'), isPrimary: true },
    { href: '/dashboard/craft', icon: Hammer, label: t('craft') },
    { href: '/dashboard/trade', icon: Replace, label: t('trade') },
    { href: '/dashboard/store', icon: Store, label: t('store') },
    { href: '/dashboard/minigames', icon: ToyBrick, label: t('miniGames') },
  ];

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);
  
  const handlePseudoSet = () => {
    mutateProfile();
    setIsPseudoModalOpen(false);
  }

  if (isUserLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center"><Loader /></div>
  }

  return (
    <SidebarProvider>
      <SetPseudoModal isOpen={isPseudoModalOpen} onPseudoSet={handlePseudoSet} />
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 overflow-hidden">
              <Logo size={28} />
              <span className="font-headline text-lg font-bold tracking-tighter truncate">CardArena</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.label, side: "right", align: "center" }}
                  className={cn(item.isPrimary && 'bg-primary/80 text-primary-foreground hover:bg-primary/90 data-[active=true]:bg-primary')}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className='mt-auto'>
            <SidebarMenu>
                <SidebarMenuItem>
                  <Link href="/dashboard" className="w-full">
                    <div className="user-profile">
                        <div className="user-profile-inner">
                          {playerAvatar && (
                            <Avatar className="h-9 w-9">
                                {avatarData?.customAvatarUrl ? (
                                  <Image src={playerAvatar.imageUrl} alt={playerAvatar.description} fill unoptimized={true} />
                                ) : (
                                  <AvatarImage src={playerAvatar.imageUrl} alt={playerAvatar.description} />
                                )}
                                <AvatarFallback>P</AvatarFallback>
                            </Avatar>
                          )}
                          <div className="overflow-hidden">
                              <p className="font-semibold text-sm truncate">{playerProfile?.pseudo || playerProfile?.email || 'Player'}</p>
                              <p className="text-xs text-muted-foreground truncate">{t('level')} {playerStats?.level || 1}</p>
                          </div>
                        </div>
                    </div>
                  </Link>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <div className="flex items-center justify-between w-full">
                        <SidebarMenuButton onClick={handleLogout} asChild tooltip={{ children: t('logout'), side: "right", align: "center" }}>
                            <div>
                              <LogOut />
                              <span>{t('logout')}</span>
                            </div>
                        </SidebarMenuButton>
                        <LanguageSwitcher />
                    </div>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="p-2">
            <SidebarTrigger />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <FirebaseClientProvider>
        <LanguageProvider>
            <DashboardLayoutContent>{children}</DashboardLayoutContent>
        </LanguageProvider>
    </FirebaseClientProvider>
  )
}
