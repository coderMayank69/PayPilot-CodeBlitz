"use client";

import { motion, useInView } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";

const ease = [0.22, 1, 0.36, 1];

function RevealText({ children, delay = 0 }: { children: string; delay?: number }) {
  return (
    <span className="inline-block overflow-hidden">
      <motion.span
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay, ease }}
        className="inline-block"
      >
        {children}
      </motion.span>
    </span>
  );
}

function FadeUp({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function InvoiceDemo() {
  const [step, setStep] = useState(0);
  const statuses = ["Draft", "Sent", "Viewed", "Paid"];
  const colors = ["bg-neutral-200", "bg-amber-100", "bg-sky-100", "bg-emerald-100"];
  const textColors = ["text-neutral-600", "text-amber-700", "text-sky-700", "text-emerald-700"];

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.2, ease }}
        className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm max-w-sm mx-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs text-neutral-400 font-mono">INV-2024-001</span>
          <motion.span
            key={step}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-xs font-medium px-2.5 py-1 rounded-full ${colors[step]} ${textColors[step]}`}
          >
            {statuses[step]}
          </motion.span>
        </div>
        
        <div className="mb-6">
          <p className="text-xs text-neutral-400 mb-1">Amount Due</p>
          <motion.p
            key={step}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-3xl font-medium text-neutral-900 tabular-nums"
          >
            {step === 3 ? (
              <span className="line-through text-neutral-300">Rs.25,000</span>
            ) : (
              "Rs.25,000"
            )}
          </motion.p>
          {step === 3 && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-emerald-600 mt-1"
            >
              Paid in full
            </motion.p>
          )}
        </div>

        <div className="flex gap-1 mb-6">
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                i <= step ? "bg-neutral-900" : "bg-neutral-100"
              }`}
            />
          ))}
        </div>

        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`flex-1 text-xs py-2 rounded-lg transition-all ${
                step === i
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-50 text-neutral-500 hover:bg-neutral-100"
              }`}
            >
              {statuses[i]}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-neutral-50/80 backdrop-blur-sm border-b border-neutral-100">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="font-semibold text-lg"
          >
            PayPilot
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="flex items-center gap-6"
          >
            <Link href="#how" className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors">
              How it works
            </Link>
            <Link 
              href="/dashboard" 
              className="text-sm font-medium px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors"
            >
              Open Dashboard
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 bg-white border border-neutral-200 rounded-full px-3 py-1.5 mb-8"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Now with Razorpay payments
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-medium tracking-tight leading-[1.1] mb-6">
            <RevealText delay={0.1}>Invoice smarter.</RevealText>
            <br />
            <span className="text-neutral-400">
              <RevealText delay={0.2}>Get paid faster.</RevealText>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease }}
            className="text-lg text-neutral-500 max-w-lg mx-auto mb-10 leading-relaxed"
          >
            Simple invoice management with AI-powered reminders. Built for small businesses who want to focus on work, not chasing payments.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5, ease }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3"
          >
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-6 py-3 bg-neutral-900 text-white rounded-lg font-medium hover:bg-neutral-800 transition-colors"
              >
                Start for free
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
            <Link href="/invoice/inv-001">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-6 py-3 bg-white border border-neutral-200 rounded-lg font-medium hover:bg-neutral-50 transition-colors"
              >
                View sample invoice
                <ArrowUpRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Demo */}
      <section className="py-16 px-6">
        <InvoiceDemo />
      </section>

      {/* How it works */}
      <section id="how" className="py-24 px-6 bg-white border-y border-neutral-100">
        <div className="max-w-4xl mx-auto">
          <FadeUp className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-3">
              How it works
            </h2>
            <p className="text-neutral-500">Three steps to better cash flow</p>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Create", desc: "Build professional invoices in seconds with smart templates." },
              { step: "02", title: "Send", desc: "Share via link. Clients pay directly with Razorpay." },
              { step: "03", title: "Track", desc: "AI monitors payments and sends timely reminders." },
            ].map((item, i) => (
              <FadeUp key={item.step} delay={i * 0.1}>
                <div className="relative">
                  <span className="text-6xl font-medium text-neutral-100">{item.step}</span>
                  <h3 className="text-lg font-medium mt-2 mb-2">{item.title}</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed">{item.desc}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FadeUp className="text-center mb-16">
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-3">
              Built for small business
            </h2>
            <p className="text-neutral-500">Everything you need, nothing you don&apos;t</p>
          </FadeUp>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              "Professional invoice templates",
              "Razorpay payment integration",
              "AI-powered payment reminders",
              "Risk scoring for each client",
              "WhatsApp notification support",
              "Real-time payment tracking",
              "Client payment history",
              "Mobile-friendly invoices",
            ].map((feature, i) => (
              <FadeUp key={feature} delay={i * 0.05}>
                <div className="flex items-center gap-3 p-4 bg-white rounded-xl border border-neutral-100">
                  <div className="w-5 h-5 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-emerald-600" />
                  </div>
                  <span className="text-sm text-neutral-700">{feature}</span>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 bg-neutral-900 text-white">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { value: "40%", label: "Faster collection" },
              { value: "3x", label: "Fewer late payments" },
              { value: "10min", label: "Setup time" },
            ].map((stat, i) => (
              <FadeUp key={stat.label} delay={i * 0.1}>
                <div>
                  <div className="text-3xl sm:text-4xl font-medium mb-1">{stat.value}</div>
                  <div className="text-sm text-neutral-400">{stat.label}</div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-xl mx-auto text-center">
          <FadeUp>
            <h2 className="text-2xl sm:text-3xl font-medium tracking-tight mb-4">
              Ready to get started?
            </h2>
            <p className="text-neutral-500 mb-8">
              Join small businesses who spend less time chasing payments and more time growing.
            </p>
            <Link href="/dashboard">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-2 px-8 py-4 bg-neutral-900 text-white rounded-xl font-medium hover:bg-neutral-800 transition-colors"
              >
                Open Dashboard
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </FadeUp>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-neutral-100">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-sm text-neutral-400">
          <span>PayPilot</span>
          <span>Built for MSMEs</span>
        </div>
      </footer>
    </main>
  );
}
