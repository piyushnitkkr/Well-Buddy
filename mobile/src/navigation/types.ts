// Shared navigation param types for the Scanner stack.
// Extracted to avoid circular imports between ScannerNavigator ↔ ScanConfirmScreen.
import { ParsedMedicine } from '../utils/prescriptionParser';

export type ScannerStackParamList = {
  Scanner: undefined;
  ScanConfirm: {
    rawText: string;
    parsedMedicines: ParsedMedicine[];
    source: 'camera' | 'gallery';
  };
};
