"use client"

import type { FieldErrors } from "react-hook-form"
import { CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { WorkOrderFormValues } from "@/lib/proizvodnja/validation"

export type RezultatCuvanja =
  | { uspeh: true; naslov: string; detalji: string[] }
  | { uspeh: false; naslov: string; razlozi: string[] }

/** Nazivi polja forme radnog naloga, za poruke o greškama. */
const NAZIVI_POLJA: Record<string, string> = {
  broj_naloga: "Broj naloga",
  radnici: "Radnici u smeni",
  datum: "Datum",
  smena: "Smena",
  "draziranje.radnik_id": "Dražiranje – radnik",
  "draziranje.broj_draziranja": "Dražiranje – broj dražiranja",
  "draziranje.dobavljac": "Dražiranje – dobavljač",
  "przenje.merenje_tpm": "Prženje – merenje TPM",
  "pakovanje.radnik_id": "Pakovanje – radnik",
  pakovanje: "Pakovanje",
  "pakovanje.lot_broj": "LOT broj",
}

/** Sve poruke iz grešaka validacije forme, sa nazivom polja ispred. */
export function razloziIzGresakaForme(errors: FieldErrors<WorkOrderFormValues>): string[] {
  const razlozi: string[] = []
  const obidji = (node: unknown, putanja: string) => {
    if (!node || typeof node !== "object") return
    const n = node as Record<string, unknown>
    if (typeof n.message === "string" && n.message) {
      const naziv = NAZIVI_POLJA[putanja]
      razlozi.push(naziv && !n.message.startsWith(naziv) ? `${naziv}: ${n.message}` : n.message)
    }
    for (const [kljuc, vrednost] of Object.entries(n)) {
      if (kljuc === "message" || kljuc === "type" || kljuc === "ref" || kljuc === "types") continue
      obidji(vrednost, kljuc === "root" ? putanja : putanja ? `${putanja}.${kljuc}` : kljuc)
    }
  }
  obidji(errors, "")
  return Array.from(new Set(razlozi))
}

/** Velika poruka na sredini ekrana: da li je nalog sačuvan, a ako nije — zašto. */
export function NalogSacuvanDialog({
  rezultat,
  onZatvori,
}: {
  rezultat: RezultatCuvanja | null
  onZatvori: () => void
}) {
  const uspeh = rezultat?.uspeh === true
  const stavke = rezultat ? (rezultat.uspeh ? rezultat.detalji : rezultat.razlozi) : []

  return (
    <Dialog open={rezultat !== null} onOpenChange={(open) => !open && onZatvori()}>
      <DialogContent
        className={`w-[calc(100%-2rem)] max-w-md rounded-2xl border-4 bg-white p-8 text-center ${
          uspeh ? "border-[#16A34A]" : "border-[#DC2626]"
        }`}
      >
        <div className="flex flex-col items-center gap-3">
          {uspeh ? (
            <CheckCircle2 className="h-20 w-20 text-[#16A34A]" />
          ) : (
            <XCircle className="h-20 w-20 text-[#DC2626]" />
          )}
          <DialogTitle className={`text-2xl font-bold ${uspeh ? "text-[#15803D]" : "text-[#B91C1C]"}`}>
            {rezultat?.naslov}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="w-full text-base text-[#374151]">
              {!uspeh && stavke.length > 0 && <p className="mb-2 font-medium">Razlog:</p>}
              <ul className={`space-y-1 ${uspeh ? "" : "rounded-lg bg-[#FEF2F2] p-3 text-left"}`}>
                {stavke.map((s, i) => (
                  <li key={i} className={uspeh ? "" : "text-[#B91C1C]"}>
                    {uspeh ? s : `• ${s}`}
                  </li>
                ))}
              </ul>
            </div>
          </DialogDescription>
          <Button
            type="button"
            onClick={onZatvori}
            className={`mt-2 h-12 w-full text-lg font-semibold ${
              uspeh ? "bg-[#16A34A] hover:bg-[#15803D]" : "bg-[#DC2626] hover:bg-[#B91C1C]"
            }`}
          >
            {uspeh ? "U redu" : "Ispravi nalog"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
