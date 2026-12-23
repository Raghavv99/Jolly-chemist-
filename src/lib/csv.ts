import Papa from 'papaparse';
import { AvailabilityStatus, MEDICINE_CATEGORIES, MedicineCategory } from '@/types/pharmacy';

export interface ParsedMedicineRow {
  brandName: string;
  genericName: string;
  category: MedicineCategory;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  availability: AvailabilityStatus;
  isDemo: boolean;
  notes: string;
}

export interface CsvParseResult {
  validRows: ParsedMedicineRow[];
  errors: string[];
}

const VALID_AVAILABILITY: AvailabilityStatus[] = [
  'in_stock',
  'low_stock',
  'out_of_stock',
  'pending_verification',
];

function normalizeCategory(raw: string): MedicineCategory {
  const lower = raw.trim().toLowerCase();
  const matched = MEDICINE_CATEGORIES.find((c) => c.toLowerCase() === lower);
  if (matched) return matched;
  if (lower.includes('cold') || lower.includes('flu')) return 'Cold & Flu';
  if (lower.includes('first') || lower.includes('aid')) return 'First Aid';
  if (lower.includes('personal') || lower.includes('skin')) return 'Personal Care';
  if (lower.includes('essential') || lower.includes('device')) return 'Healthcare Essentials';
  return 'General Medicines';
}

function normalizeAvailability(raw: string): AvailabilityStatus {
  const lower = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (VALID_AVAILABILITY.includes(lower as AvailabilityStatus)) {
    return lower as AvailabilityStatus;
  }
  if (lower === 'available' || lower === 'yes') return 'in_stock';
  if (lower === 'low') return 'low_stock';
  if (lower === 'unavailable' || lower === 'no' || lower === 'out') return 'out_of_stock';
  return 'pending_verification';
}

export function parseMedicineCsv(file: File, defaultIsDemo: boolean): Promise<CsvParseResult> {
  return new Promise((resolve) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const validRows: ParsedMedicineRow[] = [];
        const errors: string[] = [];

        if (results.data.length > 500) {
          resolve({
            validRows: [],
            errors: ['Upload limit is 500 rows per batch. Please split larger files.'],
          });
          return;
        }

        results.data.forEach((row, idx) => {
          const line = idx + 2;
          const brandName = (row.brandName || row.brand || row['Brand Name'] || '').trim().slice(0, 140);
          const genericName = (row.genericName || row.generic || row.salt || row['Generic Name'] || '').trim().slice(0, 200);
          const manufacturer = (row.manufacturer || row.Manufacturer || '').trim().slice(0, 140);
          const dosageForm = (row.dosageForm || row.form || row['Dosage Form'] || '').trim().slice(0, 80);
          const packSize = (row.packSize || row.pack || row['Pack Size'] || '').trim().slice(0, 60);
          const notes = (row.notes || row.Notes || '').trim().slice(0, 240);
          const categoryRaw = row.category || row.Category || 'General Medicines';
          const availabilityRaw = row.availability || row.status || row.Availability || 'pending_verification';
          const demoRaw = (row.isDemo || row.demo || '').trim().toLowerCase();
          const isDemo =
            demoRaw === 'true' || demoRaw === 'yes' || demoRaw === '1'
              ? true
              : demoRaw === 'false' || demoRaw === 'no' || demoRaw === '0'
                ? false
                : defaultIsDemo;

          if (!brandName || !genericName) {
            errors.push(`Row ${line}: Missing required brandName or genericName.`);
            return;
          }

          validRows.push({
            brandName,
            genericName,
            category: normalizeCategory(categoryRaw),
            manufacturer: manufacturer || 'Unspecified',
            dosageForm,
            packSize,
            availability: normalizeAvailability(availabilityRaw),
            isDemo,
            notes,
          });
        });

        resolve({ validRows, errors });
      },
      error: (err) => {
        resolve({ validRows: [], errors: [err.message || 'Unable to parse CSV file.'] });
      },
    });
  });
}

export function downloadSampleMedicineCsv(): void {
  const sample = [
    'brandName,genericName,category,manufacturer,dosageForm,packSize,availability,isDemo,notes',
    'Sample Brand A,Paracetamol 500 mg,General Medicines,Example Pharma,Tablet,Strip of 10,in_stock,false,Replace with verified store record',
    'Sample Brand B,Cetirizine 10 mg,Cold & Flu,Example Pharma,Tablet,Strip of 10,low_stock,false,',
  ].join('\n');

  const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'jolly-chemist-inventory-template.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
