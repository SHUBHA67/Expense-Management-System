import { ChartConfiguration } from 'chart.js/auto';
import { CategoryTotal, MonthlySummary } from '../core/models';

/** Doughnut colours; repeats if there are more categories than colours. */
export const CATEGORY_COLORS = [
  '#4635b1', '#b771e5', '#a8e890', '#f2dc4e', '#e46b78', '#299d68', '#8b7fe0', '#dcb4f4',
];
export const categoryColor = (index: number) => CATEGORY_COLORS[index % CATEGORY_COLORS.length];

export function categoryChart(rows: CategoryTotal[], showLegend = true): ChartConfiguration<'doughnut'> {
  return {
    type: 'doughnut',
    data: {
      labels: rows.map((r) => r.categoryName),
      datasets: [{ data: rows.map((r) => r.total), backgroundColor: rows.map((_, i) => categoryColor(i)) }],
    },
    options: { cutout: '68%', plugins: { legend: { display: showLegend } } },
  };
}

export function incomeExpenseChart(rows: MonthlySummary[]): ChartConfiguration {
  return {
    type: 'bar',
    data: {
      labels: rows.map((r) => monthLabel(r.month)),
      datasets: [
        { label: 'Income', data: rows.map((r) => r.income), backgroundColor: '#4635b1', borderRadius: 6 },
        { label: 'Expense', data: rows.map((r) => r.expense), backgroundColor: '#b771e5', borderRadius: 6 },
      ],
    },
    options: { scales: { x: { grid: { display: false } }, y: { grid: { color: '#eae7f2' } } } },
  };
}

/** "2026-12" becomes "Dec 26". */
function monthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  return new Date(year, m - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}
