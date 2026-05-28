# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Companion code for the textbook "Underactuated Robotics" by Russ Tedrake (MIT 6.821/6.832). The textbook lives at https://underactuated.csail.mit.edu/. This repo contains a thin Python utility package (`underactuated/`) and ~55 Jupyter notebooks organized by chapter (`book/`). Nearly everything depends on Drake (`pydrake`), MIT's robotics simulation and control toolbox.

## Development Commands

Always use the project virtual environment (`.venv`):

```bash
# Install dependencies
poetry install --all-extras --with dev

# Run all tests
.venv/bin/python -m pytest -ra

# Run a single chapter's notebook tests
.venv/bin/python -m pytest book/pend/test_notebooks_pend.py -ra

# Run a single exercise test
.venv/bin/python -m pytest underactuated/exercises/pend/test_vibrating_pendulum.py -ra

# Lint (CI uses these exact versions)
.venv/bin/python -m black --check .
.venv/bin/python -m isort --check .
.venv/bin/python -m autoflake --check .

# Format
.venv/bin/python -m black .
.venv/bin/python -m isort .
```

Drake uses OpenGL for visualization. On headless Linux, tests must run under `xvfb-run` (CI does this automatically).

## Code Formatting

- **black** (24.10.0): 88-char line length, applies to `.py` and `.ipynb`
- **isort** (5.12.0): profile=black, multi_line_output=3
- **autoflake**: removes unused imports/variables, expands star imports
- **Pre-commit hooks** run black-jupyter, isort, autoflake, nbqa-isort, and sync_with_poetry

## Architecture

**`underactuated/` package** — utility library (no CLI, no entry points):
- `jupyter.py` — notebook detection (`running_as_notebook`), matplotlib backend setup
- `utils.py` — `FindResource()`, `FindDataResource()` (remote data download), `ConfigureParser()` (Drake URDF/SDF), `GetDrakeVersion()`
- `scenarios.py` — Drake MultibodyPlant helpers: `AddShape()`, `AddFloatingRpyJoint()`
- `multibody.py` — `ManipulatorDynamics` (extracts manipulator equation terms)
- `meshcat_utils.py` — Meshcat 3D viewer helpers
- `plot_utils.py` / `pyplot_utils.py` — matplotlib utilities, `SliderSystem`, phase portraits
- `models/` — URDF/SDF/YAML robot model files
- `exercises/` — Gradescope autograding framework and student exercise tests

**`book/` directory** — 22 chapter subdirectories, each with notebooks and a `test_notebooks_*.py` file. Some chapters have `exercises/` subdirectories with student exercise notebooks.

**Submodules:**
- `book/htmlbook` — notebook test framework (`ipynb_test`)
- `book/data` — external data files (shallow clone from `underactuated-data` repo)

## Testing Structure

- pytest config is in `pyproject.toml` under `[tool.pytest.ini_options]`
- `conftest.py` sets `MPLBACKEND=Agg`, adds repo root and `book/` to `sys.path`, skips `solutions/`
- Chapter tests execute notebooks as tests via `htmlbook.ipynb_test`
- Exercise tests in `underactuated/exercises/` grade student work
- Custom marker: `notebook` for notebook execution tests

## Key Dependencies

- `drake >= 1.40.0` — the core robotics library (imported as `pydrake`)
- `matplotlib`, `numpy`, `scipy`, `pandas` — scientific computing
- `ipywidgets`, `mpld3` — interactive notebook widgets
- Python >= 3.10, < 4.0
