// The same demo-title list scripts/scrape-targeted.ts guarantees coverage
// for, split by script so "Popular in Oman" can offer an Arabic/English
// tab. Kept as a separate literal list here (same convention already used
// independently across scrape-targeted.ts/trim-thawaqa.ts/audit-targeted.ts)
// rather than importing the scraper's copy, so the site doesn't depend on
// scripts/ at runtime.
export const DEMO_TITLES_AR: string[] = [
  "العادات الذرية", "الليالي البيضاء", "الدرب الذي بيننا", "كل أزرق السماء",
  "ديوان مجنون ليلى", "البكور", "قوانين الطبيعة البشرية", "سحر التفكير الكبير",
  "الداء والدواء", "رحلة عقل", "شجرتي شجرة البرتقال الرائعة", "يأت بخلق جديد",
  "دلشاد", "البعث", "تغريبة القافر", "عالم صوفي", "يوم في حياة عابد سلامة",
  "معادلة الحب", "لماذا أنا متعب", "لصوص النجاح العشرة", "الأب الغني والأب الفقير",
  "فن اللامبالاة", "قواعد العشق الأربعون", "أرض زيكولا", "ساق البامبو", "سيدات القمر",
];

export const DEMO_TITLES_EN: string[] = [
  "Thinking, Fast and Slow", "The Psychology of Money", "Think and Grow Rich",
  "God Emperor of Dune", "A Mind for Numbers", "The Body Keeps the Score", "Milkman",
  "How to Win Friends and Influence People", "Wuthering Heights", "Great Expectations",
  "Atomic Habits", "The Alchemist", "Rich Dad Poor Dad", "Ikigai", "1984", "It Ends with Us",
];
