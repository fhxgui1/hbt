// "use client"

// import type React from "react"
// import { useState, useRef, useEffect } from "react"
// import { Dialog, DialogContent } from "@/components/ui/dialog"
// import { Button } from "@/components/ui/button"
// import { Input } from "@/components/ui/input"
// import { Label } from "@/components/ui/label"
// import {
//   FileText,
//   X,
//   Plus,
//   GripVertical,
//   Trash2,
//   Settings,
//   Loader2,
//   Type,
//   List,
//   CheckSquare,
//   Image as ImageIcon,
//   AlertCircle,
//   Minus,
//   Save,
//   FileCheck
// } from "lucide-react"
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
// import { Textarea } from "@/components/ui/textarea"

// interface CreativeDialogProps {
//   open: boolean
//   onOpenChange: (open: boolean) => void
//   onSuccess?: () => void
// }

// interface Block {
//   id: string
//   type: 'text' | 'title' | 'subtitle' | 'list' | 'checklist' | 'divider' | 'spacer' | 'card'
//   content: string
//   config?: Record<string, any>
// }

// export function CreativeDialog({ open, onOpenChange, onSuccess }: CreativeDialogProps) {
//   // Meta fields
//   const [pageTitle, setPageTitle] = useState("")
//   const [subtitle, setSubtitle] = useState("")

//   // Blocks
//   const [blocks, setBlocks] = useState<Block[]>([])
//   const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null)

//   // UI state
//   const [loading, setLoading] = useState(false)
//   const [isDraft, setIsDraft] = useState(false)

//   const titleInputRef = useRef<HTMLInputElement>(null)

//   // Focus on title when dialog opens
//   useEffect(() => {
//     if (open && titleInputRef.current) {
//       setTimeout(() => titleInputRef.current?.focus(), 100)
//     }
//   }, [open])

//   // Add new block
//   const addBlock = (type: Block['type']) => {
//     const newBlock: Block = {
//       id: `block-${Date.now()}-${Math.random()}`,
//       type,
//       content: '',
//       config: {}
//     }
//     setBlocks([...blocks, newBlock])
//     setSelectedBlockId(newBlock.id)
//   }

//   // Update block content
//   const updateBlock = (id: string, content: string) => {
//     setBlocks(blocks.map(block =>
//       block.id === id ? { ...block, content } : block
//     ))
//   }

//   // Delete block
//   const deleteBlock = (id: string) => {
//     setBlocks(blocks.filter(block => block.id !== id))
//     if (selectedBlockId === id) {
//       setSelectedBlockId(null)
//     }
//   }

//   // Move block
//   const moveBlock = (id: string, direction: 'up' | 'down') => {
//     const index = blocks.findIndex(b => b.id === id)
//     if (index === -1) return
//     if (direction === 'up' && index === 0) return
//     if (direction === 'down' && index === blocks.length - 1) return

//     const newBlocks = [...blocks]
//     const targetIndex = direction === 'up' ? index - 1 : index + 1
//       ;[newBlocks[index], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[index]]
//     setBlocks(newBlocks)
//   }

//   // Handle submit (kept from original)
//   const handleSubmit = async (saveAndClose = false) => {
//     setLoading(true)
//     try {
//       const response = await fetch("/api/creative-pages", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           titulo: pageTitle,
//           subtitle,
//           blocks,
//           isDraft: !saveAndClose
//         }),
//       })
//       if (!response.ok) throw new Error("Failed to create page")

//       // Reset form
//       setPageTitle("")
//       setSubtitle("")
//       setBlocks([])
//       setSelectedBlockId(null)
//       setIsDraft(false)

//       if (saveAndClose) {
//         onOpenChange(false)
//       }
//       onSuccess?.()
//     } catch (error) {
//       console.error("Error:", error)
//     } finally {
//       setLoading(false)
//     }
//   }

