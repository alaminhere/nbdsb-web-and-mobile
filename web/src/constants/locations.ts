export const DISTRICTS_BY_DIVISION = {
  dhaka: [
    "dhaka",
    "gazipur",
    "narayanganj",
    "tangail",
    "faridpur",
    "manikganj",
    "madaripur",
    "munshiganj",
    "shariatpur",
    "kishoreganj",
    "narsingdi",
    "gopalganj",
    "rajbari",
  ],

  chattogram: [
    "chattogram",
    "cox's bazar",
    "bandarban",
    "rangamati",
    "khagrachhari",
    "feni",
    "noakhali",
    "cumilla",
    "brahmanbaria",
    "chandpur",
    "lakshmipur",
  ],

  rajshahi: [
    "rajshahi",
    "bogura",
    "natore",
    "naogaon",
    "joypurhat",
    "pabna",
    "sirajganj",
    "chapai nawabganj",
  ],

  khulna: [
    "khulna",
    "bagerhat",
    "chuadanga",
    "jashore",
    "jhenaidah",
    "kushtia",
    "magura",
    "meherpur",
    "narail",
    "satkhira",
  ],

  barishal: [
    "barishal",
    "barguna",
    "bhola",
    "jhalokati",
    "patuakhali",
    "pirojpur",
  ],

  sylhet: ["sylhet", "habiganj", "moulvibazar", "sunamganj"],

  rangpur: [
    "rangpur",
    "dinajpur",
    "kurigram",
    "lalmonirhat",
    "nilphamari",
    "panchagarh",
    "thakurgaon",
    "gaibandha",
  ],

  mymensingh: ["mymensingh", "jamalpur", "netrokona", "sherpur"],
} as const;

export type Division = keyof typeof DISTRICTS_BY_DIVISION;
export type District = (typeof DISTRICTS_BY_DIVISION)[Division][number];
export const Division = Object.keys(DISTRICTS_BY_DIVISION) as Division[];

export const isValidDistrict = (
  division: string,
  district: string,
): boolean => {
  if (!Division.includes(division as Division)) return false;

  const districts: readonly District[] =
    DISTRICTS_BY_DIVISION[division as Division];

  return districts.includes(district as District);
};

export const divisionByDistrict = (selectedDivision: Division | null) => {
  if (!selectedDivision) return [];
  const key = selectedDivision.toLowerCase() as Division;
  return DISTRICTS_BY_DIVISION[key] ?? [];
};
