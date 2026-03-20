"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ── Types ─────────────────────────────────────────────────────────────────────
const formSchema = z.object({
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  descricao: z.string().min(10, "Descrição deve ter ao menos 10 caracteres"),
  curso: z.string().min(2, "Informe o curso"),
  periodo: z.string().min(1, "Selecione um período"),
  professor: z.string().min(3, "Informe o nome do professor"),
  quantidadeAlunos: z.coerce
    .number({ invalid_type_error: "Informe um número válido" })
    .min(1, "Mínimo 1 aluno")
    .max(999, "Máximo 999 alunos"),
});

type FormValues = z.infer<typeof formSchema>;

const periodos = [
  "1º Período", "2º Período", "3º Período", "4º Período",
  "5º Período", "6º Período", "7º Período", "8º Período", "Optativa",
];

// ── Shared styles ─────────────────────────────────────────────────────────────
const fieldCls =
  "h-12 rounded-2xl bg-white/6 border border-white/10 text-neutral-100 placeholder:text-neutral-600 text-sm focus-visible:ring-2 focus-visible:ring-indigo-500/50 focus-visible:border-indigo-500/60 transition-all hover:border-white/20";

const labelCls =
  "text-xs font-semibold text-neutral-400 uppercase tracking-wider";

// ── Confirm Modal ─────────────────────────────────────────────────────────────
function ConfirmModal({ data, onClose }: { data: FormValues; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ animation: "fadeIn 0.2s ease" }}
    >
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative w-full max-w-md rounded-3xl bg-[#1c1c1e] border border-white/10 shadow-2xl overflow-hidden"
        style={{ animation: "slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)" }}
      >
        <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
        <div className="p-7">
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 rounded-[22px] bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
              <CheckCircleIcon className="w-8 h-8 text-indigo-400" />
            </div>
          </div>
          <h2 className="text-center text-xl font-bold text-white mb-1">Disciplina Cadastrada!</h2>
          <p className="text-center text-sm text-neutral-500 mb-6">Confira os dados informados</p>
          <div className="rounded-2xl bg-white/5 border border-white/8 overflow-hidden divide-y divide-white/5">
            {(
              [
                { label: "Nome", value: data.nome },
                { label: "Descrição", value: data.descricao },
                { label: "Curso", value: data.curso },
                { label: "Período", value: data.periodo },
                { label: "Professor", value: data.professor },
                { label: "Qtd. Alunos", value: String(data.quantidadeAlunos) },
              ] as { label: string; value: string }[]
            ).map(({ label, value }) => (
              <div key={label} className="flex gap-3 px-4 py-3">
                <span className="w-28 flex-shrink-0 text-xs font-semibold text-neutral-500 uppercase tracking-wider pt-0.5">
                  {label}
                </span>
                <span className="text-sm text-neutral-100 leading-relaxed break-words flex-1">
                  {value}
                </span>
              </div>
            ))}
          </div>
          <Button
            onClick={onClose}
            className="w-full mt-5 h-12 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold shadow-[0_4px_20px_rgba(99,102,241,0.4)] transition-all active:scale-[0.98]"
          >
            Fechar
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Discipline Card (listagem) ────────────────────────────────────────────────
function DisciplinaCard({
  disciplina,
  index,
  onDelete,
}: {
  disciplina: FormValues;
  index: number;
  onDelete: () => void;
}) {
  return (
    <div
      className="group rounded-2xl bg-white/4 border border-white/8 p-4 hover:bg-white/6 hover:border-white/14 transition-all"
      style={{ animation: `cardIn 0.35s ${index * 0.06}s ease both` }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{disciplina.nome}</p>
          <p className="text-xs text-neutral-500 truncate">{disciplina.curso} · {disciplina.periodo}</p>
        </div>
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 hover:bg-red-500/20 transition-all flex-shrink-0"
          title="Remover"
        >
          <TrashIcon className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="text-xs text-neutral-500 line-clamp-2 mb-3 leading-relaxed">
        {disciplina.descricao}
      </p>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
          <UserIcon className="w-3 h-3" />
          {disciplina.professor}
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/5 border border-white/10 text-neutral-400 text-xs font-medium">
          <PeopleIcon className="w-3 h-3" />
          {disciplina.quantidadeAlunos} alunos
        </span>
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-16 px-6 text-center">
      <div className="w-14 h-14 rounded-[18px] bg-white/5 border border-white/8 flex items-center justify-center mb-4">
        <BookIcon className="w-6 h-6 text-neutral-600" />
      </div>
      <p className="text-sm font-medium text-neutral-500 mb-1">Nenhuma disciplina</p>
      <p className="text-xs text-neutral-700 leading-relaxed">
        Cadastre sua primeira disciplina<br />usando o formulário ao lado
      </p>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export function DisciplinaForm() {
  const [submitted, setSubmitted] = useState<FormValues | null>(null);
  const [disciplinas, setDisciplinas] = useState<FormValues[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome: "",
      descricao: "",
      curso: "",
      periodo: "",
      professor: "",
      // FIX: usar string vazia em vez de undefined para evitar uncontrolled→controlled
      quantidadeAlunos: "" as unknown as number,
    },
  });

  function onSubmit(values: FormValues) {
    setSubmitted(values);
    setDisciplinas((prev) => [values, ...prev]);
  }

  function handleClose() {
    setSubmitted(null);
    form.reset({
      nome: "",
      descricao: "",
      curso: "",
      periodo: "",
      professor: "",
      quantidadeAlunos: "" as unknown as number,
    });
  }

  function handleDelete(index: number) {
    setDisciplinas((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap');
        body { font-family: 'Sora', sans-serif; background: #0a0a0f; }
        @keyframes fadeIn  { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { opacity:0; transform:translateY(24px) scale(0.97) } to { opacity:1; transform:translateY(0) scale(1) } }
        @keyframes cardIn  { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:translateY(0) } }
      `}</style>

      <div className="min-h-screen bg-[#0a0a0f] py-10 px-4 relative overflow-hidden">
        {/* Ambient glows */}
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div className="absolute top-[-200px] left-1/3 w-[700px] h-[400px] rounded-full bg-indigo-600/10 blur-[120px]" />
          <div className="absolute bottom-[-200px] right-[-100px] w-[500px] h-[400px] rounded-full bg-violet-700/8 blur-[100px]" />
          <div
            className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
        </div>

        <div className="relative max-w-5xl mx-auto">
          {/* Page header */}
          <div className="text-center mb-10" style={{ animation: "cardIn 0.5s ease both" }}>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span className="text-xs font-medium text-indigo-300 tracking-wide">Sistema Acadêmico</span>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2">Disciplinas</h1>
            <p className="text-sm text-neutral-500">Cadastre e gerencie as disciplinas do curso</p>
          </div>

          {/* Two-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6 items-start">

            {/* ── LEFT: Listagem ──────────────────────────────────────────── */}
            <div
              className="rounded-3xl bg-[#111114] border border-white/8 shadow-[0_0_60px_rgba(0,0,0,0.5)] overflow-hidden"
              style={{ animation: "cardIn 0.5s 0.05s ease both" }}
            >
              <div className="h-px w-full bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />

              {/* List header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                    <BookIcon className="w-4 h-4 text-violet-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Disciplinas Cadastradas</p>
                    <p className="text-xs text-neutral-500">{disciplinas.length} {disciplinas.length === 1 ? "registro" : "registros"}</p>
                  </div>
                </div>
                {disciplinas.length > 0 && (
                  <span className="px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold">
                    {disciplinas.length}
                  </span>
                )}
              </div>

              {/* List body */}
              <div className="p-4">
                {disciplinas.length === 0 ? (
                  <EmptyState />
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {disciplinas.map((d, i) => (
                      <DisciplinaCard
                        key={i}
                        disciplina={d}
                        index={i}
                        onDelete={() => handleDelete(i)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ── RIGHT: Formulário ───────────────────────────────────────── */}
            <div
              className="rounded-3xl bg-[#111114] border border-white/8 shadow-[0_0_60px_rgba(0,0,0,0.5)] overflow-hidden"
              style={{ animation: "cardIn 0.5s 0.12s ease both" }}
            >
              <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />

              {/* Form header */}
              <div className="flex items-center gap-3 px-6 py-4 border-b border-white/6">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <PlusIcon className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">Nova Disciplina</p>
                  <p className="text-xs text-neutral-500">Todos os campos são obrigatórios</p>
                </div>
              </div>

              <div className="p-6">
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                    {/* Nome */}
                    <FormField control={form.control} name="nome" render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>Nome da Disciplina</FormLabel>
                        <FormControl>
                          <Input placeholder="Ex: Cálculo Diferencial e Integral" className={fieldCls} {...field} />
                        </FormControl>
                        <FormMessage className="text-xs text-red-400" />
                      </FormItem>
                    )} />

                    {/* Descrição */}
                    <FormField control={form.control} name="descricao" render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>Descrição</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Descreva a ementa e objetivos…"
                            className={cn(fieldCls, "h-auto min-h-[84px] py-3 resize-none")}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-red-400" />
                      </FormItem>
                    )} />

                    {/* Curso + Período */}
                    <div className="grid grid-cols-2 gap-3">
                      <FormField control={form.control} name="curso" render={({ field }) => (
                        <FormItem>
                          <FormLabel className={labelCls}>Curso</FormLabel>
                          <FormControl>
                            <Input placeholder="Ex: Engenharia" className={fieldCls} {...field} />
                          </FormControl>
                          <FormMessage className="text-xs text-red-400" />
                        </FormItem>
                      )} />

                      <FormField control={form.control} name="periodo" render={({ field }) => (
                        <FormItem>
                          <FormLabel className={labelCls}>Período</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className={fieldCls}>
                                <SelectValue placeholder="Selecione" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-2xl bg-[#1c1c1e] border-white/10 text-neutral-100">
                              {periodos.map((p) => (
                                <SelectItem key={p} value={p} className="rounded-xl cursor-pointer focus:bg-indigo-500/20 focus:text-white">
                                  {p}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-xs text-red-400" />
                        </FormItem>
                      )} />
                    </div>

                    {/* Professor */}
                    <FormField control={form.control} name="professor" render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>Professor</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome do professor" className={fieldCls} {...field} />
                        </FormControl>
                        <FormMessage className="text-xs text-red-400" />
                      </FormItem>
                    )} />

                    {/* Quantidade de Alunos — FIX: value nunca undefined */}
                    <FormField control={form.control} name="quantidadeAlunos" render={({ field }) => (
                      <FormItem>
                        <FormLabel className={labelCls}>Quantidade de Alunos</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            placeholder="Ex: 40"
                            className={fieldCls}
                            value={field.value ?? ""}
                            onChange={(e) => field.onChange(e.target.value === "" ? "" : Number(e.target.value))}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                          />
                        </FormControl>
                        <FormMessage className="text-xs text-red-400" />
                      </FormItem>
                    )} />

                    <div className="h-px bg-white/6" />

                    {/* Buttons */}
                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => form.reset({
                          nome: "", descricao: "", curso: "", periodo: "", professor: "",
                          quantidadeAlunos: "" as unknown as number,
                        })}
                        className="flex-1 h-12 rounded-2xl border-white/10 bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-neutral-200 font-medium transition-all"
                      >
                        Limpar
                      </Button>
                      <Button
                        type="submit"
                        className="flex-[2] h-12 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white font-semibold shadow-[0_4px_24px_rgba(99,102,241,0.4)] hover:shadow-[0_4px_32px_rgba(99,102,241,0.55)] transition-all active:scale-[0.98]"
                      >
                        Cadastrar Disciplina
                      </Button>
                    </div>

                  </form>
                </Form>
              </div>
            </div>

          </div>
        </div>
      </div>

      {submitted && <ConfirmModal data={submitted} onClose={handleClose} />}
    </>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────────────
function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}
function BookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
    </svg>
  );
}
function PlusIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}
function UserIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}
function PeopleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    </svg>
  );
}
function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
    </svg>
  );
}