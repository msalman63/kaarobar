import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-coming-soon',
  standalone: true,
  template: `
    <div class="mx-auto max-w-2xl rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <span class="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">Vertical Slice 2</span>
      <h2 class="mt-3 text-xl font-extrabold text-slate-900">{{ title }}</h2>
      <p class="mt-2 text-sm text-slate-500">
        Database tables and RLS for this module are already live in Supabase. Ready to build the UI next!
      </p>
    </div>
  `,
})
export class ComingSoonComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = (this.route.snapshot.data['title'] as string) || 'Module';
}
