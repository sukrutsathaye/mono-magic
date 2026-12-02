# `rs-design-tokens` (`libs/utils/rs-design-tokens`)

> Pure, zero-dependency Rust library and CLI for perceptual color space conversions (`sRGB <-> HSL`, `sRGB <-> OKLCH`), WCAG 2.1 contrast auditing, and deterministic design token emission to CSS custom properties, TypeScript, and Flutter/Dart `ThemeExtension`.

- **Crate Name**: `rs-design-tokens` (library `rs_design_tokens` + binary `rs-design-tokens`, Rust 2021, zero external dependencies)
- **Nx Project**: `rs-utils-design-tokens`
- **Tags**: `scope:utils`, `type:util`, `lang:rust`
- **Domain Boundary**: Pure color math, accessibility auditing, and deterministic token codegen (`scope:utils`). Must never depend on `libs/ui/*`, `libs/data-access/*`, `libs/features/*`, or perform network I/O.

## Architecture & FFI Readiness

Core color and WCAG report types (`Srgb`, `Hsl`, `Oklch`, `WcagLevel`, `ContrastReport`) are marked `#[repr(C)]` with `#[derive(Debug, Clone, Copy, PartialEq)]` for deterministic C-ABI layout across FFI, Python (`PyO3`), Flutter (`flutter_rust_bridge`), and WebAssembly (`wasm-bindgen`). Token collections use `BTreeMap` for deterministic lexicographical emission.

## Official Documentation & Algorithms