//   // Get block icon
//   const getBlockIcon = (type: Block['type']) => {
//     const iconMap = {
//       text: Type,
//       title: Type,
//       subtitle: Type,
//       list: List,
//       checklist: CheckSquare,
//       divider: Minus,
//       spacer: Minus,
//       card: AlertCircle,
//     }
//     const Icon = iconMap[type]
//     return <Icon className="w-4 h-4" />
//   }

//   // Block type options for the add menu
//   const blockTypes: { type: Block['type']; label: string; icon: any }[] = [
//     { type: 'title', label: 'Título', icon: Type },
//     { type: 'subtitle', label: 'Subtítulo', icon: Type },
//     { type: 'text', label: 'Texto', icon: Type },
//     { type: 'list', label: 'Lista', icon: List },
//     { type: 'checklist', label: 'Checklist', icon: CheckSquare },
//     { type: 'divider', label: 'Divisor', icon: Minus },
//     { type: 'spacer', label: 'Espaçador', icon: Minus },
//     { type: 'card', label: 'Card', icon: AlertCircle },
//   ]

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent className="max-w-5xl h-[90vh] p-0 gap-0 flex flex-col">
//         {/* Header */}
//         <div className="flex items-center justify-between px-6 py-4 border-b">
//           <div className="flex items-center gap-3">
//             <FileText className="w-5 h-5 text-primary" />
//             <h2 className="text-lg font-semibold">Criar nova página</h2>
//           </div>
//           <Button
//             variant="ghost"
//             size="icon"
//             onClick={() => onOpenChange(false)}
//             className="h-8 w-8"
//           >
//             <X className="w-4 h-4" />
//           </Button>
//         </div>

//         {/* Body - Scrollable */}
//         <div className="flex-1 overflow-y-auto">
//           <div className="max-w-4xl mx-auto p-6 space-y-6">
//             {/* Meta Area */}
//             <div className="space-y-4 pb-4 border-b">
//               <div className="space-y-2">
//                 <Label htmlFor="pageTitle">Título da Página</Label>
//                 <Input
//                   ref={titleInputRef}
//                   id="pageTitle"
//                   value={pageTitle}
//                   onChange={(e) => setPageTitle(e.target.value)}
//                   placeholder="Digite o título da sua página"
//                   className="text-lg font-medium"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="subtitle">Subtítulo</Label>
//                 <Input
//                   id="subtitle"
//                   value={subtitle}
//                   onChange={(e) => setSubtitle(e.target.value)}
//                   placeholder="Adicione um subtítulo (opcional)"
//                 />
//               </div>
//             </div>

//             {/* Preview Line */}

//             {pageTitle && (
//               <div className="bg-muted/30 rounded-lg p-4 border border-dashed">
//                 <p className="text-xs text-muted-foreground mb-2">Visualização:</p>
//                 <h3 className="text-xl font-bold">{pageTitle}</h3>
//                 {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
//               </div>
//             )}

//             {/* Editor Area */}
//             <div className="space-y-4">
//               <div className="flex items-center justify-between">
//                 <Label className="text-base">Conteúdo da Página</Label>
//                 <Popover>
//                   <PopoverTrigger asChild>
//                     <Button variant="outline" size="sm" className="gap-2">
//                       <Plus className="w-4 h-4" />
//                       Adicionar bloco
//                     </Button>
//                   </PopoverTrigger>
//                   <PopoverContent className="w-56 p-2">
//                     <div className="space-y-1">
//                       {blockTypes.map(({ type, label, icon: Icon }) => (
//                         <Button
//                           key={type}
//                           variant="ghost"
//                           className="w-full justify-start gap-2"
//                           onClick={() => addBlock(type)}
//                         >
//                           <Icon className="w-4 h-4" />
//                           {label}
//                         </Button>
//                       ))}
//                     </div>
//                   </PopoverContent>
//                 </Popover>
//               </div>

