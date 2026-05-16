'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Calculator, IndianRupee, Users, Receipt, Sparkles } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

// --- Types ---
interface Customer {
  id: string
  name: string
}

interface TipOption {
  percentage: number
  label: string
}

// --- Constants ---
const TIP_OPTIONS: TipOption[] = [
  { percentage: 25, label: 'Top Notch' },
  { percentage: 20, label: 'Excellent' },
  { percentage: 15, label: 'Good' },
  { percentage: 10, label: 'Average' },
  { percentage: 5, label: 'Poor' },
]

const AVATAR_COLORS = [
  'bg-indigo-500',
  'bg-violet-500',
  'bg-purple-500',
  'bg-fuchsia-500',
  'bg-sky-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-rose-500',
]

// --- Helpers ---
function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(index: number): string {
  return AVATAR_COLORS[index % AVATAR_COLORS.length]
}

function formatCurrency(amount: number): string {
  return `\u20B9${amount.toFixed(2)}`
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 9)
}

// --- Animation Variants ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, x: -40, transition: { duration: 0.25 } },
}

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
}

// --- Main Component ---
export default function Home() {
  const { toast } = useToast()

  // State
  const [billAmount, setBillAmount] = useState<string>('')
  const [selectedTip, setSelectedTip] = useState<number>(15)
  const [customerName, setCustomerName] = useState<string>('')
  const [customers, setCustomers] = useState<Customer[]>([])
  const [hasCalculated, setHasCalculated] = useState(false)
  const [billError, setBillError] = useState<string>('')
  const [nameError, setNameError] = useState<string>('')

  // Refs
  const billInputRef = useRef<HTMLInputElement>(null)
  const customerInputRef = useRef<HTMLInputElement>(null)

  // Auto-focus bill amount on mount
  useEffect(() => {
    billInputRef.current?.focus()
  }, [])

  // Derived values
  const customerCount = customers.length

  // Compute tip values reactively
  const computedTip = useMemo(() => {
    const bill = parseFloat(billAmount)
    if (!isNaN(bill) && bill > 0 && customerCount > 0) {
      const tip = bill * (selectedTip / 100)
      const perPerson = tip / customerCount
      return { total: tip, perPerson }
    }
    return null
  }, [billAmount, selectedTip, customerCount])

  // Show results after user has clicked Calculate
  const showResults = hasCalculated && computedTip !== null

  // Handlers
  const handleAddCustomer = () => {
    const trimmed = customerName.trim()
    if (!trimmed) {
      setNameError('Please enter a customer name')
      customerInputRef.current?.focus()
      return
    }
    if (trimmed.length > 30) {
      setNameError('Name must be 30 characters or less')
      return
    }

    const newCustomer: Customer = { id: generateId(), name: trimmed }
    setCustomers((prev) => [...prev, newCustomer])
    setCustomerName('')
    setNameError('')
    customerInputRef.current?.focus()
  }

  const handleRemoveCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id))
    toast({
      title: 'Customer removed',
      description: 'Customer has been removed from the list.',
    })
  }

  const handleCalculate = () => {
    const bill = parseFloat(billAmount)
    if (!billAmount || isNaN(bill) || bill <= 0) {
      setBillError('Please enter a valid bill amount')
      billInputRef.current?.focus()
      return
    }
    if (customerCount === 0) {
      toast({
        title: 'No customers added',
        description: 'Please add at least one customer to calculate tips.',
        variant: 'destructive',
      })
      customerInputRef.current?.focus()
      return
    }

    setBillError('')
    setHasCalculated(true)

    const tip = bill * (selectedTip / 100)
    const perPerson = tip / customerCount

    toast({
      title: 'Tip calculated!',
      description: `${formatCurrency(tip)} split among ${customerCount} customer${customerCount > 1 ? 's' : ''}.`,
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddCustomer()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 flex flex-col">
      {/* Header */}
      <header className="pt-8 pb-4 text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-200">
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Tip Calculator
            </h1>
          </div>
          <p className="text-sm text-gray-500">
            Split tips effortlessly among your group
          </p>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 pb-8">
        <div className="mx-auto w-full max-w-[420px] space-y-5">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-5"
          >
            {/* Section 1: Bill Amount & Tip Selector */}
            <motion.div variants={itemVariants}>
              <Card className="border-gray-200/80 shadow-sm bg-white">
                <CardContent className="p-5 space-y-5">
                  {/* Bill Amount Input */}
                  <div className="space-y-2">
                    <label
                      htmlFor="billAmount"
                      className="text-sm font-semibold text-gray-700 flex items-center gap-1.5"
                    >
                      <IndianRupee className="w-4 h-4 text-indigo-500" />
                      Bill Amount
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-lg pointer-events-none">
                        &#8377;
                      </span>
                      <Input
                        id="billAmount"
                        ref={billInputRef}
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        value={billAmount}
                        onChange={(e) => {
                          setBillAmount(e.target.value)
                          if (billError) setBillError('')
                        }}
                        className="pl-9 text-xl font-semibold h-12 bg-gray-50/80 border-gray-200 focus:bg-white transition-colors"
                      />
                    </div>
                    <AnimatePresence>
                      {billError && (
                        <motion.p
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="text-xs text-red-500 font-medium"
                        >
                          {billError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <Separator className="bg-gray-100" />

                  {/* Service Quality Selector */}
                  <div className="space-y-2.5">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-500" />
                      Service Quality
                    </label>
                    <div className="grid grid-cols-5 gap-2">
                      {TIP_OPTIONS.map((option) => (
                        <motion.button
                          key={option.percentage}
                          whileTap={{ scale: 0.93 }}
                          onClick={() => setSelectedTip(option.percentage)}
                          className={`
                            relative flex flex-col items-center gap-0.5 py-2.5 px-1 rounded-xl 
                            border-2 transition-all duration-200 cursor-pointer min-h-[52px]
                            ${
                              selectedTip === option.percentage
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                : 'border-gray-200 bg-white text-gray-700 hover:border-indigo-300 hover:bg-indigo-50/50'
                            }
                          `}
                        >
                          <span className="text-base font-bold leading-tight">
                            {option.percentage}%
                          </span>
                          <span
                            className={`text-[10px] font-medium leading-tight ${
                              selectedTip === option.percentage
                                ? 'text-indigo-100'
                                : 'text-gray-400'
                            }`}
                          >
                            {option.label}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Section 2: Customer Management */}
            <motion.div variants={itemVariants}>
              <Card className="border-gray-200/80 shadow-sm bg-white">
                <CardContent className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-indigo-500" />
                      Customers
                    </label>
                    <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2.5 py-0.5 rounded-full">
                      {customerCount} {customerCount === 1 ? 'person' : 'people'}
                    </span>
                  </div>

                  {/* Add Customer Input */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <Input
                        ref={customerInputRef}
                        placeholder="Enter customer name..."
                        value={customerName}
                        onChange={(e) => {
                          setCustomerName(e.target.value)
                          if (nameError) setNameError('')
                        }}
                        onKeyDown={handleKeyDown}
                        className="h-11 bg-gray-50/80 border-gray-200 focus:bg-white transition-colors"
                        maxLength={30}
                      />
                    </div>
                    <Button
                      onClick={handleAddCustomer}
                      className="h-11 px-4 bg-indigo-600 hover:bg-indigo-700 text-white shrink-0 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="sr-only sm:not-sr-only sm:inline ml-1.5">Add</span>
                    </Button>
                  </div>
                  <AnimatePresence>
                    {nameError && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-xs text-red-500 font-medium"
                      >
                        {nameError}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <Separator className="bg-gray-100" />

                  {/* Customer List */}
                  <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                    <AnimatePresence mode="popLayout">
                      {customers.length === 0 ? (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="text-center py-8"
                        >
                          <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                            <Users className="w-6 h-6 text-gray-300" />
                          </div>
                          <p className="text-sm text-gray-400 font-medium">
                            No customers yet
                          </p>
                          <p className="text-xs text-gray-300 mt-1">
                            Add people to split the tip
                          </p>
                        </motion.div>
                      ) : (
                        customers.map((customer, index) => (
                          <motion.div
                            key={customer.id}
                            variants={itemVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            layout
                            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/80 border border-gray-100 group hover:bg-indigo-50/30 transition-colors"
                          >
                            {/* Avatar */}
                            <div
                              className={`w-9 h-9 rounded-full ${getAvatarColor(index)} flex items-center justify-center shrink-0 shadow-sm`}
                            >
                              <span className="text-white text-xs font-bold">
                                {getInitials(customer.name)}
                              </span>
                            </div>

                            {/* Name + Per-person tip */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-800 truncate">
                                {customer.name}
                              </p>
                              {showResults && computedTip && (
                                <motion.p
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="text-xs text-indigo-600 font-semibold"
                                >
                                  {formatCurrency(computedTip.perPerson)}
                                </motion.p>
                              )}
                            </div>

                            {/* Delete Button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveCustomer(customer.id)}
                              className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span className="sr-only">Remove {customer.name}</span>
                            </Button>
                          </motion.div>
                        ))
                      )}
                    </AnimatePresence>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Section 3: Calculate Button */}
            <motion.div variants={itemVariants}>
              <motion.div whileTap={{ scale: 0.97 }}>
                <Button
                  onClick={handleCalculate}
                  className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-200/60 cursor-pointer"
                >
                  <Calculator className="w-5 h-5 mr-2" />
                  Calculate Tip &amp; Split
                </Button>
              </motion.div>
            </motion.div>

            {/* Section 4: Results Banner */}
            <AnimatePresence>
              {showResults && computedTip && (
                <motion.div
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                >
                  <Card className="border-indigo-200/80 shadow-md shadow-indigo-100/50 bg-gradient-to-br from-indigo-600 to-violet-600 overflow-hidden">
                    <CardContent className="p-5 text-center text-white relative">
                      {/* Decorative circles */}
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
                      <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

                      <div className="relative">
                        <p className="text-sm font-medium text-indigo-100 mb-1">
                          Total Tip Collected
                        </p>
                        <motion.p
                          key={computedTip.total}
                          initial={{ scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                          className="text-4xl font-extrabold tracking-tight"
                        >
                          {formatCurrency(computedTip.total)}
                        </motion.p>
                        <div className="mt-3 flex items-center justify-center gap-2">
                          <div className="h-px flex-1 max-w-16 bg-indigo-400/40" />
                          <p className="text-sm text-indigo-100">
                            {formatCurrency(computedTip.perPerson)}{' '}
                            <span className="text-indigo-200">per person</span>
                          </p>
                          <div className="h-px flex-1 max-w-16 bg-indigo-400/40" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Section 5: Summary Statistics */}
            <motion.div variants={itemVariants}>
              <div className="grid grid-cols-2 gap-3">
                <Card className="border-gray-200/80 shadow-sm bg-white">
                  <CardContent className="p-4 text-center">
                    <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-indigo-50 flex items-center justify-center">
                      <Users className="w-5 h-5 text-indigo-500" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{customerCount}</p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      Total Customers
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-gray-200/80 shadow-sm bg-white">
                  <CardContent className="p-4 text-center">
                    <div className="w-10 h-10 mx-auto mb-2 rounded-xl bg-violet-50 flex items-center justify-center">
                      <IndianRupee className="w-5 h-5 text-violet-500" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      {showResults && computedTip
                        ? formatCurrency(computedTip.total)
                        : '\u20B90.00'}
                    </p>
                    <p className="text-xs text-gray-400 font-medium mt-0.5">
                      Total Tip
                    </p>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center border-t border-gray-100 bg-white/60 backdrop-blur-sm mt-auto">
        <p className="text-xs text-gray-400">
          Tip Calculator &middot; Split tips effortlessly
        </p>
      </footer>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 9999px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  )
}
