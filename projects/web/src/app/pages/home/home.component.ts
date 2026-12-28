import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrnAccordionImports } from '@spartan-ng/brain/accordion';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, BrnAccordionImports],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  readonly billingCycle = signal<'monthly' | 'yearly'>('monthly');

  // Auto-playing Hero Live Demo (cycles like a looping product video)
  readonly demoStep = signal<0 | 1 | 2>(0);
  readonly demoPaused = signal<boolean>(false);
  private demoTimer: ReturnType<typeof setInterval> | null = null;

  // Interactive visual card states in Features section
  readonly featureUrduPreview = signal<boolean>(false);
  readonly featurePaymentChannel = signal<'Cash' | 'JazzCash' | 'Easypaisa' | 'Bank'>('JazzCash');

  readonly demoSteps = [
    {
      label: '1. Tap Piece or Peti',
      caption: 'Selecting 1 Tray (30 Eggs) at wholesale rate Rs. 850',
      badge: 'Click: +1 Tray (30 Eggs)',
      cursorClass: 'top-[76%] start-[44%]',
    },
    {
      label: '2. Auto Stock & Sales',
      caption: 'Base stock deducts 30 eggs automatically · Sales +Rs. 850',
      badge: 'Stock -30 · Sales +Rs. 850',
      cursorClass: 'top-[24%] start-[26%]',
    },
    {
      label: '3. 80mm Slip & Archive',
      caption: 'Thermal receipt printed & saved with price snapshot',
      badge: 'Saved & Printed #1042',
      cursorClass: 'top-[46%] start-[78%]',
    },
  ];

  readonly marqueeIndustries = [
    { name: 'Karyana & Grocery', urdu: 'کریانہ اسٹور', badge: 'Most Popular' },
    { name: 'Stationery & Books', urdu: 'اسٹیشنری', badge: 'Copy + Box' },
    { name: 'Wholesale Distributors', urdu: 'ہول سیل', badge: 'Peti + Piece' },
    { name: 'Dairy, Eggs & Bakery', urdu: 'ڈیری اور انڈے', badge: 'Daily Rates' },
    { name: 'General & Utility', urdu: 'جنرل اسٹور', badge: '80mm Slips' },
    { name: 'Hardware & Paint', urdu: 'ہارڈویئر', badge: 'Udhaar Khata' },
    { name: 'Medical & Pharmacy', urdu: 'میڈیکل اسٹور', badge: 'Batch & Pack' },
  ];

  readonly whyUsCards = [
    {
      num: '01',
      title: 'Zero Paper Khata Mistakes',
      desc: 'Every walk-in cash slip and customer udhaar entry is saved automatically with exact totals.',
    },
    {
      num: '02',
      title: 'Dual-Unit Piece & Peti Math',
      desc: 'One stock pool handles both single retail pieces and wholesale trays/petis without manual math.',
    },
    {
      num: '03',
      title: 'Owner-Blind Data Privacy',
      desc: 'Multi-tenant Row Level Security and client-side PII encryption keep your shop records strictly yours.',
    },
    {
      num: '04',
      title: 'Fast on Any Browser or Thermal Printer',
      desc: 'Print 58mm/80mm thermal receipts or share A4 PDF slips on WhatsApp in seconds.',
    },
  ];

  readonly paymentChannels: Array<{ name: 'Cash' | 'JazzCash' | 'Easypaisa' | 'Bank'; amount: string }> = [
    { name: 'Cash', amount: 'Rs. 28,400' },
    { name: 'JazzCash', amount: 'Rs. 9,850' },
    { name: 'Easypaisa', amount: 'Rs. 6,200' },
    { name: 'Bank', amount: 'Rs. 2,800' },
  ];

  readonly faqs = [
    {
      q: 'How does the 7-day free trial work?',
      a: 'Sign up in 2 minutes with no credit card required. You get full access to test POS slips, Piece & Peti inventory, and Udhaar ledgers for 7 days before choosing Basic (PKR 1,000/mo) or Pro.',
    },
    {
      q: 'How does Piece + Peti / Tray wholesale pricing work?',
      a: 'You store stock in base units (e.g. 150 eggs). On the POS screen, tap Piece (Rs. 30) or Tray of 30 (Rs. 850) — stock deducts automatically from the same pool.',
    },
    {
      q: 'What happens when egg or oil prices change daily?',
      a: 'Updating today’s rate re-prices your remaining stock immediately, while yesterday’s saved slips and profit reports stay locked at the exact price they were sold.',
    },
    {
      q: 'If I start in English and upgrade to Urdu later, will my product names break?',
      a: 'Never. Kaarobar keeps your original product names intact and falls back to them automatically until you add Urdu names via the Bulk Urdu Setup tool.',
    },
  ];

  ngOnInit(): void {
    this.demoTimer = setInterval(() => {
      if (!this.demoPaused()) {
        this.demoStep.update((s) => ((s + 1) % 3) as 0 | 1 | 2);
      }
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.demoTimer) {
      clearInterval(this.demoTimer);
    }
  }

  setBilling(cycle: 'monthly' | 'yearly'): void {
    this.billingCycle.set(cycle);
  }

  setDemoStep(step: 0 | 1 | 2): void {
    this.demoStep.set(step);
  }

  toggleDemoPause(): void {
    this.demoPaused.update((p) => !p);
  }

  toggleFeatureUrdu(): void {
    this.featureUrduPreview.update((v) => !v);
  }

  setFeaturePayment(channel: 'Cash' | 'JazzCash' | 'Easypaisa' | 'Bank'): void {
    this.featurePaymentChannel.set(channel);
  }
}
