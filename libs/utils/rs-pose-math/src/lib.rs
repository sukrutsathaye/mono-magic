//! Pure, stateless, FFI/WASM-ready 2D/3D pose math, landmark similarity,
//! confidence filtering, and temporal smoothing filters (`EmaFilter`, `OneEuroFilter`).
//!
//! This crate has zero external dependencies and is safe for native, FFI, and
//! WebAssembly targets.
//!
//! # Examples
//!
//! ```
//! use rs_pose_math::{
//!     joint_angle_3d_deg, pose_cosine_similarity, Landmark, PoseFrame, PoseSmoother, Vec3,
//! };
//!
//! let frame = PoseFrame::new(
//!     0.0,
//!     vec![
//!         Landmark::new(0, Vec3::new(0.0, 1.0, 0.0), 0.98),
//!         Landmark::new(1, Vec3::new(0.0, 0.0, 0.0), 0.99),
//!         Landmark::new(2, Vec3::new(1.0, 0.0, 0.0), 0.97),
//!     ],
//! );
//!
//! let angle = joint_angle_3d_deg(
//!     frame.landmarks[0].position,
//!     frame.landmarks[1].position,
//!     frame.landmarks[2].position,
//! );
//! assert_eq!(angle.map(f64::round), Some(90.0));
//!
//! let mut smoother = PoseSmoother::new(1.0, 0.01, 1.0).unwrap();
//! let smoothed = smoother.smooth(&frame).unwrap();
//! let sim = pose_cosine_similarity(&frame, &smoothed, 0.5).unwrap();
//! assert!((sim - 1.0).abs() < 1e-12);
//! ```

pub mod angle;
pub mod filter;
pub mod pose;
pub mod similarity;
pub mod vector;

pub use angle::{
    joint_angle_2d_deg, joint_angle_2d_rad, joint_angle_3d_deg, joint_angle_3d_rad,
    landmark_angle_2d_deg, landmark_angle_3d_deg,
};
pub use filter::{EmaFilter, FilterError, OneEuroFilter, PoseSmoother};
pub use pose::{filter_by_confidence, Landmark, PoseFrame};
pub use similarity::{cosine_similarity, normalize_pose_frame, pose_cosine_similarity};
pub use vector::{Vec2, Vec3, VECTOR_EPSILON};
