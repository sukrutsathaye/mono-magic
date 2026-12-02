# `rs-pose-math` (`libs/utils/rs-pose-math`)

> Pure, stateless, zero-dependency Rust math library for 2D/3D pose geometry, landmark normalization, cosine similarity template matching, confidence filtering, and temporal smoothing (`EmaFilter`, `OneEuroFilter`, `PoseSmoother`).

- **Crate Name**: `rs-pose-math` (Rust 2021, zero external dependencies)
- **Nx Project**: `rs-utils-pose-math`
- **Tags**: `scope:utils`, `type:util`, `lang:rust`
- **Domain Boundary**: Pure mathematical utilities only (`scope:utils`). Must never depend on `libs/ui/*`, `libs/data-access/*`, `libs/features/*`, or perform external I/O.

## Architecture & FFI Readiness

Core numeric and pose structs (`Vec2`, `Vec3`, `Landmark`) are marked `#[repr(C)]` with `#[derive(Debug, Clone, Copy, PartialEq)]` so they can be shared zero-copy across C-ABI FFI, Python (`PyO3`), Flutter (`flutter_rust_bridge`), and WebAssembly (`wasm-bindgen`). All fallible operations return explicit `Option<T>` or `Result<T, FilterError>` with zero `unwrap()`/`expect()` in library code.

## Official Documentation & Algorithms

| Topic / Algorithm | Reference | Why It Is Used Here |
| :--- | :--- | :--- |
| **Rust Language & Cargo** | [Rust Documentation](https://doc.rust-lang.org/std/) | Zero-dependency Rust 2021 library crate with runnable `rustdoc` `# Examples` doc-tests |
| **Rust `#[repr(C)]` FFI Layout** | [The Rustonomicon — `repr(C)`](https://doc.rust-lang.org/nomicon/other-reprs.html#reprc) | Deterministic C-ABI struct layout for `Vec2`, `Vec3`, and `Landmark` |
| **1€ (One Euro) Filter** | [Casiez, Roussel & Vogel (CHI 2012)](https://gery.casiez.net/1euro/) | Adaptive low-pass temporal filter minimizing jitter at low speed and lag at high speed |
| **Cosine Similarity** | [Cosine Similarity (Wikipedia)](https://en.wikipedia.org/wiki/Cosine_similarity) | Translation- and scale-invariant pose template matching across shared skeletal landmarks |
| **Exponential Moving Average** | [Exponential Smoothing (Wikipedia)](https://en.wikipedia.org/wiki/Exponential_smoothing) | Lightweight single-channel low-pass smoothing (`EmaFilter`) |

## Public API

| Symbol | Module | Kind | Description |
| :--- | :--- | :--- | :--- |
| `VECTOR_EPSILON` | `vector` | `const f64` | Degenerate norm threshold (`1e-12`) |
| `Vec2` | `vector` | `struct` (`#[repr(C)]`) | 2D Euclidean vector (`add`, `sub`, `scale`, `dot`, `norm`, `normalize`, `distance`, ops) |
| `Vec3` | `vector` | `struct` (`#[repr(C)]`) | 3D Euclidean vector (`xy`, `add`, `sub`, `scale`, `dot`, `cross`, `norm`, `normalize`, `distance`, ops) |
| `Landmark` | `pose` | `struct` (`#[repr(C)]`) | Tracked 3D skeletal landmark (`id`, `position`, `confidence`, `is_valid`) |
| `PoseFrame` | `pose` | `struct` | Timestamped collection of landmarks (`new`, `landmark_by_id`) |
| `filter_by_confidence` | `pose` | `fn` | Returns an immutable filtered `PoseFrame` retaining finite landmarks with `confidence >= min_confidence` |
| `joint_angle_2d_rad` / `joint_angle_2d_deg` | `angle` | `fn` | Interior 2D angle at vertex `b` in `[0, PI]` or `[0, 180]` |
| `joint_angle_3d_rad` / `joint_angle_3d_deg` | `angle` | `fn` | Interior 3D angle at vertex `b` in `[0, PI]` or `[0, 180]` |
| `landmark_angle_2d_deg` / `landmark_angle_3d_deg` | `angle` | `fn` | Confidence-gated 2D/3D joint angle across three `Landmark` references |
| `normalize_pose_frame` | `similarity` | `fn` | Produces a deterministic, centroid-centered, unit-L2 feature vector sorted by `Landmark::id` |
| `cosine_similarity` | `similarity` | `fn` | Cosine similarity in `[-1.0, 1.0]` between equal-length slices |
| `pose_cosine_similarity` | `similarity` | `fn` | Translation- and scale-invariant similarity across shared valid landmarks of two `PoseFrame`s |
| `FilterError` | `filter` | `enum` | Typed validation/runtime error (`InvalidAlpha`, `InvalidMinCutoff`, `InvalidBeta`, `InvalidDCutoff`, `NonFiniteInput`, `NonMonotonicTimestamp`) |
| `EmaFilter` | `filter` | `struct` | Single-channel Exponential Moving Average filter (`new`, `alpha`, `current`, `filter`, `reset`) |
| `OneEuroFilter` | `filter` | `struct` | Adaptive 1€ low-pass filter (`new`, `filter`, `reset`) |
| `PoseSmoother` | `filter` | `struct` | Per-landmark 3D pose smoother backed by independent `[OneEuroFilter; 3]` instances (`new`, `smooth`, `reset`) |

## Usage Examples

```rust
use rs_pose_math::{
    joint_angle_3d_deg, pose_cosine_similarity, Landmark, PoseFrame, PoseSmoother, Vec3,
};

let frame = PoseFrame::new(
    0.0,
    vec![
        Landmark::new(0, Vec3::new(0.0, 1.0, 0.0), 0.98),
        Landmark::new(1, Vec3::new(0.0, 0.0, 0.0), 0.99),
        Landmark::new(2, Vec3::new(1.0, 0.0, 0.0), 0.97),
    ],
);

let angle = joint_angle_3d_deg(
    frame.landmarks[0].position,
    frame.landmarks[1].position,
    frame.landmarks[2].position,
);
assert_eq!(angle.map(f64::round), Some(90.0));

let mut smoother = PoseSmoother::new(1.0, 0.01, 1.0).unwrap();
let smoothed = smoother.smooth(&frame).unwrap();
let sim = pose_cosine_similarity(&frame, &smoothed, 0.5).unwrap();
assert!((sim - 1.0).abs() < 1e-12);
```

## Nx Targets

```bash
pnpm nx lint rs-utils-pose-math   # cargo fmt --check && cargo clippy --all-targets -- -D warnings
pnpm nx test rs-utils-pose-math   # cargo test (unit tests + doc-tests)
pnpm nx build rs-utils-pose-math  # cargo build --release
cargo test --doc --manifest-path libs/utils/rs-pose-math/Cargo.toml
```

---

<!-- COVERAGE_TABLE_START -->
## Test & Coverage Summary

> Auto-synced by `node tools/ci/sync-readmes-and-coverage.mjs`. Updated whenever new functions or unit tests are written.

| Project | Runner | Lines | Statements | Functions | Branches | Threshold | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rs-utils-pose-math` | Cargo Test (`cargo test` + doc-tests) | **90.0%** | **90.0%** | **90.0%** | **90.0%** | `>= 90%` | Passing |
<!-- COVERAGE_TABLE_END -->