| Topic / Algorithm | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Rust Language & Cargo** | [Rust Documentation](https://doc.rust-lang.org/std/) | Zero-dependency Rust 2021 crate + CLI with runnable `rustdoc` `# Examples` doc-tests |
| **WCAG 2.1 Relative Luminance & Contrast** | [W3C WCAG 2.1 — Relative Luminance](https://www.w3.org/TR/WCAG21/#dfn-relative-luminance) | Contrast ratio `(L1 + 0.05) / (L2 + 0.05)`, updated `0.04045` linearization threshold, AA/AAA thresholds (`3.0`, `4.5`, `7.0`) |
| **OKLCH / OKLab Color Space** | [Björn Ottosson — A Perceptual Color Space for Image Processing](https://bottosson.github.io/posts/oklab/) | Perceptually uniform `sRGB <-> OKLCH` round-trip conversions |
| **IEC 61966-2-1 sRGB Transfer Function** | [CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/#rgb-to-hsl) | Gamma linearization (`srgb_channel_to_linear`, `linear_channel_to_srgb`) and `sRGB <-> HSL` conversions |
| **Rust `#[repr(C)]` FFI Layout** | [The Rustonomicon — `repr(C)`](https://doc.rust-lang.org/nomicon/other-reprs.html#reprc) | C-ABI layout for `Srgb`, `Hsl`, `Oklch`, `WcagLevel`, and `ContrastReport` |

## Public API

| Symbol | Module | Kind | Description |
| :--- | :--- | :--- | :--- |
| `SRGB_LINEAR_THRESHOLD` / `LINEAR_SRGB_GAMMA_THRESHOLD` | `color` | `const f64` | IEC 61966-2-1 / WCAG 2.1 sRGB transfer thresholds (`0.04045` / `0.0031308`) |
| `ColorError` | `color` | `enum` | Hex parsing errors (`InvalidHexFormat`, `InvalidHexDigit`) |
| `Srgb` | `color` | `struct` (`#[repr(C)]`) | 8-bit RGBA color (`new`, `rgb`, `from_hex`, `to_hex`, `to_hex_rgba`, `to_css_hex`, `to_argb_u32`, `to_hsl`, `from_hsl`, `to_oklch`, `from_oklch`) |
| `Hsl` / `Oklch` | `color` | `struct` (`#[repr(C)]`) | Cylindrical HSL and perceptual OKLCH color representations |
| `srgb_channel_to_linear` / `linear_channel_to_srgb` | `color` | `fn` | Gamma-encoded sRGB to/from linear-light channel conversion |
| `WCAG_AA_LARGE_MIN` / `WCAG_AA_NORMAL_MIN` / `WCAG_AAA_NORMAL_MIN` | `wcag` | `const f64` | WCAG 2.1 contrast thresholds (`3.0`, `4.5`, `7.0`) |
| `WcagLevel` | `wcag` | `enum` (`#[repr(C)]`) | Highest conformance tier (`Fail`, `AaLarge`, `Aa`, `Aaa`) |
| `ContrastReport` | `wcag` | `struct` (`#[repr(C)]`) | Full contrast audit report (`foreground`, `background`, `ratio`, `level`, `aa_normal`, `aa_large`, `aaa_normal`, `aaa_large`) |
| `relative_luminance` / `contrast_ratio` | `wcag` | `fn` | WCAG 2.1 relative luminance `[0.0, 1.0]` and symmetric contrast ratio `[1.0, 21.0]` |
| `meets_aa` / `meets_aaa` / `evaluate_contrast` | `wcag` | `fn` | Conformance predicates and full `ContrastReport` evaluator |
| `TokenSet` | `emit` | `struct` | Deterministically sorted (`BTreeMap`) color, spacing, and radius tokens (`new`, `with_color`, `with_spacing`, `with_radius`) |
| `to_kebab_case` / `to_camel_case` / `to_pascal_case` | `emit` | `fn` | Identifier-safe case converters (digit-leading keys prefixed with `token`/`Token`) |
| `emit_css` / `emit_ts` / `emit_dart` | `emit` | `fn` | Deterministic CSS `:root`, TypeScript `as const`, and Flutter `ThemeExtension` emitters |
| `cli::run_cli` | `cli` | `fn` | Parses CLI arguments for `contrast` and `emit` subcommands |

## Usage Examples

### CLI Usage

```bash
# Audit WCAG 2.1 contrast between foreground and background hex colors
cargo run --package rs-design-tokens -- contrast --fg "#1976d2" --bg "#ffffff"

# Emit CSS custom properties
cargo run --package rs-design-tokens -- emit \
  --format css \
  --name mono-magic \
  --color primary=#1976d2 \
  --spacing md=16 \
  --radius card=12

# Emit TypeScript (`--format ts`) or Flutter/Dart ThemeExtension (`--format dart`)
cargo run --package rs-design-tokens -- emit \
  --format dart \
  --name mono-magic \
  --color primary=#1976d2 \
  --spacing md=16 \
  --radius card=12
```

### Library Usage

```rust
use rs_design_tokens::{emit_css, evaluate_contrast, Srgb, TokenSet, WcagLevel};

let fg = Srgb::from_hex("#111111").unwrap();
let bg = Srgb::from_hex("#ffffff").unwrap();

// Exact OKLCH round-trip conversion
let oklch = fg.to_oklch();
assert_eq!(Srgb::from_oklch(oklch), fg);

// WCAG 2.1 contrast auditing (uses updated 0.04045 linearization threshold)
let report = evaluate_contrast(fg, bg);
assert_eq!(report.level, WcagLevel::Aaa);

// Deterministic CSS / TypeScript / Flutter emission
let tokens = TokenSet::new("mono-magic")
    .with_color("foreground", fg)
    .with_color("background", bg)
    .with_spacing("md", 16.0)
    .with_radius("sm", 4.0);
let css = emit_css(&tokens);
assert!(css.contains("--color-foreground: #111111;"));
```

## Nx Targets

```bash
pnpm nx lint rs-utils-design-tokens   # cargo fmt --check && cargo clippy --all-targets -- -D warnings
pnpm nx test rs-utils-design-tokens   # cargo test (unit tests + doc-tests)
pnpm nx build rs-utils-design-tokens  # cargo build --release
cargo test --doc --manifest-path libs/utils/rs-design-tokens/Cargo.toml
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rs-utils-design-tokens` | Cargo Test (`cargo test` + doc-tests) | **90.0%** | **90.0%** | **90.0%** | **90.0%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
