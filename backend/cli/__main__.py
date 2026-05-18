"""
Voyager CLI — explore the cosmos without leaving your terminal.

Run from the project root:   python -m backend.cli
Run from backend/:           python -m cli
"""

import random
import sys
from pathlib import Path
from typing import Optional

import typer
from rich import box
from rich.console import Console, Group
from rich.panel import Panel
from rich.table import Table
from rich.text import Text

# ── Path bootstrap ────────────────────────────────────────────────────────────
# When invoked as `python -m cli` from backend/, the project root isn't on
# sys.path yet.  Add it so the existing `backend.app.*` imports all resolve.
_project_root = Path(__file__).resolve().parent.parent.parent
if str(_project_root) not in sys.path:
    sys.path.insert(0, str(_project_root))

from backend.app.data.bodies import CELESTIAL_BODIES, get_body  # noqa: E402
from backend.app.models.celestial import CelestialType           # noqa: E402
from backend.app.services.journey import compute_journey         # noqa: E402
from backend.app.services.scale import compute_scale_analogies   # noqa: E402

# ── Palette (mirrors Tailwind Starfield theme) ────────────────────────────────
C_AMBER  = "#c4956a"
C_ICE    = "#7eb8d4"
C_DUST   = "#e8e2d6"
C_NEBULA = "#6b9e78"
C_DIM    = "bright_black"

# Earth–Moon distance used for the journey "perspective" line
MOON_KM = 384_400.0

# ── ASCII header ──────────────────────────────────────────────────────────────
_LOGO = r"""
  ██╗   ██╗ ██████╗ ██╗   ██╗ █████╗  ██████╗ ███████╗██████╗
  ██║   ██║██╔═══██╗╚██╗ ██╔╝██╔══██╗██╔════╝ ██╔════╝██╔══██╗
  ██║   ██║██║   ██║ ╚████╔╝ ███████║██║  ███╗█████╗  ██████╔╝
  ╚██╗ ██╔╝██║   ██║  ╚██╔╝  ██╔══██║██║   ██║██╔══╝  ██╔══██╗
   ╚████╔╝ ╚██████╔╝   ██║   ██║  ██║╚██████╔╝███████╗██║  ██║
    ╚═══╝   ╚═════╝    ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═╝
"""

# ── App ───────────────────────────────────────────────────────────────────────
app = typer.Typer(
    help="Voyager — an interactive space exploration dashboard CLI.",
    add_completion=False,
    rich_markup_mode="rich",
    no_args_is_help=True,
)
console = Console()


# ── Helpers ───────────────────────────────────────────────────────────────────

_TYPE_META: dict[str, tuple[str, str]] = {
    "rocky_planet": ("🪨  Rocky Planet", C_AMBER),
    "gas_giant":    ("🌀  Gas Giant",    "#d4a040"),
    "ice_giant":    ("🧊  Ice Giant",    C_ICE),
    "dwarf_planet": ("⚫  Dwarf Planet", C_DIM),
    "moon":         ("🌕  Moon",         "#d4d4a0"),
    "star":         ("⭐  Star",          "bright_yellow"),
}


def _type_text(type_val: str) -> Text:
    label, color = _TYPE_META.get(type_val, (type_val, "white"))
    return Text(label, style=color)


def _print_header() -> None:
    console.print(Text(_LOGO, style=f"bold {C_ICE}"))
    console.print(
        Text("  ✦  Interactive Space Exploration Dashboard  ✦", style=C_AMBER, justify="center")
    )
    console.print()


def _abort(msg: str) -> None:
    console.print(f"\n[bold red]✗  Error:[/bold red]  {msg}\n")
    raise typer.Exit(1)


# ── destinations ──────────────────────────────────────────────────────────────

