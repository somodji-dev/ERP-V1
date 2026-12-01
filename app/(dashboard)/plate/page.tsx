import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileText, Plus } from "lucide-react"
import { PlateTabela, type PlateRow } from "@/components/plate/PlateTabela"

export default async function PlateListPage() {
  const supabase = await createClient()
  const { data: reports, error } = await supabase
    .from("payroll_reports")
    .select("id, employee_id, mesec, godina, neto_za_isplatu, status, employees(ime, prezime)")
    .order("godina", { ascending: false })
    .order("mesec", { ascending: false })

  if (error) {
    return (
      <Card className="border-[#E5E7EB] bg-white shadow-sm">
        <CardContent className="pt-6">
          <p className="text-sm text-red-600">Greška pri učitavanju: {error.message}</p>
        </CardContent>
      </Card>
    )
  }

  const list = reports ?? []
  type Row = Record<string, unknown> & { employees?: { ime?: string; prezime?: string } | { ime?: string; prezime?: string }[] | null }
  const rows: PlateRow[] = list.map((r: Row) => {
    const emp = Array.isArray(r.employees) ? r.employees[0] : r.employees
    const employeeName = emp
      ? `${String(emp.ime ?? "")} ${String(emp.prezime ?? "")}`.trim()
      : "—"
    return {
      id: String(r.id),
      mesec: Number(r.mesec),
      godina: Number(r.godina),
      neto: Number(r.neto_za_isplatu ?? 0),
      status: String(r.status ?? ""),
      employeeName,
    }
  })

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-bold text-[#111827]">Platni izveštaji</h1>
        <Button asChild className="bg-[#2563EB] hover:bg-[#1D4ED8] shrink-0">
          <Link href="/plate/novi">
            <Plus className="mr-2 h-4 w-4" />
            Novi izveštaj
          </Link>
        </Button>
      </div>

      <Card className="border-[#E5E7EB] bg-white shadow-sm">
        <CardContent className="p-0">
          {rows.length === 0 ? (
            <div className="py-12 text-center text-[#6B7280]">
              <FileText className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p className="text-sm font-medium">Nema platnih izveštaja.</p>
              <p className="text-xs mt-1">Kliknite Novi izveštaj da generišete prvi.</p>
              <Button asChild className="mt-4 bg-[#2563EB] hover:bg-[#1D4ED8]">
                <Link href="/plate/novi">
                  <Plus className="mr-2 h-4 w-4" />
                  Novi izveštaj
                </Link>
              </Button>
            </div>
          ) : (
            <PlateTabela rows={rows} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
