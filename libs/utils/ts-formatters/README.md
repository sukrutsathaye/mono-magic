# `@mono-magic/utils-ts-formatters` (`libs/utils/ts-formatters`)

> Pure, stateless, zero-dependency TypeScript formatting and conversion utilities for currency and tax, dates, durations and countdowns, and fiber-crafting / apparel sizing. Locale-aware formatting delegates to the built-in `Intl` APIs.

- **npm Package**: `@mono-magic/utils-ts-formatters` (private workspace package, ESM, zero runtime dependencies)
- **Nx Project**: `utils-ts-formatters`
- **Tags**: `scope:utils`, `type:util`, `lang:ts`
- **Domain Boundary**: Pure, deterministic functions only (`scope:utils`). Must never import from `libs/ui/*`, `libs/data-access/*`, `libs/features/*`, read the system clock implicitly (countdowns take an explicit `nowEpochMs`), or perform I/O.
- **Coverage minimum**: `>= 90%` across lines, statements, functions, and branches.

## Official Documentation & References

| Topic / Standard | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **`Intl.NumberFormat`** | [MDN: Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) | Locale-aware currency formatting in `formatCurrency` |
| **`Intl.DateTimeFormat`** | [MDN: Intl.DateTimeFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat) | Locale and time-zone aware `formatDate` |
| **ISO 4217 Currency Codes** | [ISO 4217](https://www.iso.org/iso-4217-currency-codes.html) | Validation of three-letter currency codes |
| **Banker's Rounding** | [Wikipedia: Round half to even](https://en.wikipedia.org/wiki/Rounding#Rounding_half_to_even) | `half-even` mode in `roundCurrency` / `calculateTax` |
| **Craft Yarn Council Weight System** | [CYC Standard Yarn Weight System](https://www.craftyarncouncil.com/standards/yarn-weight-system) | `YarnWeightInfo` categories `0` (Lace) to `7` (Jumbo), gauges, needle and hook sizes |
| **Knitting Gauge** | [CYC Knitting Gauge](https://www.craftyarncouncil.com/standards/knitting-gauge) | Stitches and rows per 10 cm used by `calculateGaugeDimensions` |
| **Vitest** | [Vitest Coverage](https://vitest.dev/guide/coverage) | Unit tests with V8 coverage thresholds |

## Public API

| Module | Symbol | Kind | Description |
| :--- | :--- | :--- | :--- |
| `currency` | `RoundingMode` | `type` | `half-up` \| `half-even` (banker's rounding) |
| `currency` | `TaxCalculationOptions`, `TaxBreakdown` | `interface` | Tax options (`inclusive`, `decimals`, `roundingMode`) and frozen `{ subtotal, taxAmount, total, taxRate, inclusive }` result |
| `currency` | `roundCurrency` | `function` | Deterministic decimal rounding (`0`-`10` digits) without floating-point drift |
| `currency` | `formatCurrency` | `function` | Formats an amount as an ISO 4217 currency string for a locale |
| `currency` | `calculateTax` | `function` | Computes a tax-exclusive or tax-inclusive breakdown |
| `datetime` | `DateInput` | `type` | `Date` \| epoch ms `number` \| ISO `string` |
| `datetime` | `DurationFormatOptions`, `CountdownOptions`, `CountdownResult` | `interface` | Duration style (`compact` / `long`, `includeSeconds`), countdown options, and countdown breakdown |
| `datetime` | `formatDate` | `function` | `Intl.DateTimeFormat` wrapper accepting any `DateInput` |
| `datetime` | `formatDuration` | `function` | Formats seconds as `1h 23m 45s` or `1 hour, 23 minutes, 45 seconds` |
| `datetime` | `formatCountdown` | `function` | Pure countdown from explicit target and now epochs (`1d 01:00:00`) |
| `crafting` | `YarnWeightCategory`, `NumericRange`, `YarnWeightInfo` | `type` / `interface` | CYC yarn weight category `0`-`7` and its reference specifications |
| `crafting` | `LengthUnit`, `GaugeDimensions` | `type` / `interface` | `mm` \| `cm` \| `m` \| `in` \| `ft` \| `yd`, and finished fabric size in cm and inches |
| `crafting` | `ClothingSizeSystem`, `ClothingCategory`, `ClothingSizeValue` | `type` | `US` \| `UK` \| `EU` \| `JP` \| `INTL`, `womens` \| `mens` \| `unisex`, and size label or number |
| `crafting` | `getYarnWeightInfo`, `convertYarnWeight` | `function` | Look up CYC specs by category number, or by name / alias (e.g. `Worsted`) |
| `crafting` | `metersToYards`, `yardsToMeters`, `convertLength` | `function` | Yardage and general length conversions |
| `crafting` | `stitchesPerInchToCm`, `stitchesPerCmToInch` | `function` | Gauge unit conversions |
| `crafting` | `calculateGaugeDimensions` | `function` | Finished width and height from stitch / row counts and a per-10 cm swatch gauge |
| `crafting` | `convertClothingSize` | `function` | Converts apparel sizes between international systems |

## Usage Examples

### 1. Currency & Tax (`currency.ts`)

```ts
import { formatCurrency, calculateTax, roundCurrency } from '@mono-magic/utils-ts-formatters';

formatCurrency(1234.5, 'USD', 'en-US'); // "$1,234.50"
calculateTax(100, 0.0825);
// { subtotal: 100, taxAmount: 8.25, total: 108.25, taxRate: 0.0825, inclusive: false }
calculateTax(110, 0.1, { inclusive: true });
// { subtotal: 100, taxAmount: 10, total: 110, taxRate: 0.1, inclusive: true }
roundCurrency(1.005, 2, 'half-up'); // 1.01
```

### 2. Date, Duration & Countdown (`datetime.ts`)

```ts
import { formatDate, formatDuration, formatCountdown } from '@mono-magic/utils-ts-formatters';

formatDate('2026-01-15T00:00:00Z', 'en-US', { dateStyle: 'medium', timeZone: 'UTC' });
formatDuration(5025); // "1h 23m 45s"
formatDuration(5025, { style: 'long' }); // "1 hour, 23 minutes, 45 seconds"
formatCountdown(1_700_090_000_000, 1_700_000_000_000);
// { totalMs: 90000000, days: 1, hours: 1, minutes: 0, seconds: 0, isExpired: false, formatted: "1d 01:00:00" }
```

### 3. Crafting & Apparel Sizing (`crafting.ts`)

```ts
import {
  getYarnWeightInfo,
  convertYarnWeight,
  metersToYards,
  yardsToMeters,
  convertLength,
  stitchesPerInchToCm,
  stitchesPerCmToInch,
  calculateGaugeDimensions,
  convertClothingSize,
} from '@mono-magic/utils-ts-formatters';

getYarnWeightInfo(4).name; // "Medium"
convertYarnWeight('Worsted').category; // 4
metersToYards(91.44); // 100
convertLength(12, 'in', 'ft'); // 1
calculateGaugeDimensions(100, 140, 20, 28);
// { widthCm: 50, heightCm: 50, widthInches: 19.685..., heightInches: 19.685... }
convertClothingSize(8, 'US', 'UK', 'womens'); // "12"
```

### 4. Error Handling

Every function validates its inputs and throws a `RangeError` (or `TypeError` for unparseable date inputs) instead of returning `NaN` or a malformed string:

```ts
import { formatCurrency } from '@mono-magic/utils-ts-formatters';

try {
  formatCurrency(10, 'DOLLARS');
} catch (error) {
  if (error instanceof RangeError) {
    // invalid ISO 4217 code, non-finite amount, out-of-range decimals, ...
  }
}
```

## Nx Targets

```bash
pnpm nx lint utils-ts-formatters
pnpm nx typecheck utils-ts-formatters
pnpm nx test utils-ts-formatters --coverage
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `utils-ts-formatters` | Vitest V8 (`@vitest/coverage-v8`) | **100.0%** | **100.0%** | **100.0%** | **100.0%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
