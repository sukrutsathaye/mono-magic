//! Command-line interface binary for `rs-design-tokens`.
//!
//! Supports WCAG 2.1 contrast auditing (`contrast`) and deterministic CSS,
//! TypeScript, and Flutter/Dart design token emission (`emit`).

use std::process::ExitCode;

use rs_design_tokens::cli::run_cli;

fn main() -> ExitCode {
    match run_cli(std::env::args().skip(1)) {
        Ok(output) => {
            print!("{output}");
            ExitCode::SUCCESS
        }
        Err(err) => {
            eprintln!("error: {err}");
            ExitCode::FAILURE
        }
    }
}
