
"use client";
import Link from 'next/link';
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
import { User, LayoutGrid, Swords, Hammer, ArrowRightLeft, Store as StoreIcon, Gamepad2, LogOut } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { useEffect, useState } from 'react';
import { LanguageProvider, useLanguage } from '@/context/language-context';
import LanguageSwitcher from '@/components/language-switcher';
import type { PlayerProfile, Avatar as AvatarType } from '@/models/game-models';
import SetPseudoModal from '@/components/game/set-pseudo-modal';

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

  const avatarRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'avatar', 'current');
  }, [firestore, user]);

  const { data: playerProfile, mutate: mutateProfile } = useDoc<PlayerProfile>(userProfileRef);
  const { data: avatarData } = useDoc<AvatarType>(avatarRef);

  const playerAvatar = PlaceHolderImages.find(p => p.id === (avatarData?.skinId || 'skin-default'));

  useEffect(() => {
    if (!isUserLoading && playerProfile && !playerProfile.pseudo) {
      setIsPseudoModalOpen(true);
    }
  }, [playerProfile, isUserLoading]);

  const navItems = [
    { href: '/dashboard', icon: User, label: t('profile') },
    { href: '/dashboard/deck', icon: LayoutGrid, label: t('myDeck') },
    { href: '/dashboard/battle', icon: Swords, label: t('battle') },
    { href: '/dashboard/craft', icon: Hammer, label: t('craft') },
    { href: '/dashboard/trade', icon: ArrowRightLeft, label: t('trade') },
    { href: '/dashboard/store', icon: StoreIcon, label: t('store') },
    { href: '/dashboard/minigames', icon: Gamepad2, label: t('miniGames') },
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
    return <div>{t('loading')}...</div>
  }

  return (
    <SidebarProvider>
      <SetPseudoModal isOpen={isPseudoModalOpen} onPseudoSet={handlePseudoSet} />
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 overflow-hidden">
              <Swords className="w-7 h-7 flex-shrink-0 text-primary" />
              <span className="font-headline text-lg font-bold truncate">CardArena</span>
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
                    <div className="flex items-center gap-3 p-2 w-full">
                        {playerAvatar && <Avatar className="h-9 w-9">
                            <AvatarImage src={playerAvatar.imageUrl} alt={playerAvatar.description} data-ai-hint={playerAvatar.imageHint} />
                            <AvatarFallback>P</AvatarFallback>
                        </Avatar>}
                        <div className="overflow-hidden">
                            <p className="font-semibold text-sm truncate">{playerProfile?.pseudo || playerProfile?.email || 'Player'}</p>
                            <p className="text-xs text-muted-foreground truncate">{t('level')} 1</p>
                        </div>
                    </div>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <LanguageSwitcher />
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={handleLogout} asChild tooltip={{ children: t('logout'), side: "right", align: "center" }}>
                        <div>
                          <LogOut />
                          <span>{t('logout')}</span>
                        </div>
                    </SidebarMenuButton>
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
