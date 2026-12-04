export type BusinessUnitId =
  | 'ace'
  | 'fbi'
  | 'hci'
  | 'kli'
  | 'kls'
  | 'krisbow'
  | 'office_solutions'
  | 'tgi'
  | 'others';

export interface BusinessUnitOption {
  id: BusinessUnitId;
  label: string;
  column: 0 | 1 | 2;
  row: 0 | 1 | 2;
}

export type SignatureMode = 'draw' | 'upload' | 'type';

export type TypedSignatureStyle = 'elegant' | 'natural';

export type InkColor = '#0f172a' | '#1d4ed8';

export interface SignatureData {
  mode: SignatureMode;
  drawDataUrl: string;
  uploadDataUrl: string;
  typedText: string;
  typedStyle: TypedSignatureStyle;
  inkColor: InkColor;
}

export interface StatementFormData {
  id: string;
  documentCode: string;
  selectedUnits: BusinessUnitId[];
  otherUnitName: string;
  nik: string;
  nama: string;
  alamat: string;
  jabatan: string;
  namaSiteBu: string;
  isiPernyataan: string;
  kalimatPenutup: string;
  showDatePlace: boolean;
  tempat: string;
  tanggal: string; // YYYY-MM-DD
  showMateraiBox: boolean;
  namaTandaTanganCustom: string;
  signature: SignatureData;
  updatedAt: string;
}

export interface ArchivedStatement extends StatementFormData {
  savedAt: string;
  archiveTitle: string;
}

export interface StatementTemplate {
  id: string;
  title: string;
  category: string;
  summary: string;
  suggestedUnit?: BusinessUnitId;
  isiPernyataan: string;
}
