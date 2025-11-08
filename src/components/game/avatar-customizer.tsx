
"use client";
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useLanguage } from '@/context/language-context';
import { useUser, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { Avatar as AvatarModel } from '@/models/game-models';
import { cn } from '@/lib/utils';
import { Plus, Upload } from 'lucide-react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

// Filter for skin options from the placeholder images
const skinOptions = PlaceHolderImages.filter(p => p.id.startsWith('skin-'));

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}


export default function AvatarCustomizer() {
  const { t } = useLanguage();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const avatarRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'avatar', 'current');
  }, [firestore, user]);

  const { data: avatarData, mutate: mutateAvatar } = useDoc<AvatarModel>(avatarRef);

  const [selectedSkinId, setSelectedSkinId] = useState<string | null>(skinOptions[0]?.id || 'skin-default');
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);
  const [isUsingCustom, setIsUsingCustom] = useState(false);

  // Cropping state
  const [isCustomDialogOpen, setIsCustomDialogOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<Crop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (avatarData) {
        if (avatarData.customAvatarUrl) {
            setCustomAvatarUrl(avatarData.customAvatarUrl);
            setSelectedSkinId(null);
            setIsUsingCustom(true);
        } else if (avatarData.skinId) {
            setSelectedSkinId(avatarData.skinId);
            setCustomAvatarUrl(null);
            setIsUsingCustom(false);
        }
    }
  }, [avatarData]);

  const handleSaveChanges = () => {
    if (!avatarRef) return;
    
    let newAvatarData: Partial<AvatarModel> = {};

    if (isUsingCustom && customAvatarUrl) {
        newAvatarData = { customAvatarUrl };
    } else if (selectedSkinId) {
        newAvatarData = { skinId: selectedSkinId };
    }

    setDocumentNonBlocking(avatarRef, newAvatarData, { merge: true });
    mutateAvatar();
    toast({
      title: t('AvatarSaved'),
      description: t('YourNewLookHasBeenSaved'),
    });
  };

  const handleSelectSkin = (skinId: string) => {
    setSelectedSkinId(skinId);
    setCustomAvatarUrl(null);
    setIsUsingCustom(false);
  }

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  }

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, 1));
  }

  async function handleCropSave() {
    const image = imgRef.current;
    const previewCanvas = previewCanvasRef.current;
    if (!image || !previewCanvas || !completedCrop) {
      throw new Error('Crop canvas does not exist');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    previewCanvas.width = completedCrop.width * scaleX;
    previewCanvas.height = completedCrop.height * scaleY;
    const ctx = previewCanvas.getContext('2d');
    if (!ctx) {
      throw new Error('No 2d context');
    }

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      previewCanvas.width,
      previewCanvas.height
    );

    const base64Image = previewCanvas.toDataURL('image/jpeg');
    setCustomAvatarUrl(base64Image);
    setIsUsingCustom(true);
    setSelectedSkinId(null);
    setIsCustomDialogOpen(false);
    setImgSrc('');
  }

  const getAvatarUrl = () => {
    if (isUsingCustom && customAvatarUrl) {
      return customAvatarUrl;
    }
    const selectedSkinImage = PlaceHolderImages.find(p => p.id === selectedSkinId);
    return selectedSkinImage?.imageUrl;
  }

  const avatarUrl = getAvatarUrl();

  return (
    <Card>
      <CardHeader>
          <CardTitle className="font-headline text-2xl">{t('customizeAvatar')}</CardTitle>
      </CardHeader>
      <CardContent className="p-6 pt-0">
        <div className="relative aspect-square w-full mb-6">
          {avatarUrl && (
            <Image
                src={avatarUrl}
                alt="Player Avatar"
                fill
                className="object-cover rounded-lg shadow-lg"
                unoptimized={isUsingCustom || undefined}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-lg"></div>
        </div>
        
        <div className="grid gap-4">
            <div>
              <p className="text-sm font-medium mb-2">{t('skin')}</p>
              <div className="grid grid-cols-4 gap-2">
                {skinOptions.map(skin => (
                  <button
                    key={skin.id}
                    onClick={() => handleSelectSkin(skin.id)}
                    className={cn(
                      "relative aspect-square w-full rounded-md overflow-hidden ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                      selectedSkinId === skin.id && !isUsingCustom && "ring-2 ring-primary"
                    )}
                  >
                    <Image
                      src={skin.imageUrl}
                      alt={skin.description}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
                <Dialog open={isCustomDialogOpen} onOpenChange={setIsCustomDialogOpen}>
                  <DialogTrigger asChild>
                    <button className={cn(
                        "relative aspect-square w-full rounded-md overflow-hidden ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 flex items-center justify-center bg-secondary",
                        isUsingCustom && "ring-2 ring-primary"
                    )}>
                        <Plus className="w-6 h-6 text-muted-foreground"/>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-lg">
                      <DialogHeader>
                          <DialogTitle>Avatar Personnalisé</DialogTitle>
                          <DialogDescription>
                            Importez une image et recadrez-la pour votre avatar.
                          </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        {imgSrc ? (
                            <div className="flex flex-col items-center">
                                <ReactCrop
                                    crop={crop}
                                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                                    onComplete={(c) => setCompletedCrop(c)}
                                    aspect={1}
                                    circularCrop
                                >
                                    <img
                                        ref={imgRef}
                                        alt="Crop me"
                                        src={imgSrc}
                                        style={{ transform: `scale(1) rotate(0deg)` }}
                                        onLoad={onImageLoad}
                                    />
                                </ReactCrop>
                                <canvas ref={previewCanvasRef} className="hidden" />
                            </div>
                        ) : (
                            <div className="flex items-center justify-center w-full">
                                <Label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-secondary hover:bg-muted">
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <Upload className="w-8 h-8 mb-4 text-muted-foreground" />
                                        <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Cliquez pour importer</span> ou glissez-déposez</p>
                                        <p className="text-xs text-muted-foreground">PNG, JPG, GIF</p>
                                    </div>
                                    <Input id="file-upload" type="file" className="hidden" accept="image/*" onChange={onSelectFile} />
                                </Label>
                            </div>
                        )}
                      </div>
                      <DialogFooter>
                          {imgSrc && <Button onClick={handleCropSave}>Appliquer le recadrage</Button>}
                      </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
        </div>

      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handleSaveChanges}>{t('saveChanges')}</Button>
      </CardFooter>
    </Card>
  );
}
