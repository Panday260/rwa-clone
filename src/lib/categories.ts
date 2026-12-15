export interface Batch {
  id?: string;
  batch_id?: string;
  batch_name?: string;
  course_name?: string;
  thumbnail?: string;
  course_thumbnail?: string;
  price?: string | number;
  priceLabel?: string;
  isFree?: boolean;
  isEnrolled?: boolean;
  access?: string;
  validityLabel?: string;
  summary?: string;
  tags?: string[];
}

export const CATEGORIES = [
  { id: "all", label: "All", icon: "📦" },
  { id: "enrolled", label: "My Batches", icon: "⭐" },
  { id: "free", label: "Free", icon: "🎁" },
  { id: "ssc", label: "SSC", icon: "🏛️" },
  { id: "police", label: "Police", icon: "👮" },
  { id: "railway", label: "Railway", icon: "🚂" },
  { id: "teaching", label: "Teaching", icon: "📚" },
  { id: "defence", label: "Defence", icon: "🛡️" },
  { id: "airforce", label: "Airforce", icon: "✈️" },
  { id: "nda_cds", label: "NDA/CDS", icon: "🎖️" },
  { id: "school", label: "School", icon: "🏫" },
  { id: "entrance", label: "Entrance", icon: "🎓" },
  { id: "other", label: "Other", icon: "💡" },
];

export function classifyBatch(batch: Batch): string {
  const text = `${batch.course_name || batch.batch_name || ""} ${(batch.tags || []).join(" ")}`.toLowerCase();

  if (/airforce|air force|agniveer vayu|x group|y group/.test(text)) return "airforce";
  if (/\bnda\b|\bcds\b|\bafcat\b|\bssb\b|officer batch/.test(text)) return "nda_cds";
  if (/\bcapf\b|\bbsf\b|\bcrpf\b|\bcisf\b|अग्निवीर|agniveer|army|navy|defence|sainik/.test(text)) return "defence";
  if (/police|constable|daroga|\bsi\b|\buppbpb\b|delhi police|rpf/.test(text)) return "police";
  if (/railway|rrb|ntpc|group d|alp|technician/.test(text)) return "railway";
  if (/ssc|cgl|chsl|mts|gd|cpo|steno/.test(text)) return "ssc";
  if (/tet|ctet|uptet|super tet|tgt|pgt|teaching|prt|dsssb|kvs|nvs|shikshak|शिक्षक/.test(text)) return "teaching";
  if (/pcb|10th|11th|12th|9th|cbse|up board|bihar board|toppers batch/.test(text)) return "school";
  if (/neet|jee|iit|cuet|polytechnic|entrance|b\.ed|bed/.test(text)) return "entrance";
  return "other";
}