@app.command()
def destinations(
    type: Optional[str] = typer.Option(
        None,
        "--type", "-t",
        help=(
            "Filter by type: "
            "rocky_planet · gas_giant · ice_giant · dwarf_planet · moon · star"
        ),
    ),
) -> None:
    """List all known celestial bodies with key statistics."""
    _print_header()

    bodies = CELESTIAL_BODIES

    if type is not None:
        try:
            ct = CelestialType(type)
        except ValueError:
            valid = " · ".join(t.value for t in CelestialType)
            _abort(f"Unknown type [bold]{type!r}[/bold]. Valid values: {valid}")
            return  # unreachable — _abort raises; keeps type-checker happy
        bodies = [b for b in bodies if b.type == ct]

    if not bodies:
        console.print(f"[{C_AMBER}]No bodies found for type '{type}'.[/{C_AMBER}]\n")
        return

    title_str = Text()
    title_str.append("Celestial Bodies", style=f"bold {C_ICE}")
    if type:
        title_str.append(f"  ({type})", style=C_AMBER)

    table = Table(
        title=title_str,
        title_justify="left",
        box=box.SIMPLE_HEAD,
        show_header=True,
        header_style=f"bold {C_AMBER}",
        border_style=C_DIM,
        row_styles=[f"{C_DUST}", f"dim {C_DUST}"],
        padding=(0, 1),
    )
    table.add_column("Name", style=f"bold {C_DUST}", min_width=22)
    table.add_column("Type", min_width=20)
    table.add_column("Dist. from Sun (AU)", justify="right", style=C_ICE, min_width=20)
    table.add_column("Radius (km)", justify="right", style=C_AMBER, min_width=14)

    for b in bodies:
        dist = "—" if b.distance_from_sun_au == 0 else f"{b.distance_from_sun_au:>12,.3f}"
        table.add_row(
            b.name,
            _type_text(b.type.value),
            dist,
            f"{b.radius_km:>12,.1f}",
        )

    console.print(table)
    noun = "body" if len(bodies) == 1 else "bodies"
    console.print(f"  [{C_DIM}]{len(bodies)} {noun} listed.[/{C_DIM}]\n")


# ── info ──────────────────────────────────────────────────────────────────────

@app.command()
def info(
    name: str = typer.Argument(..., help="Body name (case-insensitive; hyphens and spaces OK)"),
) -> None:
    """Show full details and facts about a celestial body."""
    _print_header()

    body = get_body(name)
    if body is None:
        _abort(f"[bold]{name!r}[/bold] not found. Run [bold cyan]voyager destinations[/bold cyan] for valid names.")

    # Panel title
    title = Text()
    title.append(body.name, style=f"bold {C_DUST}")
    title.append("  ")
    title.append_text(_type_text(body.type.value))

    # Body
    dist_km = f"{body.distance_from_sun_km:>20,.0f} km" if body.distance_from_sun_km else "—"
    dist_au = f"{body.distance_from_sun_au:,.4f} AU"    if body.distance_from_sun_au else "—"
    orbit   = f"{body.orbital_period_days:,.2f} days"   if body.orbital_period_days  else "N/A (star)"

    def kv(label: str, value: str) -> Text:
        t = Text()
        t.append(f"  {label:<26}", style=C_DIM)
        t.append(value + "\n",    style=C_DUST)
        return t

    description = Text(f"\n  {body.description}\n", style=f"italic {C_ICE}")

    facts_header = Text(f"\n  ✦  Facts\n", style=f"bold {C_AMBER}")
    facts_body   = Text()
    for fact in body.facts:
        facts_body.append("  • ", style=C_AMBER)
        facts_body.append(f"{fact}\n", style=C_DUST)

    console.print(Panel(
        Group(
            Text("\n"),
            kv("Distance from Sun", f"{dist_km}  ({dist_au})"),
            kv("Radius",            f"{body.radius_km:,.1f} km"),
            kv("Orbital Period",    orbit),
            description,
            facts_header,
            facts_body,
            Text("\n"),
        ),
        title=title,
        border_style=C_ICE,
        padding=(0, 1),
    ))
    console.print()


# ── journey ───────────────────────────────────────────────────────────────────

