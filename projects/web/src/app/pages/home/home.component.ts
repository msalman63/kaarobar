import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrnAccordionImports } from '@spartan-ng/brain/accordion';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, BrnAccordionImports],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  readonly billingCycle = signal<'monthly' | 'yearly'>('monthly');
  readonly previewUnit = signal<'piece' | 'pack'>('pack');
  readonly activeIndustry = signal<number>(0);

  readonly industries = [
    { name: 'Karyana Stores', bg: 'bg-emerald-100 text-[#0B4F4D]' },
    { name: 'Stationery & Books', bg: 'bg-sky-100 text-sky-700' },
    { name: 'Wholesale Distributors', bg: 'bg-violet-100 text-violet-700' },
    { name: 'General & Utility', bg: 'bg-amber-100 text-amber-700' },
    { name: 'Dairy & Eggs', bg: 'bg-[#C9F74C]/40 text-[#0B4F4D]' },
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

  setBilling(cycle: 'monthly' | 'yearly'): void {
    this.billingCycle.set(cycle);
  }

  setPreviewUnit(unit: 'piece' | 'pack'): void {
    this.previewUnit.set(unit);
  }

  setIndustry(index: number): void {
    this.activeIndustry.set(index);
  }
}
