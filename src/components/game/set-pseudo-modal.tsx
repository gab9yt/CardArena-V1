
'use client';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/context/language-context';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { collection, getDocs, query, where, doc, updateDoc, writeBatch } from 'firebase/firestore';

interface SetPseudoModalProps {
  isOpen: boolean;
  onPseudoSet: () => void;
}

export default function SetPseudoModal({ isOpen, onPseudoSet }: SetPseudoModalProps) {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [pseudo, setPseudo] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSetPseudo = async () => {
    if (!user || !firestore) return;
    if (pseudo.length < 3) {
      toast({
        variant: 'destructive',
        title: t('error'),
        description: t('pseudoTooShort'),
      });
      return;
    }

    setIsLoading(true);

    const userDocRef = doc(firestore, 'users', user.uid);

    updateDoc(userDocRef, { pseudo: pseudo })
      .then(() => {
        toast({
          title: t('pseudoSetTitle'),
          description: `${t('welcomeToTheArena')} ${pseudo}!`,
        });
        onPseudoSet();
      })
      .catch((updateError) => {
        const contextualError = new FirestorePermissionError({
            operation: 'update',
            path: userDocRef.path,
            requestResourceData: { pseudo: pseudo }
        });
        errorEmitter.emit('permission-error', contextualError);
      })
      .finally(() => {
          setIsLoading(false);
      });
  };

  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-[425px]" hideCloseButton={true}>
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">{t('chooseYourPseudo')}</DialogTitle>
          <DialogDescription>{t('chooseYourPseudoDescription')}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="pseudo" className="text-right">
              {t('pseudo')}
            </Label>
            <Input
              id="pseudo"
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              className="col-span-3"
              placeholder={t('yourUniqueName')}
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="submit" onClick={handleSetPseudo} disabled={isLoading}>
            {isLoading ? t('saving') : t('savePseudo')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
