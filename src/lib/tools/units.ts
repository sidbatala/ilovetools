import type { ToolDef } from "../types";

export const unitTools: ToolDef[] = [
  {
    id: "length-converter", name: "Length Converter", icon: "ruler", pop: 13, impl: "unit:length",
    desc: "Convert meters, kilometers, miles, feet, inches and more.",
    kw: "meters to feet,km to miles,inches to cm,distance converter,yards",
    what: "Length Converter changes a distance from one unit to another, covering metric units (mm, cm, m, km) and imperial units (inch, foot, yard, mile) plus nautical miles. It uses exact definitions such as 1 inch = 25.4 mm.",
    steps: ["Enter a value.", "Choose the unit you are converting from and the unit you want.", "Read the result and the table of all other length units."],
    faqs: [
      ["How many feet are in a meter?", "One meter is approximately 3.28084 feet."],
      ["How many kilometers are in a mile?", "One international mile is exactly 1.609344 kilometers."],
      ["Which inch is used?", "The international inch, defined as exactly 25.4 millimeters."],
    ],
  },
  {
    id: "weight-converter", name: "Weight & Mass Converter", icon: "weight", impl: "unit:weight",
    desc: "Convert kilograms, grams, pounds, ounces, stones and tonnes.",
    kw: "kg to lbs,pounds to kg,ounces to grams,mass converter,stone",
    what: "Weight & Mass Converter translates between metric and imperial mass units. Technically these are units of mass, but they are commonly called weight in everyday use.",
    steps: ["Enter a value.", "Select the from and to units.", "Read the result and the full conversion table."],
    faqs: [
      ["How many pounds are in a kilogram?", "One kilogram is about 2.20462 pounds."],
      ["How many ounces are in a pound?", "There are 16 avoirdupois ounces in a pound."],
      ["Is a tonne the same as a ton?", "A metric tonne is 1,000 kg. The US short ton is 2,000 lb and the UK long ton is 2,240 lb; this tool uses the metric tonne."],
    ],
  },
  {
    id: "temperature-converter", name: "Temperature Converter", icon: "thermometer", pop: 14, impl: "unit:temperature",
    desc: "Convert between Celsius, Fahrenheit and Kelvin.",
    kw: "celsius to fahrenheit,fahrenheit to celsius,kelvin,degrees,c to f",
    what: "Temperature Converter converts between Celsius, Fahrenheit and Kelvin using the standard formulas: °F = °C × 9/5 + 32 and K = °C + 273.15.",
    steps: ["Enter a temperature.", "Pick the from and to scales.", "Read the result and the other scales."],
    faqs: [
      ["How do I convert Celsius to Fahrenheit?", "Multiply by 9/5 (1.8) and add 32. For example, 25 °C = 77 °F."],
      ["What is absolute zero?", "Absolute zero is 0 K, which equals −273.15 °C or −459.67 °F. The tool rejects values below it."],
      ["At what temperature are Celsius and Fahrenheit equal?", "At −40 degrees both scales show the same number."],
    ],
  },
  {
    id: "area-converter", name: "Area Converter", icon: "square", impl: "unit:area",
    desc: "Convert square meters, square feet, acres, hectares and more.",
    kw: "sq ft to sq m,acres to hectares,land area,square kilometers,square miles",
    what: "Area Converter translates between metric and imperial area units, including square meters, hectares, acres, square feet, square yards and square miles. It's useful for property, farming and building plans.",
    steps: ["Enter an area.", "Select the from and to units.", "Read the result and the full table."],
    faqs: [
      ["How many square feet are in a square meter?", "One square meter is approximately 10.7639 square feet."],
      ["How big is an acre?", "One acre is 4,046.8564224 square meters, about 43,560 square feet."],
      ["What is a hectare?", "A hectare is 10,000 square meters, roughly 2.471 acres."],
    ],
  },
  {
    id: "volume-converter", name: "Volume Converter", icon: "flask", impl: "unit:volume",
    desc: "Convert liters, milliliters, gallons, cups, quarts and cubic meters.",
    kw: "liters to gallons,ml to cups,cooking measurements,fluid ounces,capacity",
    what: "Volume Converter converts between metric volumes and US customary units such as gallons, quarts, pints, cups and fluid ounces. It's handy for cooking, fuel and containers.",
    steps: ["Enter a volume.", "Choose the from and to units.", "Read the result and the table of other units."],
    faqs: [
      ["Are the gallons US or UK?", "This tool uses US liquid gallons (3.785411784 liters). Imperial gallons are larger, at 4.54609 liters."],
      ["How many milliliters are in a cup?", "A US cup is 236.588 ml."],
      ["How many liters are in a cubic meter?", "There are exactly 1,000 liters in a cubic meter."],
    ],
  },
  {
    id: "speed-converter", name: "Speed Converter", icon: "gauge", impl: "unit:speed",
    desc: "Convert km/h, mph, m/s, knots and feet per second.",
    kw: "kmh to mph,knots,velocity,meters per second,speed limits",
    what: "Speed Converter changes velocity between km/h, mph, m/s, knots and ft/s. Typical uses include travel, sport, aviation and physics.",
    steps: ["Enter a speed.", "Pick the from and to units.", "Read the result and the table."],
    faqs: [
      ["How do I convert km/h to mph?", "Divide km/h by 1.609344. For example, 100 km/h ≈ 62.14 mph."],
      ["What is a knot?", "One knot is one nautical mile per hour, exactly 1.852 km/h."],
      ["How fast is the speed of sound?", "About 343 m/s (1,235 km/h) in air at 20 °C; it varies with temperature."],
    ],
  },
  {
    id: "time-converter", name: "Time Converter", icon: "timer", impl: "unit:time",
    desc: "Convert seconds, minutes, hours, days, weeks, months and years.",
    kw: "hours to minutes,days to hours,seconds,duration converter,weeks",
    what: "Time Converter converts durations between milliseconds, seconds, minutes, hours, days, weeks, months and years. Months and years use averages (30.4375 and 365.25 days).",
    steps: ["Enter a duration.", "Select the from and to units.", "Read the result and the table."],
    faqs: [
      ["How many seconds are in a day?", "There are 86,400 seconds in a day."],
      ["How long is a month in this converter?", "An average month of 30.4375 days (a year of 365.25 days divided by 12)."],
      ["Does it account for leap seconds?", "No. Conversions use fixed ratios."],
    ],
  },
  {
    id: "data-storage-converter", name: "Data Storage Converter", icon: "database", impl: "unit:data",
    desc: "Convert bits, bytes, KB, MB, GB, TB and binary KiB, MiB, GiB units.",
    kw: "mb to gb,bytes,kilobytes,megabytes,kib mib gib,file size converter",
    what: "Data Storage Converter converts digital sizes between bits, bytes and both decimal (KB, MB, GB, TB = powers of 1000) and binary (KiB, MiB, GiB, TiB = powers of 1024) units.",
    steps: ["Enter a size.", "Select the from and to units.", "Read the result and the full table."],
    faqs: [
      ["Why is a 500 GB drive shown as less in Windows?", "Drive makers use decimal GB (10^9 bytes) while Windows displays binary units (GiB, 2^30 bytes)."],
      ["How many MB are in a GB?", "1 GB = 1,000 MB in decimal units; 1 GiB = 1,024 MiB in binary units."],
      ["How many bits are in a byte?", "A byte contains 8 bits."],
    ],
  },
  {
    id: "pressure-converter", name: "Pressure Converter", icon: "gauge", impl: "unit:pressure",
    desc: "Convert pascal, bar, psi, atmosphere, torr and mmHg.",
    kw: "psi to bar,kpa,atm,tire pressure,mmhg,torr",
    what: "Pressure Converter translates between pascals, kilopascals, bar, PSI, standard atmospheres, torr and millimeters of mercury, common in engineering, weather, medicine and tire care.",
    steps: ["Enter a pressure.", "Choose the from and to units.", "Read the result and table."],
    faqs: [
      ["How many psi are in a bar?", "One bar is approximately 14.5038 psi."],
      ["What is standard atmospheric pressure?", "1 atm equals 101,325 pascals, or about 14.696 psi."],
      ["Is mmHg the same as torr?", "They're nearly identical; 1 torr is defined as 1/760 of an atmosphere and 1 mmHg is about 133.322 Pa."],
    ],
  },
];
