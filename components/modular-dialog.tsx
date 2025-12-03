"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, X } from "lucide-react"

interface ModularDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function Modulardialog({ open, onOpenChange, onSuccess }: ModularDialogProps) {
    const [titulo, setTitulo] = useState("")
    const [conteudo, setConteudo] = useState("")
    const [loading, setLoading] = useState(false)

    const titleInputRef = useRef<HTMLInputElement>(null)

    // Focus on title when dialog opens
    useEffect(() => {
        if (open && titleInputRef.current) {
            setTimeout(() => titleInputRef.current?.focus(), 100)
        }
    }, [open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            const response = await fetch("/api/modular", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    titulo,
                    conteudo,
                }),
            })

            if (!response.ok) throw new Error("Failed to create modular item")

            // Reset form
            setTitulo("")
            setConteudo("")
            onOpenChange(false)
            onSuccess?.()
        } catch (error) {
            console.error("Error:", error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Criar Nova Modular</DialogTitle>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onOpenChange(false)}
                            className="h-8 w-8"
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="titulo">Título</Label>
                        <Input
                            ref={titleInputRef}
                            id="titulo"
                            value={titulo}
                            onChange={(e) => setTitulo(e.target.value)}
                            placeholder="Digite o título"
                            required
                            className="text-lg font-medium"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="conteudo">Conteúdo</Label>
                        <Textarea
                            id="conteudo"
                            value={conteudo}
                            onChange={(e) => setConteudo(e.target.value)}
                            placeholder="Digite o conteúdo..."
                            rows={12}
                            className="resize-none"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={loading}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading} className="gap-2">
                            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                            Criar
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    )
}
