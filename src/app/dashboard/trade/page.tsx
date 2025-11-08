
"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLanguage } from "@/context/language-context";
import { ArrowRightLeft, Search } from "lucide-react";

const trades: { item: string, seller: string, wants: string }[] = [];

export default function TradePage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-headline font-bold text-foreground">{t('marketplace')}</h1>
        <p className="text-muted-foreground">{t('tradeWithPlayers')}</p>
      </header>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="font-headline">{t('liveTrades')}</CardTitle>
              <CardDescription>{t('browseOrCreate')}</CardDescription>
            </div>
            <Button>
              <ArrowRightLeft className="mr-2 h-4 w-4" />
              {t('createATrade')}
            </Button>
          </div>
          <div className="relative pt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t('searchForCards')} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('itemForSale')}</TableHead>
                <TableHead>{t('seller')}</TableHead>
                <TableHead>{t('wants')}</TableHead>
                <TableHead className="text-right">{t('action')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.length > 0 ? trades.map((trade, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{trade.item}</TableCell>
                  <TableCell>{trade.seller}</TableCell>
                  <TableCell className="text-muted-foreground">{trade.wants}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm">{t('makeOffer')}</Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">No trades available right now.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
