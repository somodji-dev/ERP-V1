"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"
import { formatCurrency } from "@/lib/utils/format"

const MESECI = [
  "", "Januar", "Februar", "Mart", "April", "Maj", "Jun",
  "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar",
]

export type PlateRow = {
  id: string
  mesec: number
  godina: number
  neto: number
  status: string
  employeeName: string
}

const TH = "bg-[#F9FAFB] text-xs font-semibold uppercase text-[#6B7280]"
const CHECK = "h-4 w-4 cursor-pointer accent-[#2563EB]"

export function PlateTabela({ rows }: { rows: PlateRow[] }) {
  const [izabrani, setIzabrani] = useState<Set<string>>(new Set())

  const toggle = (id: string) =>
    setIzabrani((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const sviIzabrani = rows.length > 0 && izabrani.size === rows.length
  const toggleSve = () => setIzabrani(sviIzabrani ? new Set() : new Set(rows.map((r) => r.id)))

  const zbirIzabranih = rows.filter((r) => izabrani.has(r.id)).reduce((s, r) => s + r.neto, 0)
  const ukupno = rows.reduce((s, r) => s + r.neto, 0)

  return (
    <>
      {izabrani.size > 0 && (
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3">
          <div>
            <p className="text-xs text-[#2563EB]">
              Izabrano: {izabrani.size} {izabrani.size === 1 ? "izveštaj" : "izveštaja"}
            </p>
            <p className="text-lg font-bold text-[#111827] tabular-nums">
              Neto za isplatu: {formatCurrency(zbirIzabranih)}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setIzabrani(new Set())}>
            Poništi izbor
          </Button>
        </div>
      )}

      <Table>
        <TableHeader>
          <TableRow className="border-[#E5E7EB] hover:bg-transparent">
            <TableHead className={`${TH} w-10`}>
              <input
                type="checkbox"
                className={CHECK}
                checked={sviIzabrani}
                onChange={toggleSve}
                aria-label="Izaberi sve izveštaje"
              />
            </TableHead>
            <TableHead className={TH}>Radnik</TableHead>
            <TableHead className={TH}>Period</TableHead>
            <TableHead className={TH}>Neto za isplatu</TableHead>
            <TableHead className={TH}>Status</TableHead>
            <TableHead className={`${TH} text-right`}>Akcije</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => {
            const izabran = izabrani.has(row.id)
            return (
              <TableRow
                key={row.id}
                onClick={() => toggle(row.id)}
                className={`cursor-pointer border-[#F3F4F6] ${izabran ? "bg-[#EFF6FF] hover:bg-[#DBEAFE]" : "hover:bg-[#F4F5F7]"}`}
              >
                <TableCell>
                  <input
                    type="checkbox"
                    className={CHECK}
                    checked={izabran}
                    onChange={() => toggle(row.id)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label={`Izaberi ${row.employeeName}`}
                  />
                </TableCell>
                <TableCell className="text-sm font-medium text-[#111827]">{row.employeeName}</TableCell>
                <TableCell className="text-sm text-[#6B7280]">
                  {MESECI[row.mesec]} {row.godina}
                </TableCell>
                <TableCell className="text-sm font-medium text-[#111827]">{formatCurrency(row.neto)}</TableCell>
                <TableCell>
                  <span
                    className={
                      row.status === "isplacen"
                        ? "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-[#D1FAE5] text-[#16A34A]"
                        : row.status === "finalizovan"
                          ? "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-[#DBEAFE] text-[#2563EB]"
                          : "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-[#F3F4F6] text-[#6B7280]"
                    }
                  >
                    {row.status === "nacrt" ? "Nacrt" : row.status === "finalizovan" ? "Finalizovan" : "Isplaćen"}
                  </span>
                </TableCell>
                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <Button asChild size="sm" className="bg-[#2563EB] hover:bg-[#1D4ED8]">
                    <Link href={`/plate/${row.id}`}>
                      <Eye className="mr-1.5 h-4 w-4" />
                      Pogledaj
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
          {/* UKUPNO red */}
          <TableRow className="border-t-2 border-[#E5E7EB] bg-[#F9FAFB] hover:bg-[#F9FAFB]">
            <TableCell />
            <TableCell className="text-sm font-bold text-[#111827]">UKUPNO</TableCell>
            <TableCell />
            <TableCell className="text-sm font-bold text-[#111827]">{formatCurrency(ukupno)}</TableCell>
            <TableCell />
            <TableCell />
          </TableRow>
        </TableBody>
      </Table>
    </>
  )
}