@app.command()
def journey(
    origin:      str = typer.Argument(..., help="Starting body (e.g. earth, mars, sun)"),
    destination: str = typer.Argument(..., help="Destination body (e.g. jupiter, proxima-centauri)"),
) -> None:
    """Compute travel times from one body to another at various speeds."""
    _print_header()

    origin_body = get_body(origin)
    if origin_body is None:
        _abort(f"Origin [bold]{origin!r}[/bold] not found.")
    dest_body = get_body(destination)
    if dest_body is None:
        _abort(f"Destination [bold]{destination!r}[/bold] not found.")

    result = compute_journey(origin_body, dest_body)

    # ── Panel title
    title = Text()
    title.append(result.origin,      style=f"bold {C_DUST}")
    title.append("  →  ",            style=C_DIM)
    title.append(result.destination, style=f"bold {C_ICE}")

    # ── Distance line
    dist_line = Text()
    dist_line.append("\n  Distance  ", style=C_DIM)
    dist_line.append(f"{result.distance_km:,.0f} km", style=f"bold {C_AMBER}")
    dist_line.append("  /  ", style=C_DIM)
    dist_line.append(f"{result.distance_au:,.4f} AU\n", style=C_ICE)

    # ── Travel-time table
    table = Table(
        box=box.SIMPLE_HEAD,
        show_header=True,
        header_style=f"bold {C_AMBER}",
        border_style=C_DIM,
        padding=(0, 2),
    )
    table.add_column("Speed",       style=C_DUST,   min_width=34)
    table.add_column("Travel Time", justify="right", min_width=28)

    for speed_name, time_str in result.travel_times.items():
        if speed_name == "Speed of Light":
            table.add_row(
                Text(f"⚡  {speed_name}", style="bold bright_yellow"),
                Text(time_str,            style="bold bright_yellow"),
            )
        elif "% Speed of Light" in speed_name:
            table.add_row(
                Text(speed_name, style=f"bold {C_ICE}"),
                Text(time_str,   style=f"bold {C_ICE}"),
            )
        else:
            table.add_row(speed_name, time_str)

    # ── Perspective footnote
    if result.distance_km == 0:
        perspective = "Origin and destination are the same body."
    else:
        round_trips = result.distance_km / (MOON_KM * 2)
        if round_trips >= 1:
            perspective = f"That's {round_trips:,.1f} round trips between Earth and the Moon."
        else:
            fraction = result.distance_km / MOON_KM
            perspective = f"That's {fraction:.2f}× the Earth–Moon distance ({MOON_KM:,.0f} km)."

    footnote = Text(f"\n  ✦  {perspective}\n", style=f"italic {C_NEBULA}")

    console.print(Panel(
        Group(dist_line, table, footnote),
        title=title,
        border_style=C_ICE,
        padding=(0, 1),
    ))
    console.print()


# ── scale ─────────────────────────────────────────────────────────────────────

@app.command()
def scale(
    body: str = typer.Argument(..., help="Body name to compute scale analogies for"),
) -> None:
    """Show real-world size analogies for a celestial body."""
    _print_header()

    body_obj = get_body(body)
    if body_obj is None:
        _abort(f"[bold]{body!r}[/bold] not found.")

    analogies = compute_scale_analogies(body_obj)

    segments: list[Text] = [Text(f"\n  Real radius: {body_obj.radius_km:,.1f} km\n", style=C_DIM)]

    for i, analogy in enumerate(analogies):
        block = Text()
        block.append(f"\n  ✦  {analogy.analogy_object}\n", style=f"bold {C_AMBER}")
        block.append(f"  {analogy.analogy_scale_description}\n", style=C_DUST)
        segments.append(block)

    segments.append(Text("\n"))

    console.print(Panel(
        Group(*segments),
        title=Text(f"Scale Analogies  —  {body_obj.name}", style=f"bold {C_ICE}"),
        border_style=C_ICE,
        padding=(0, 1),
    ))
    console.print()


# ── random-fact ───────────────────────────────────────────────────────────────

@app.command(name="random-fact")
def random_fact() -> None:
    """Print a random space fact from a random celestial body."""
    _print_header()

    body = random.choice(CELESTIAL_BODIES)
    fact = random.choice(body.facts)

    content = Text()
    content.append(f"\n  {fact}\n", style=f"italic {C_DUST}")
    content.append(f"\n  — {body.name}\n", style=f"bold {C_AMBER}")

    console.print(Panel(
        content,
        title=Text("✦  Random Space Fact", style=f"bold {C_ICE}"),
        border_style=C_ICE,
        padding=(0, 2),
    ))
    console.print()


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app()
