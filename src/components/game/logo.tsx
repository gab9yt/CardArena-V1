'use client';
import Image from 'next/image';

export default function Logo({ size = 40 }: { size?: number }) {
  return (
    <Image
      src="/icon.png"
      alt="CardArena Logo"
      width={size}
      height={size}
    />
  );
}