//               {/* Blocks List */}
//               <div className="space-y-3 min-h-[200px]">
//                 {blocks.length === 0 ? (
//                   <div className="flex items-center justify-center h-40 border-2 border-dashed rounded-lg">
//                     <p className="text-sm text-muted-foreground">
//                       Clique em "Adicionar bloco" para começar
//                     </p>
//                   </div>
//                 ) : (
//                   blocks.map((block, index) => (
//                     <div
//                       key={block.id}
//                       className={`group flex items-start gap-2 p-3 rounded-lg border transition-colors ${selectedBlockId === block.id
//                           ? 'border-primary bg-primary/5'
//                           : 'border-border hover:border-primary/50'
//                         }`}
//                     >
//                       {/* Handle */}
//                       <div className="flex flex-col gap-1 pt-2">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-6 w-6 cursor-grab opacity-50 hover:opacity-100"
//                           onClick={() => moveBlock(block.id, 'up')}
//                           disabled={index === 0}
//                         >
//                           <GripVertical className="w-4 h-4" />
//                         </Button>
//                       </div>

//                       {/* Block Content */}
//                       <div className="flex-1 space-y-2">
//                         <div className="flex items-center gap-2 text-xs text-muted-foreground">
//                           {getBlockIcon(block.type)}
//                           <span className="capitalize">{block.type}</span>
//                         </div>

//                         {block.type === 'divider' || block.type === 'spacer' ? (
//                           <div className="py-2">
//                             <div className={`${block.type === 'divider' ? 'border-t' : 'h-4'}`} />
//                           </div>
//                         ) : (
//                           <Textarea
//                             value={block.content}
//                             onChange={(e) => updateBlock(block.id, e.target.value)}
//                             placeholder={`Digite o conteúdo do ${block.type}...`}
//                             rows={block.type === 'title' || block.type === 'subtitle' ? 1 : 3}
//                             className="resize-none"
//                             onFocus={() => setSelectedBlockId(block.id)}
//                           />
//                         )}
//                       </div>

//                       {/* Actions */}
//                       <div className="flex flex-col gap-1 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-6 w-6"
//                           onClick={() => setSelectedBlockId(block.id)}
//                         >
//                           <Settings className="w-3 h-3" />
//                         </Button>
//                         <Button
//                           variant="ghost"
//                           size="icon"
//                           className="h-6 w-6 text-destructive hover:text-destructive"
//                           onClick={() => deleteBlock(block.id)}
//                         >
//                           <Trash2 className="w-3 h-3" />
//                         </Button>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Footer */}
//         <div className="border-t px-6 py-4 bg-muted/20">
//           <div className="flex items-center justify-between">
//             <div className="text-xs text-muted-foreground">
//               {loading ? (
//                 <span className="flex items-center gap-2">
//                   <Loader2 className="w-3 h-3 animate-spin" />
//                   Salvando...
//                 </span>
//               ) : blocks.length > 0 ? (
//                 `${blocks.length} bloco(s) adicionado(s)`
//               ) : (
//                 'Dica: Use blocos para estruturar seu conteúdo'
//               )}
//             </div>

//             <div className="flex gap-2">
//               <Button
//                 variant="outline"
//                 onClick={() => onOpenChange(false)}
//                 disabled={loading}
//               >
//                 Cancelar
//               </Button>
//               <Button
//                 variant="outline"
//                 onClick={() => handleSubmit(false)}
//                 disabled={loading || !pageTitle}
//                 className="gap-2"
//               >
//                 <Save className="w-4 h-4" />
//                 Salvar rascunho
//               </Button>
//               <Button
//                 onClick={() => handleSubmit(true)}
//                 disabled={loading || !pageTitle}
//                 className="gap-2"
//               >
//                 {loading && <Loader2 className="w-4 h-4 animate-spin" />}
//                 <FileCheck className="w-4 h-4" />
//                 Salvar e fechar
//               </Button>
//             </div>
//           </div>
//         </div>
//       </DialogContent>
//     </Dialog>
//   )
// }
